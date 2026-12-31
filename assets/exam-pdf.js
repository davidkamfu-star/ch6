// Standalone A4 exporter for DSELayout's page operations. Text and rules remain vector.
(function(root){
'use strict'
const bytes=s=>new TextEncoder().encode(s)
const raw=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
const num=v=>String(Math.round(v*1000)/1000)
const hex=n=>n.toString(16).padStart(4,'0')
const fontNames=['WSSerifRegular','WSSerifBold','WSSansRegular','WSSansBold','WSHongKong','WSSymbols','WSMarkSymbols','WSReviewHK']
async function loadFonts(){
 return Promise.all(fontNames.map(async name=>{
  const res=await fetch('assets/exam-fonts/'+name+'.json')
  if(!res.ok)throw Error('Missing PDF font')
  return res.json()
 }))
}
function stream(attrs,chunks){
 const length=chunks.reduce((n,c)=>n+c.byteLength,0)
 return [bytes('<< '+attrs+' /Length '+length+' >>\nstream\n'),...chunks,bytes('\nendstream')]
}
function unicodeMap(entries){
 const text=['/CIDInit /ProcSet findresource begin 12 dict begin begincmap',
 '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
 '/CMapName /WS-UCS def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange']
 for(let i=0;i<entries.length;i+=100){
  const rows=entries.slice(i,i+100)
  text.push(rows.length+' beginbfchar',...rows.map(([id,v])=>'<'+hex(id)+'> <'+hex(v.char.charCodeAt(0))+'>'),'endbfchar')
 }
 text.push('endcmap CMapName currentdict /CMap defineresource pop end end')
 return stream('',[bytes(text.join('\n'))])
}
function embedFont(add,font,used){
 const {name,cjk,asc,desc,bbox}=font,data=raw(font.src)
 const program=add(stream(cjk?'/Subtype /CIDFontType0C':'/Length1 '+data.length,[data]))
 const descId=add(`<< /Type /FontDescriptor /FontName /${name} /Flags 4 /FontBBox [${bbox.join(' ')}] /ItalicAngle 0 /Ascent ${asc} /Descent ${desc} /CapHeight 700 /StemV 80 /FontFile${cjk?3:2} ${program} 0 R >>`)
 const entries=[...used].sort(([a],[b])=>a-b)
 const widths=entries.map(([id,v])=>id+' ['+v.width+']').join(' ')
 const child=add(`<< /Type /Font /Subtype /CIDFontType${cjk?'0':'2 /CIDToGIDMap /Identity'} /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /W [${widths}] /FontDescriptor ${descId} 0 R >>`)
 const map=add(unicodeMap(entries))
 return add(`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${child} 0 R] /ToUnicode ${map} 0 R >>`)
}
// All MC scans are grayscale PNG. Reuse the original IDAT bytes without resampling.
function png(src){
 const data=raw(src.split(',')[1]),dv=new DataView(data.buffer)
 if(data[24]!==8||![0,2].includes(data[25])||data[28])return
 const width=dv.getUint32(16),height=dv.getUint32(20),colors=data[25]?3:1
 const chunks=[]
 for(let at=8;at+12<=data.length;){
  const size=dv.getUint32(at)
  if(dv.getUint32(at+4)===0x49444154)chunks.push(data.subarray(at+8,at+8+size))
  at+=12+size
 }
 const filter=`/FlateDecode /DecodeParms << /Predictor 15 /Colors ${colors} /BitsPerComponent 8 /Columns ${width} >>`
 return {width,height,colors,filter,chunks}
}
async function jpeg(src){
 const image=new Image()
 image.src=src
 await image.decode()
 const width=image.naturalWidth,height=image.naturalHeight
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 try{
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);ctx.drawImage(image,0,0)
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.97))
  if(!blob)throw Error('Image encoding failed')
  return {width,height,colors:3,filter:'/DCTDecode',chunks:[new Uint8Array(await blob.arrayBuffer())]}
 }finally{canvas.width=canvas.height=1}
}
async function build(pages,fonts,onProgress=()=>{},convert=jpeg){
 if(!pages.length)throw Error('Empty paper')
 const rgb=hex=>[1,3,5].map(i=>num(parseInt(hex.slice(i,i+2),16)/255)).join(' ')
 const objects=[null,null,null],used=fonts.map(()=>new Map()),pageRefs=[]
 const add=o=>objects.push(typeof o==='string'?[bytes(o)]:o)-1
 const glyph=new Map()
 function textOp(o,p){
  const family=(o.sans||p.kind==='cover'&&o.y<804||o.s==='Go on to the next page'?2:0)+Number(o.b)
  const runs=[]
  let advance=0
  for(const char of o.s){
   const cache=family+char
   if(!glyph.has(cache)){
    const f=[family,4,5,6,7].find(k=>Object.hasOwn(fonts[k].table,char))
    if(f===undefined)throw Error('Missing glyph U+'+char.codePointAt(0).toString(16))
    const [id,width]=fonts[f].table[char]
    glyph.set(cache,{f,id,width});used[f].set(id,{char,width})
   }
   const {f,id,width}=glyph.get(cache)
   if(runs[runs.length-1]?.f!==f)runs.push({f,hex:''})
   runs[runs.length-1].hex+=hex(id);advance+=width*o.size/1000
  }
  const offset=-advance*({start:0,middle:.5,end:1})[o.align]
  const a=o.angle/90,mat=a===0?(o.italic?'1 0 0.18 -1':'1 0 0 -1'):a>0?'0 1 1 0':'0 -1 -1 0'
  const tx=num(o.x+(a?0:offset)),ty=num(o.y+a*offset)
  return `BT ${mat} ${tx} ${ty} Tm ${runs.map(r=>'/F'+r.f+' '+o.size+' Tf <'+r.hex+'> Tj').join(' ')} ET`
 }
 for(const [i,p] of pages.entries()){
  const width=p.wide?841.89:595.276,height=p.wide?595.276:841.89
  const out=[`q 1 0 0 -1 0 ${height} cm`],images=[]
  for(const op of p.ops){
   const {t,x,y,w,h}=op
   const rect=()=>[x,y,w,h].map(num).join(' ')+' re'
   const colour=op.ink||op.paint
   if(colour){
    out.push('q')
    if(op.ink)out.push(rgb(op.ink)+(t==='t'?' rg':' RG'))
    if(op.paint)out.push(rgb(op.paint)+' rg')
   }
   if(t==='t')out.push(textOp(op,p))
   else if(t==='l')out.push(`${num(w)} w ${num(x)} ${num(y)} m ${num(op.x2)} ${num(op.y2)} l S`)
   else if(t==='r'||t==='mark')out.push(num(op.stroke)+' w '+rect()+(op.paint?(op.ink?' B':' f'):' S'))
   else if(t==='mask')out.push('q 1 g '+rect()+' f Q')
   else if(t==='i'){
    const a=(op.src.startsWith('data:image/png;')&&png(op.src))||await convert(op.src)
    const id=add(stream(`/Type /XObject /Subtype /Image /Width ${a.width} /Height ${a.height} /ColorSpace /Device${a.colors===1?'Gray':'RGB'} /BitsPerComponent 8 /Filter ${a.filter}`,a.chunks))
    const name='/I'+images.length
    images.push(name+' '+id+' 0 R')
    const [u,v,c,d]=op.crop,iw=w/c,ih=h/d
    out.push(`q ${rect()} W n ${num(iw)} 0 0 ${num(-ih)} ${num(x-u*iw)} ${num(y+(1-v)*ih)} cm ${name} Do Q`)
   }else throw Error('Unknown page operation')
   if(colour)out.push('Q')
  }
  out.push('Q')
  const contents=add(stream('',[bytes(out.join('\n'))]))
  pageRefs.push(add(`<< /Type /Page /Parent 1 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font 2 0 R /XObject << ${images.join(' ')} >> >> /Contents ${contents} 0 R >>`)+' 0 R')
  await onProgress(i+1,pages.length)
 }
 const refs=fonts.map((f,i)=>used[i].size?'/F'+i+' '+embedFont(add,f,used[i])+' 0 R':'')
 while(refs.length>6&&!refs.at(-1))refs.pop()
 objects[2]=[bytes('<< '+refs.join(' ')+' >>')]
 objects[1]=[bytes(`<< /Type /Pages /Count ${pages.length} /Kids [${pageRefs.join(' ')}] >>`)]
 // Interactive table of contents for assembled sets. Destinations reference actual pages.
 let navigation=''
 const toc=pages.flatMap((page,i)=>page.bookmark?[{title:page.bookmark,dest:pageRefs[i]}]:[])
 if(toc.length>1){
  const root=add(''),ids=toc.map(()=>add(''))
  objects[root]=[bytes(`<< /Type /Outlines /First ${ids[0]} 0 R /Last ${ids[ids.length-1]} 0 R /Count ${ids.length} >>`)]
  toc.forEach(({title,dest},i)=>{
   const prev=i?' /Prev '+ids[i-1]+' 0 R':'',next=i+1<ids.length?' /Next '+ids[i+1]+' 0 R':''
   const text=title.replace(/[^\x20-\x7e]/g,' ').replace(/[\\()]/g,'\\$&')
   objects[ids[i]]=[bytes(`<< /Title (${text}) /Parent ${root} 0 R${prev}${next} /Dest [${dest} /Fit] >>`)]
  })
  navigation=' /Outlines '+root+' 0 R /PageMode /UseOutlines'
 }
 const catalog=add('<< /Type /Catalog /Pages 1 0 R'+navigation+' /ViewerPreferences << /PrintScaling /None >> >>')
 const parts=[bytes('%PDF-1.7\n%òóôõ\n')],xref=['0000000000 65535 f ']
 let pos=parts[0].length
 for(let i=1;i<objects.length;i++){
  xref.push(String(pos).padStart(10,'0')+' 00000 n ')
  for(const chunk of [bytes(i+' 0 obj\n'),...objects[i],bytes('\nendobj\n')]){
   parts.push(chunk);pos+=chunk.length
  }
 }
 parts.push(bytes(`xref\n0 ${objects.length}\n${xref.join('\n')}\ntrailer\n<< /Size ${objects.length} /Root ${catalog} 0 R >>\nstartxref\n${pos}\n%%EOF\n`))
 return new Blob(parts,{type:'application/pdf'})
}
root.ExamPDF={build,loadFonts,fontNames}
})(typeof window==='object'?window:module.exports)
