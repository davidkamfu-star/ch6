'use strict';
// The preview and the PDF share this page plan and renderer. All coordinates
// use a 1500 px A4 canvas. Only the selected rectangles reach the PDF.
const Worksheets=(()=>{
const W=1500,H=2121,X=87,B=W-X*2,Y=139,F=1986,cap=F-Y,per=20;
const ink='#11284a',blue='#174aac',muted='#47607d',line='#bacbe0',pale='#eef4fe',green='#086b64';
function plan(rows,assets,lang,teacher,opts){
 if(!rows.length)throw Error('Empty paper');
 const en=lang==='EN',t=(z,e)=>en?e:z;
 const marks=rows.reduce((s,q)=>s+q.max,0),toc=Math.ceil(rows.length/per);
 const pages=Array.from({length:toc},()=>({index:true,blocks:[]})),entries=[];
 let page;
 for(const [i,q] of rows.entries()){
  const parts=[];
  if(opts.localSheets){
   const id=q.id+lang;
   const [questions,solutions]=q.p===1?ExamSheets[id]:[[[id,...ClassMedia[id]]],[[id+'m',...ClassMedia[id+'m']]]];
   function addParts(group,key){
    for(const [file,w,h] of group){
     const width=Math.min(B,Math.round(w*(q.p===1?1.1:1.35)));
     parts.push({src:'exam-media/'+file+'.webp',width,h:Math.ceil(h*width/w),key});
    }
   }
   addParts(questions,false);if(teacher)addParts(solutions,true);
  }else if(q.p===1){
   const [asks,keys]=assets[q.id+lang];
   if(!asks.length||teacher&&!keys.length)throw Error(q.id);
   for(const [file,h] of asks)parts.push({src:'https://davidkamfu-star.github.io/ch6/math-bank/sheets/'+file+'.webp',h:Math.ceil(h*B/1365)});
   if(teacher)for(const [file,h] of keys)parts.push({src:'https://davidkamfu-star.github.io/ch6/math-bank/sheets/'+file+'.webp',h:Math.ceil(h*B/1365),key:true});
  }else{
   const v=q.raw[lang], [,,top,end,diagram,steps]=v.box;
   if(!(top>10&&top<end&&end<diagram&&diagram<steps&&steps<v.end&&v.end<1600))throw Error(q.id);
   const start=top-9,len=(teacher?v.end+6:Math.min(end+12,diagram-4))-start;
   parts.push({src:'https://davidkamfu-star.github.io/ch6/math-bank/paper2/media/'+q.id+lang+'.webp',start,len,h:Math.ceil(len*B/1045)});
  }
  let first=true;
  for(const [j,part] of parts.entries()){
   const work=teacher?0:q.p===2?80:Math.min(560,135+q.max*69);
   const size=Math.min(cap,part.h+94+work);
   const fit=page&&page.indexId===Math.floor(i/per)&&page.left>=size+48&&page.blocks.length<2;
   if(!fit||first&&(teacher||!opts.compact||parts.length>1)||!first&&!part.key){
    page={indexId:Math.floor(i/per),blocks:[],left:cap};pages.push(page)
   }
   const top=F-page.left+(page.blocks.length?48:0);
   if(first)entries.push({q,i,to:pages.length-1,top});
   const h=Math.min(part.h,cap-94-(q.p===2&&!teacher?65:0));
   page.blocks.push({q,i,top,part,h,j,first});
   page.left=F-top-size;
   first=false;
  }
 }
 return {pages,entries,teacher,lang,opts,marks,t,en,edition:teacher?t('教師版','Teacher edition'):t('學生版','Student edition'),title:opts.title|| (opts.mock?t('數學模擬試卷','Mathematics mock exam'):t('數學課題練習','Mathematics worksheet'))};
}
async function image(url,signal){
 for(let k=0;k<2;k++){
  signal.throwIfAborted();
  const c=new AbortController(),stop=()=>c.abort(),timer=setTimeout(stop,25000);
  signal.addEventListener('abort',stop);
  try{
   const r=await fetch(url,{signal:c.signal,cache:k?'reload':'default'});
   if(!r.ok)throw Error('HTTP '+r.status);
   const blob=await r.blob();
   if(typeof createImageBitmap==='function')return await createImageBitmap(blob);
   const img=new Image(),obj=URL.createObjectURL(blob);img.src=obj;
   try{await img.decode();return img}finally{URL.revokeObjectURL(obj)}
  }catch(err){if(k||signal.aborted)throw Error(url)}
  finally{clearTimeout(timer);signal.removeEventListener('abort',stop)}
 }
}
async function paint(model,n,canvas,signal){
 const {pages,entries,opts,en,t,edition,marks,lang,teacher,title}=model,pg=pages[n],links=[];
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d',{alpha:false});
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function txt(s,x,y,size=28,color=ink,weight=500,width=B,align='left'){
  c.font=weight+' '+size+'px Arial,"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y,width);
 }
 const ref=q=>(q.p===1?t('卷一','P1')+' '+q.section:t('卷二','P2'))+'   '+q.year+' Q'+q.n;
 const points=q=>q.max+t(' 分',q.max===1?' mark':' marks');
 rect(0,0,W,H,'white');rect(X,50,10,37,'#ecb324');
 txt(pg.index?'HKDSE  /  '+t('數學必修部分','MATHEMATICS'):title,X+28,82,32,blue,700,990);
 txt(edition,W-X,82,28,teacher?green:ink,700,303,'right');rect(X,108,B,3,blue);
 if(pg.index){
  txt(title,X,203,54,ink,700);
  txt(entries.length+t(' 題',' Q')+'    /    '+marks+t(' 分',' marks')+(opts.mins?'    /    '+opts.mins+t(' 分鐘',' min'):''),X,265,32,blue,700);
  txt(t('姓名 ____________________     班別 __________     日期 __________','Name ____________________     Class __________     Date __________'),X,345,30);
  txt(t('目錄','Contents')+'   '+(n+1)+' / '+Math.ceil(entries.length/per),X,443,34,ink,700);
  txt(t('按題目跳至該頁','Select a question to jump to its page'),W-X,440,27,muted,500,820,'right');
  rect(X,477,B,56,ink);
  for(const [s,x] of [[t('題號','No.'),21],[t('來源','Source'),126],[t('課題','Topic'),475],[t('分數','Marks'),1090],[t('頁','Page'),1217]])txt(s,X+x,515,26,'white',700);
  entries.slice(n*per,(n+1)*per).forEach(({q,i,to,top},j)=>{
   const y=537+70*j;if(j%2===0)rect(X,y,B,70,pale);
   txt(i+1,X+21,y+46,30,blue,700);txt(ref(q),X+126,y+46,28,ink,500,322);
   txt(q.label[+en],X+475,y+46,28,ink,500,587);txt(q.max,X+1130,y+46,28,ink,600,90,'center');
   txt(to+1,X+1240,y+46,28,blue,700,70,'center');links.push([X,y,B,70,to,top===Y?0:top-22]);
  });
  if(n)links.push([X,387,330,78,n-1,0]);
  if(n+1<Math.ceil(entries.length/per)){txt(t('下一頁 →','Next →'),W/2,2068,26,blue,600,450,'center');links.push([W/2-180,2010,360,90,n+1,0])}
 }else{
  for(const [j,{part,q,i,h,top,first}] of pg.blocks.entries()){
   const bottom=(pg.blocks[j+1]?.top||F)-10;
   rect(X,top,B,65,part.key?'#e6f6f2':pale);rect(X,top,114,65,part.key?green:blue);
   txt('Q'+(i+1),X+57,top+44,31,'white',700,98,'center');
   const label=part.key?t('評卷參考','Marking scheme'):!first?t('續頁','Continued'):q.label[+en];
   txt(ref(q),X+138,top+44,28,ink,700,330);txt(label,X+500,top+44,27,part.key?green:ink,600,620);
   txt(points(q),W-X-21,top+44,27,ink,700,162,'right');
   const img=await image(part.src,signal);
   try{
    const y=top+78;
    if(!part.width&&q.p===2&&(img.width!==1199||img.height!==1696))throw Error(q.id);
    const width=Math.min(B,Math.round((part.width||B)*h/part.h));
    if(part.width)c.drawImage(img,X,y,width,h);
    else c.drawImage(img,q.p===2?77:0,part.start||0,q.p===2?1045:img.width,part.len||img.height,(W-width)/2,y,width,h);
    if(!teacher&&q.p===2)txt(t('答案','Answer')+'  __________',W-X-22,Math.min(bottom,y+h+53),27,muted,500,350,'right');
    if(!teacher&&q.p===1)for(let z=y+h+64;z<=bottom;z+=72)rect(X+18,z,B-36,1.5,line);
   }finally{img.close?.()}
  }
  txt(t('返回目錄','Back to contents'),W/2,2068,26,blue,600,500,'center');links.push([W/2-245,2015,490,82,pg.indexId,0]);
 }
 rect(X,2010,B,2,line);txt('WONG SIR   /   HKDSE',X,2068,23,muted,600);
 txt(n+1+'  /  '+pages.length,W-X,2068,26,muted,600,280,'right');
 return links
}
async function build(m,signal,update){
 const doc=await PDFLib.PDFDocument.create(),w=595.28,h=841.89;
 doc.setTitle(m.title+' · '+m.edition);doc.setAuthor('Wong Sir');doc.setLanguage(m.en?'en':'zh-Hant');
 const pages=m.pages.map(()=>doc.addPage([w,h])),canvas=document.createElement('canvas');
 for(const [i,page] of pages.entries()){
  signal.throwIfAborted();update(i+1,pages.length);
  const links=await paint(m,i,canvas,signal);
  const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.95));if(!blob)throw Error('Canvas');
  const img=await doc.embedJpg(await blob.arrayBuffer());
  page.drawImage(img,{x:0,y:0,width:w,height:h});await img.embed();
  for(const [x,y,a,b,to,top] of links){
   const link=doc.context.obj({Type:'Annot',Subtype:'Link',Border:[0,0,0],Rect:[x*w/W,h-(y+b)*h/H,(x+a)*w/W,h-y*h/H],Dest:[pages[to].ref,'XYZ',0,h-top*h/H,null]});
   page.node.addAnnot(doc.context.register(link))
  }
 }
 canvas.width=canvas.height=1;signal.throwIfAborted();return doc.save();
}
return {plan,paint,build}
})();
