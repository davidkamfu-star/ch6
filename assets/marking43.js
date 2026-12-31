// Chemistry written marking scheme. Geometry in A4 points, based on the supplied 2024 marking booklet.
;(function(root){
'use strict'
const {Credits43:credit,Widths43:widths}=root.Credits43?root:require('./marking43-data.js')
const width=(s,z=11)=>Array.from(s).reduce((t,ch)=>t+(widths[ch]??1000)*z/1000,0)
const text=(x,y,s,size=11,b=false,align='start')=>({t:'t',x,y,s:String(s),size,b,align,angle:0})
const rule=(x,y,x2,w=.55)=>({t:'l',x,y,x2,y2:y,w})
function label(ops,x,y,value,bold=false){
 ops.push(text(x,y,value,11,bold),rule(x,y+2.1,x+width(value)+(bold?2:0)))
}
function head(c,first,part,zh){
 const b=c.p==='1B',ops=[]
 let y=75
 if(first){
  ops.push(text(62,76,zh?(b?'乙部':'試卷二'):(b?'SECTION B':'Paper 2'),10.5,true))
  y=b?99:87
 }
 if(part){
  ops.push(text(62,y,zh?(part===1?'第一部分':'第二部分'):'Part '+(part===1?'I':'II'),10.5,true))
  y+=13
 }
 label(ops,zh?496:493,y,zh?'分數':'Marks')
 return {kind:'marking',ms43:true,ops,top:y+21,paper:c.p}
}
// Wrap by actual PDF advances. Marked spans survive line breaks, including CJK text.
function paragraph(ops,x,start,s,language,dim=false){
 const size=language?10.45:10.35,step=language?14.2:12.7
 let y=start,used=0,under=false,shade=false,style='',run='',space=''
 const flush=()=>{
  if(!run)return
  const w=width(run,size)
  if(style.includes('g'))ops.push({t:'r',x:x+used,y:y-9.3,w,h:11.3,stroke:0,paint:'#e1e1e1'})
  ops.push(text(x+used,y,run,size))
  if(style.includes('u'))ops.push(rule(x+used,y+1.5,x+used+w,.48))
  used+=w;run=''
 }
 function word(token,format){
  if(style!==format)flush()
  style=format
  const line=used+width(run,size)
  if(line&&line+width(space+token,size)>484-x&&!/^[，。、：；）？！]/.test(token)){
   flush();used=0;y+=step;space=''
  }
  if(used||run)run+=space
  space=''
  if(width(token,size)>484-x){
   for(const ch of token){
    if(used+width(run+ch,size)>484-x){flush();used=0;y+=step}
    run+=ch
   }
  }else run+=token
 }
 for(const v of s.match(/[_~]|\s+|[^\s_~\u2e80-\u9fff\uff00-\uffef]+|./gu)||[]){
  if(v==='_'){under=!under;continue}
  if(v==='~'){shade=!shade;continue}
  if(/^\s+$/.test(v)){space=' ';continue}
  word(v,(under?'u':'')+(shade||dim?'g':''))
 }
 flush()
 return y+step
}
// Line art in the same page units as the mark beside it.
function drawing(ops,id,i,x,y){
 const segment=(x1,y1,x2,y2)=>ops.push({t:'l',x:x+x1,y:y+y1,x2:x+x2,y2:y+y2,w:.85})
 const put=(dx,dy,ch,size=11)=>ops.push(text(x+dx,y+dy,ch,size,false,'middle'))
 if(id==='ws38-12'&&i===0){
  put(49,30,'N')
  put(16,30,'H');put(82,30,'H');put(49,59,'H')
  put(46,14,'•');put(52,14,'•')
  for(const n of [33,65]){put(n,26,'•');put(n,33,'×',9)}
  put(46,45,'•');put(52,45,'×',9)
  return 68
 }
 if(id==='ws38-9'&&i===3){
  for(const a of [29,62]){
   put(a,34,'C');put(a,12,'H');put(a,56,'H')
   segment(a,15,a,24);segment(a,37,a,46)
  }
  segment(3,30,23,30);segment(35,30,56,30);segment(68,30,88,30)
  for(const [a,b] of [[13,18],[78,73]]){
   segment(a,3,a,59);segment(a,3,b,3);segment(a,59,b,59)
  }
  put(86,61,'n',9)
  return 71
 }
 return 0
}
// The bilingual edition prints both renderings of a point with a single mark.
function group(c,q,i,art){
 const rows=credit[q.id],b=c.p==='1B',both=c.lang==='both',zh=c.lang==='zh'
 if(!rows||rows.reduce((n,row)=>n+row[2],0)!==q.m)throw Error('Check marking for '+q.id)
 const ops=[],number=b?i+1:q.t[0]===13?1:3
 let y=0,last=[],start=0
 const star=b&&(/\*/.test(q.n)||q.n==='2026 Q10')
 ops.push(text(star?55:61,0,(star?'*':'')+number+'.',10.4))
 for(const [index,[raw,en,marks,tc]] of rows.entries()){
  const source=!marks&&/^20\d\d Q/.test(en)
  if(source){last=[];start=0}
  const tags=raw.match(/\([a-z0-9]+\)/g)||[]
  const extra=raw.replace(/\([a-z0-9]+\)/g,'').trim()
  let level=tags.length&&/^\((?:i+|iv|v|vi+|ix|x)\)$/.test(tags[0])?1:0
  if(tags.length&&/^\(\d+\)$/.test(tags[0]))level=2
  if(tags.length){
   const hierarchy=Array.from({length:level},(_,j)=>last[j]||'').concat(tags)
   const at=hierarchy.findIndex((s,i)=>s!==last[i])
   if(at>=0&&y)y+=at===0?10:5
   if(at>=0)hierarchy.forEach((tag,j)=>{if(tag&&j>=at)ops.push(text([80,100,124][j]||151,y,tag))})
   last=hierarchy;start=level+tags.length
  }
  const x=source?80:[100,100,124,151][start]||179
  if(source&&y)y+=8
  const prefix=extra&&!/^(\d+|Step [0-9]|Result|equation|explain|property [12]|diagram|colour|structure|comparison|variable|conclusion)$/i.test(extra)?'_'+extra+'_   ':''
  const ref=q.y===2024
  const note=!ref&&!marks&&!source&&!/^\d+\./.test(en)
  if(ref&&/^(Communication mark|Addition of NaCl|Increase in temperature)/.test(en))y+=10
  if(marks)ops.push({...text(508,y,marks,10.4,false,'middle'),award:marks,question:q.id})
  if((!zh||!tc)&&en)y=paragraph(ops,x,y,prefix+en,false,note)
  if(tc&&(zh||both))y=paragraph(ops,x,y,tc,true,note)
  y+=drawing(ops,q.id,index,x,y-5)
  if(note)y+=2
  for(const a of art||[]){
   if(a.after!==index)continue
   const scale=a.span?Math.min(a.span,482-x)/a.w:Math.min(.40,(482-x)/a.w,151/a.h)
   const w=a.w*scale,h=a.h*scale
   ops.push({t:'i',src:a.src,x,y:y-(en?6:9),w,h,crop:[0,0,1,1]})
   y+=h+11
  }
 }
 return {ops,h:y}
}
// The existing Paper 2 key includes marked alternatives, structural diagrams and fractions.
// Fit just the answer area of each scan to the reference columns, preserving every credit.
const regions={
 '13-en':[[310,1075,542,1605],[316,1074,542,1602]],
 '14-en':[[299,1090,565,1678],[293,1084,566,1365]],
 '13-zh':[[154,1166,236,1158],[174,1188,180,1454]],
 '14-zh':[[141,1159,171,1270],[174,1187,174,1147]]
}
function scanPage(c,q,d,pic,k,first){
 const p=head(c,first,0,d.zh)
 const key=q.t[0]+'-'+(d.zh?'zh':'en')
 const measured=pic.w===(d.zh?1370:1399)&&pic.h===(d.zh?1938:1932)&&regions[key]?.[k]
 const [begin,end,top,bottom]=measured||[0,pic.w,0,pic.h]
 const left=Math.max(0,begin-11),right=Math.min(pic.w,end+23)
 const scale=Math.min(446/(end-begin),(752-p.top+10)/(bottom-top))
 // Register the scan's original marks column with the typeset heading.
 const mx=62+(end-begin)*scale
 for(const op of p.ops){
  if(op.y<p.top-22||op.x<488)continue
  op.x+=mx-508
  if(op.x2)op.x2+=mx-508
 }
 p.ops.push({t:'i',src:pic.src,x:62-(begin-left)*scale,y:p.top-10,w:(right-left)*scale,h:(bottom-top)*scale,
  crop:[left/pic.w,top/pic.h,(right-left)/pic.w,(bottom-top)/pic.h]})
 return p
}
function compose({cfg:c,qs},docs){
 if(c.p==='1A'){
  const reference=root.Assessment44||require('./assessment44.js').Assessment44
  return [reference.keyPage({cfg:c,qs},docs)]
 }
 const output=[],book=c.p==='1B',split=Math.round(qs.length*2/3)
 let current,y
 for(const [i,q] of qs.entries()){
  if(!credit[q.id]){
   const scans=docs[i]||[]
   for(const d of scans){
    const pages=d.ms?.slice(!d.zh&&q.p==='2'&&d.ms.length===3?1:0)||[]
    if(!pages.length)throw Error('Missing marking scheme')
    pages.forEach((pic,k)=>output.push(scanPage(c,{...q,t:q.t||[]},d,pic,k,!output.length||c.lang==='both'&&k===0)))
   }
   current=null
   continue
  }
  const part=book?(i===0?1:i===split?2:0):0
  const g=group(c,q,i,docs[i]?.[0]?.figures)
  if(!current||part||y+g.h>762){
   current=head(c,!output.length,part,c.lang==='zh')
   output.push(current);y=current.top
  }
  if(y+g.h>780)throw Error('Marking group too tall for '+q.id)
  for(const op of g.ops){
   op.y+=y
   if(op.t==='l')op.y2+=y
   current.ops.push(op)
  }
  y+=g.h+26
 }
 output.forEach((p,i)=>{
  p.folio=i+1
  p.ops.push(text(62,809,'WONG SIR    /    2026-MOCK-CHEM-MS    '+c.p,8.5),text(296,809,p.folio,11,false,'middle'))
 })
 return output
}
root.Marking43={compose}
})(typeof module==='object'&&module.exports?module.exports:window)
