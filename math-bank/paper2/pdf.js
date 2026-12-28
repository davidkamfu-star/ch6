'use strict';
// Layout coordinates use the same pixel grid as the bilingual source sheets.
const Paper2PDF = (() => {
 const W=1199,H=1696,A4=[595.28,841.89],perIndex=23;
 const blue='#164fa7',ink='#122f54',muted='#475f7e',pale='#edf4fc';

 function plan(items,lang,teacher){
  if(!items.length)throw Error('Empty selection');
  const pages=[],entries=[],offset=Math.ceil(items.length/perIndex);
  for(const q of items){
   const v=q[lang], [, ,top,bottom,diagram,steps]=v.box;
   if(!(top>10&&top<bottom&&bottom<diagram&&diagram<steps&&steps<v.end&&v.end<1600))
    throw Error('Invalid sheet bounds: '+q.id);
   // Never send the original, solution-bearing sheet to the PDF encoder.
   const start=top-9,stop=teacher?v.end+6:Math.min(bottom+12,diagram-4);
   const height=stop-start+56;
   let page=pages.at(-1);
   // Keep each question intact. Leave working space below both short questions.
   if(teacher||entries.length%perIndex===0||page.length===2||page[0].height+height+180>1500){
    page=[];pages.push(page);
   }
   const entry={q,start,stop,height,page:offset+pages.length-1,index:Math.floor(entries.length/perIndex),y:104};
   if(page.length)entry.y+=page[0].height+Math.floor((1500-height-page[0].height)/2);
   page.push(entry);entries.push(entry);
  }
  return {pages,entries,offset};
 }

 async function readSheet(url,signal){
  for(let attempt=0;attempt<2;attempt++){
   const controller=new AbortController(),abort=()=>controller.abort();
   signal.throwIfAborted();
   signal.addEventListener('abort',abort);
   const timer=setTimeout(abort,25000);
   try{
    const response=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'default'});
    if(!response.ok)throw Error('HTTP '+response.status);
    const img=await createImageBitmap(await response.blob());
    if(img.width===W&&img.height===H)return img;
    img.close();throw Error('Unexpected sheet dimensions');
   }catch(err){
    if(attempt||signal.aborted)throw err;
   }finally{
    clearTimeout(timer);signal.removeEventListener('abort',abort);
   }
  }
 }

 async function build({items,lang,teacher,scope,source,progress,signal}){
  const {pages,entries,offset}=plan(items,lang,teacher);
  const en=lang==='EN',t=(zh,eng)=>en?eng:zh;
  const edition=teacher?t('教師版','Teacher edition'):t('學生版','Student edition');
  const paper=t('HKDSE 數學卷二','HKDSE Mathematics Paper 2');
  const doc=await PDFLib.PDFDocument.create();
  doc.setTitle([paper,scope,edition].join(' · '));doc.setAuthor('Wong Sir');
  doc.setLanguage(en?'en':'zh-Hant');
  const leaves=Array.from({length:offset+pages.length},()=>doc.addPage(A4));
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d',{alpha:false});
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function text(value,x,y,size,color=ink,weight=600,width=1040,align='left'){
   ctx.font=weight+' '+size+'px Arial, "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif';
   ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(String(value),x,y,width);
  }
  function link(page,x,y,w,h,to,top=0){
   const sx=A4[0]/W,sy=A4[1]/H;
   const annotation=doc.context.obj({Type:'Annot',Subtype:'Link',Border:[0,0,0],
    Rect:[x*sx,(H-y-h)*sy,(x+w)*sx,(H-y)*sy],Dest:[leaves[to].ref,'XYZ',0,(H-top)*sy,null]});
   page.node.addAnnot(doc.context.register(annotation));
  }
  function frame(i){
   rect(0,0,W,H,'#fff');rect(80,47,8,28,'#eeac25');
   text(paper,105,71,26,blue,700,660);
   text(edition,1119,71,24,ink,600,350,'right');
   rect(80,88,1039,2,blue);rect(80,1611,1039,2,'#b9cce2');
   text('WONG SIR',80,1651,20,muted);
   text((i+1)+'  /  '+leaves.length,1119,1651,22,muted,600,150,'right');
  }
  async function encode(page){
   signal.throwIfAborted();
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.96));
   if(!blob)throw Error('Could not render page');
   const image=await doc.embedJpg(await blob.arrayBuffer());
   page.drawImage(image,{x:0,y:0,width:A4[0],height:A4[1]});
   await image.embed();
  }
  for(let i=0;i<offset;i++){
   const page=leaves[i];frame(i);
   text(scope,80,161,44,ink,700);
   text(t('目錄','Contents')+'   '+(i+1)+' / '+offset,80,223,30,blue);
   text(items.length+t(' 題',items.length===1?' question':' questions'),1119,223,25,muted,600,300,'right');
   text(teacher?t('按題目跳至試題及逐步詳解。','Select a question to see it with its worked solution.')
    :t('按題目跳至試題。請選出最合適的答案。','Select a question to jump to it. Choose the best answer for each.'),80,267,23,muted,400);
   entries.slice(i*perIndex,(i+1)*perIndex).forEach(({q,page:to,y:top},j)=>{
    const y=301+56*j;
    if(j%2===0)rect(80,y,1039,56,pale);
    text(q.y+'   Q'+q.n,99,y+37,24,blue,700,174);
    text(q[lang].label,291,y+37,24,ink,500,720);
    text(to+1,1099,y+37,24,blue,700,75,'right');
    link(page,80,y,1039,56,to,top===104?0:top-20);
   });
   if(i>0){text(t('上一頁','Previous'),395,1651,22,blue);link(page,365,1615,190,64,i-1)}
   if(i+1<offset){text(t('下一頁','Next'),738,1651,22,blue);link(page,700,1615,185,64,i+1)}
   await encode(page);
  }
  let done=0;
  for(const rows of pages){
   const i=rows[0].page,page=leaves[i];frame(i);
   for(const {q,y,start,stop,height} of rows){
    progress(++done,items.length);
    const img=await readSheet(source(q),signal);
    try{
     rect(80,y,1039,52,pale);rect(80,y,198,52,ink);
     text(q.y+'   Q'+q.n,96,y+35,25,'#fff',700,166);
     text(q[lang].label,301,y+35,25,ink,600,790);
     ctx.drawImage(img,77,start,1045,stop-start,77,y+56,1045,stop-start);
    }finally{img.close()}
    if(!teacher){
     text(t('答案','Answer')+'  ______',1114,y+height+53,22,muted,500,240,'right');
    }
   }
   text(t('返回目錄','Back to contents'),600,1651,23,blue,600,470,'center');
   link(page,352,1613,496,70,rows[0].index);
   await encode(page);
  }
  canvas.width=canvas.height=1;
  return doc.save();
 }
 return {plan,build};
})();
