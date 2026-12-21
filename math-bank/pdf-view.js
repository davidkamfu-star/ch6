function download(bytes,name,type='application/pdf'){const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}
function wrap(ctx,text,x,y,width,lineHeight,max=100){let line='',n=0;const parts=language==='en'?String(text).match(/\S+\s*|\s+/g)||[]:[...String(text)];for(const part of parts){if(ctx.measureText(line+part).width>width&&line){ctx.fillText(line.trimEnd(),x,y+n*lineHeight,width);line='';n++;if(n>=max)return y+n*lineHeight;}line+=part;}if(line){ctx.fillText(line.trimEnd(),x,y+n*lineHeight,width);n++;}return y+n*lineHeight;}
function renderSheet(kind,data){const header=kind==='header',w=header?525:BankPDF.W,h=header?30:BankPDF.H,scale=3,c=document.createElement('canvas');c.width=Math.ceil(w*scale);c.height=Math.ceil(h*scale);const ctx=c.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);const font=(size,weight=400)=>{ctx.font=`${weight} ${size}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`;ctx.fillStyle='#162c56';};
 if(header){ctx.fillStyle='#1a47ad';ctx.fillRect(0,0,w,h);ctx.fillStyle='white';ctx.font='500 11px "Microsoft JhengHei",sans-serif';ctx.fillText(`${String(data.index).padStart(2,'0')}  |  ${data.q.year} ${data.q.section} Q${data.q.number} · ${data.q.topicName}`,12,20,379);ctx.textAlign='right';ctx.font='10px "Microsoft JhengHei",sans-serif';ctx.fillText(data.marking?T('評卷參考','Marking scheme'):data.working?T('作答紙','Working paper'):data.options.mode==='teacher'?T('教師版','Teacher edition'):T('學生版','Student edition'),w-12,20);}
 else if (kind === 'exam-review') {
   font(22, 600);
   ctx.fillText(T('2026 評分重點及考生表現', '2026 marking and candidate performance'), 40, 64);
   font(10);
   ctx.fillText(T('香港中學文憑考試數學必修部分　卷一', 'HKDSE Mathematics Compulsory Part · Paper 1'), 40, 88);
   let y = 126;
   for (const q of data.notes) {
     ctx.fillStyle = '#edf4ff';
     ctx.fillRect(35, y - 17, 525, 26);
     font(13, 600);
     ctx.fillText(q.section + ' · Q' + q.number + '   ' + q.topicName, 43, y);
     font(11);
     y = wrap(ctx, q.examReview.marking, 43, y + 32, 504, 18);
     font(11, 600);
     ctx.fillText(T('考生表現', 'Candidate performance'), 43, y + 7);
     font(11);
     y = wrap(ctx, q.examReview.performance, 43, y + 24, 504, 18) + 27;
   }
   font(9);
   ctx.fillText(T('資料來源：2026 數學必修部分評卷參考及考生表現，第 44–58 頁。', 'Source: 2026 Mathematics Compulsory Part marking scheme and candidate performance, pp. 44–58.'), 40, 790);
 }
 else if(kind==='marking-divider'){font(32,600);ctx.fillText(T('評卷參考','Marking schemes'),40,220);font(14);wrap(ctx,T('以下評卷參考按前方題目順序排列。','The following marking schemes follow the question order.'),40,265,490,24);font(12);ctx.fillText(`${data.rows.length} ${T('題 · A1 / A2 / B','questions · A1 / A2 / B')}`,40,340);}
 else if(kind==='cover'){const {rows,options:o}=data;ctx.fillStyle='#ffffff';ctx.fillRect(0,0,w,h);ctx.fillStyle='#1a47ad';ctx.fillRect(40,45,42,5);font(11,500);ctx.fillText('HKDSE MATHEMATICS · PAPER 1',40,80);font(11);ctx.fillStyle='#485d83';ctx.fillText(T('香港中學文憑考試數學 · 卷一','Hong Kong Diploma of Secondary Education · Mathematics'),40,104);font(o.title.length>30?28:34,600);let y=wrap(ctx,o.title,40,196,500,44,4);font(14);ctx.fillStyle='#485d83';ctx.fillText(o.mode==='teacher'?T('教師版 · 題目及評卷參考','Teacher edition · Questions and marking schemes'):o.mode==='plain'?T('學生版 · 只有題目','Student edition · Questions only'):T('學生版 · 題目在前，評卷參考在後','Student edition · Questions first, marking at the back'),40,y+25);font(12);const names=[...new Set(rows.map(q=>`${q.section} ${q.topicName}`))];y=wrap(ctx,names.join('  /  '),40,y+80,480,23,8);font(12);ctx.fillText(`${rows.length} ${T('題','questions')}　｜　${rows.reduce((n,q)=>n+q.marks,0)} ${T('分','marks')}　｜　${Math.min(...rows.map(q=>q.year))}–${Math.max(...rows.map(q=>q.year))}`,40,660);ctx.fillText(T('姓名  ','Name  ')+(o.name||'______________________'),40,695,250);ctx.fillText(T('班別  ','Class  ')+(o.className||'__________'),325,695,220);ctx.fillText(T('日期  ','Date  ')+(o.date||'______________________'),40,727);if(o.duration)ctx.fillText(o.duration+T(' 分鐘',' min'),325,727);ctx.strokeStyle='#bdcbb4';ctx.beginPath();ctx.moveTo(40,757);ctx.lineTo(555,757);ctx.stroke();font(9);ctx.fillStyle='#7c8d75';ctx.fillText(T('題目保留原小冊子的數學式及圖像；題目旁編號為原冊索引。','Original mathematical notation and diagrams preserved. Source booklet IDs remain visible.'),40,784);}
 else{const {entries,options:o,index,total}=data;ctx.fillStyle='#1a47ad';ctx.fillRect(35,40,525,5);font(25,600);ctx.fillText(T('目錄','Contents'),35,93);font(10);ctx.fillStyle='#8a9a8b';ctx.fillText(`${o.mode==='teacher'?T('教師版','Teacher edition'):T('學生版','Student edition')} · ${T('按題目列可前往相應頁面','Click a question row to jump to its page')}`,35,118);font(10,600);ctx.fillText(T('題目','Question'),35,143);ctx.fillText(T('課題','Topic'),210,143);ctx.textAlign='right';ctx.fillText(T('分數','Marks'),444,143);ctx.fillText(T('題頁','Q page'),500,143);if(o.mode==='student')ctx.fillText(T('評卷','Marking'),553,143);ctx.textAlign='left';entries.forEach((e,j)=>{const y=170+j*27;ctx.fillStyle=j%2?'#fff':'#f2f6ff';ctx.fillRect(35,y-18,525,27);font(10);ctx.fillText(`${String(index*22+j+1).padStart(2,'0')}  ${e.section} · ${e.year} ${T('第 ','Q')}${e.number}${T(' 題','')}`,42,y);font(language==='en'?8:10);ctx.fillText(e.topicName,210,y,186);ctx.textAlign='right';ctx.fillText(e.marks,444,y);ctx.fillStyle='#1a47ad';ctx.fillText(e.start,500,y);if(e.markingStart)ctx.fillText(e.markingStart,551,y);ctx.textAlign='left';});font(9);ctx.fillStyle='#83917d';ctx.fillText(`${T('目錄','Contents')} ${index+1} / ${total}`,35,794);}
 return Promise.resolve(Uint8Array.from(atob(c.toDataURL('image/png').split(',')[1]),c=>c.charCodeAt(0)));}
async function fetchPDF(path){
 let r=await fetch(path,{cache:'no-cache'})
 // A Pages rollout can leave a cached 404 after the PDF is available again.
 if(r.status===404)r=await fetch(path+'?retry='+Date.now(),{cache:'no-store'})
 if(r.status===404)throw Error(T('網站暫時缺少題目檔案，請稍後按「重試」。已選題目會保留。','This paper is temporarily unavailable. Retry shortly. Your selection is saved.')+' ('+path+', 404)')
 if(!r.ok)throw Error(T('題目 PDF 無法讀取，請重試。','Unable to load question PDF. Please try again.')+' ('+path+', '+r.status+')')
 const bytes=new Uint8Array(await r.arrayBuffer())
 if(!String.fromCharCode(...bytes.subarray(0,1024)).includes('%PDF-'))throw Error(T('收到的檔案並非 PDF，請重試。','The file received was not a PDF. Please retry.')+' ('+path+')')
 return bytes
}
function readAsset(path){
 if(!assetCache.has(path))assetCache.set(path,fetchPDF(path).catch(e=>{assetCache.delete(path);throw e}))
 return assetCache.get(path)
}
// Render a source segment or the exact generated PDF bytes in the same reader.
const assetCache=new Map(), previewCache=new Map()
let renderId=0
async function displayPage(source,index,zoom){
 const id=++renderId, box=$('sheet')
 if(!box)return
 box.innerHTML='<p>'+T('正在載入頁面…','Loading page…')+'</p>'
 try{
 const pdf=await import('./vendor/pdf.min.mjs')
 pdf.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.min.mjs'
 const seg=Array.isArray(source)?source[index]:null, key=seg?seg.asset:source
 if(!previewCache.has(key)){
  const data=seg?await readAsset(seg.asset):source
  if(id!==renderId)return
  if(previewCache.size>=4){let old=previewCache.keys().next().value;previewCache.get(old).then(d=>d.destroy()).catch(()=>{});previewCache.delete(old)}
  previewCache.set(key,pdf.getDocument({data:data.slice(),cMapUrl:new URL('./vendor/cmaps/',document.baseURI).href,cMapPacked:true,standardFontDataUrl:new URL('./vendor/standard_fonts/',document.baseURI).href,wasmUrl:new URL('./vendor/wasm/',document.baseURI).href,isEvalSupported:false}).promise)
 }
 const doc=await previewCache.get(key)
 const p=await doc.getPage((seg?seg.page:index)+1)
 if(id!==renderId)return
 const scale=2.8, viewport=p.getViewport({scale}), c=document.createElement('canvas')
 c.width=seg?525*scale:viewport.width;c.height=seg?(seg.bottom-seg.top)*scale:viewport.height
 await p.render({canvasContext:c.getContext('2d'),viewport,transform:seg?[1,0,0,1,-35*scale,-seg.top*scale]:undefined}).promise
 if(id!==renderId)return
 c.style.width=zoom+'%';c.setAttribute('aria-label',T('第 ','Page ')+(index+1));box.replaceChildren(c)
 }catch(e){if(id===renderId){console.error(e);box.textContent=T('頁面未能顯示，請重試或開啟 PDF。','Preview unavailable. Retry or open the PDF.');previewCache.clear()}}
}
// ZIP store method. PDF bytes are already compressed.
function zipPapers(files){
 const head=[],directory=[],encoder=new TextEncoder();let offset=0
 const u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)]
 const table=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0);return n})
 for(const [name,bytes] of files){
 let crc=-1;for(const x of bytes)crc=(crc>>>8)^table[(crc^x)&255]
 const fn=encoder.encode(name),meta=[20,0,0,8,0,0,0,0,33,0,...u32(~crc),...u32(bytes.length),...u32(bytes.length),...u16(fn.length),0,0]
 const h=Uint8Array.from([80,75,3,4,...meta,...fn]);head.push(h,bytes)
 directory.push(80,75,1,2,20,0,...meta,...Array(10).fill(0),...u32(offset),...fn)
 offset+=h.length+bytes.length
 }
 return new Blob([...head,Uint8Array.from(directory),Uint8Array.from([80,75,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(directory.length),...u32(offset),0,0])],{type:'application/zip'})
}
