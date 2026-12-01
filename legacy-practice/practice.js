(async () => {
  'use strict';
  const $ = id => document.getElementById(id);
  const topics = {
    I:'Planet Earth', II:'Microscopic World I', III:'Metals, moles and reacting masses',
    IV:'Acids and bases', V:'Fossil fuels and carbon compounds', VI:'Microscopic World II',
    VII:'Redox, cells and electrolysis', VIII:'Chemical reactions and energy',
    IX:'Rate of reaction', X:'Chemical equilibrium', XI:'Chemistry of carbon compounds',
    XII:'Patterns in the chemical world', IND:'Industrial chemistry', AN:'Analytical chemistry'
  };
  const names = {CE:'HKCEE', AL:'HKALE'};
  const perPage = 16;
  let data, playerMap, ready;
  try {
    [data,playerMap,ready] = await Promise.all(['catalog.json','player-map.json','ready.json'].map(async file=>{
      const response=await fetch(file);
      if(!response.ok)throw new Error('Practice data could not load');
      return response.json();
    }));
  } catch {
    $('resultCount').textContent = 'The questions could not load. Please reload the page.';
    $('files').disabled = true;
    return;
  }
  const entries = data.units.flatMap(unit => unit.entries.map(([ref,n,question,answer,answerNumber,answerRef],i) => {
    const [exam,shortYear,paper,original] = ref.split('/');
    const year = Number(shortYear) + (Number(shortYear) >= 80 ? 1900 : 2000);
    const [questionParts,answerParts,format,archiveKey]=playerMap[unit.unit][i];
    const starter=ready[unit.unit+':'+ref];
    return {id:unit.unit+':'+i,starter,questionParts,answerParts,format,archiveKey,unit,ref,exam,year,paper:paper||'unknown',original:original||'',n,question,answer,answerNumber,answerRef,
      keywords:[unit.title,topics[unit.topic],unit.unit,'unit '+unit.unit,names[exam],year,paper&&'paper '+paper,ref].join(' ').toLowerCase()};
  })).sort((a,b) => b.year-a.year || a.exam.localeCompare(b.exam) ||
    a.paper.localeCompare(b.paper) || a.original.localeCompare(b.original, 'en', {numeric:true}));
  const knownFiles = new Map([data.teacher,...data.units.map(u=>u.file)].map(file=>[cleanName(file),file]));
  const pdfUrls = new Map();
  let exam = '', page = 0, shown = [], current = null, priorFocus = null;
  let responses = {};
  const saveKey='chemistry-legacy-responses-v1';
  try{responses=JSON.parse(localStorage.getItem(saveKey)||'{}')||{}}catch{}
  function response(entry){return responses[entry.id]||{}}
  function save(entry,record){
    responses[entry.id]=record;
    try{localStorage.setItem(saveKey,JSON.stringify(responses))}catch{}
  }
  const available=entry=>Boolean(entry.starter||pdfUrls.has(entry.unit.file));


  for (const [key,title] of Object.entries(topics)) $('topic').add(new Option(title,key));
  for (const year of [...new Set(entries.map(x=>x.year))]) $('year').add(new Option(String(year),String(year)));
  for (const button of document.querySelectorAll('[data-exam]')) button.addEventListener('click', () => {
    exam = button.dataset.exam;
    for (const other of document.querySelectorAll('[data-exam]')) other.setAttribute('aria-pressed',String(other===button));
    resetPage();
  });
  for (const id of ['topic','year','paper']) $(id).addEventListener('change',resetPage);
  $('search').addEventListener('input',resetPage);
  $('playableOnly').addEventListener('change',resetPage);
  $('clear').addEventListener('click',() => {
    for (const id of ['topic','year','paper','search']) $(id).value='';
    document.querySelector('[data-exam=""]').click();
  });
  $('prev').addEventListener('click',()=>{page--; render();$('resultCount').scrollIntoView({block:'nearest'});});
  $('next').addEventListener('click',()=>{page++; render();$('resultCount').scrollIntoView({block:'nearest'});});
  function resetPage(){page=0;render()}
  function node(tag,text,cls){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  }
  function card(entry){
    const {unit,ref,exam,year,paper,n,answerNumber,answerRef}=entry;
    const li=node('li',null,'result'), description=node('div'), title=node('h3');
    title.append(node('span',names[exam],'tag'),document.createTextNode(ref));
    description.append(title,node('p',unit.title+' · Unit '+unit.unit+' · '+year+' · '+
      (paper==='unknown'?'paper not stated':'Paper '+paper)+' · Student Q'+n));
    if(answerRef)description.append(node('p','Annotated source is labelled '+answerRef+'; both editions show parts (b) and (c).','ref-note'));
    else if(ref==='CE/87/II/I')description.append(node('p','The source prints “I” as the question reference.','ref-note'));
    if(answerNumber!==n)description.append(node('p','Annotated edition numbers this item Q'+answerNumber+'.','ref-note'));
    if(entry.starter)description.append(node('p','Ready to practise · no files needed','play-note'));
    if(response(entry).checked)description.append(node('p','Attempted on this device','play-note'));
    const actions=node('div',null,'actions');
    if(available(entry)){
      const button=node('button',response(entry).checked?'Review attempt →':'Practise →','open');
      button.type='button';
      button.addEventListener('click',()=>{priorFocus=button;start(entry)});
      actions.append(button);
    }else{
      const link=node('a','Load archive to practise','pdf-label');link.href='#archiveSetup';actions.append(link);
    }
    li.append(description,actions);
    return li;
  }
  function render(){
    const topic=$('topic').value,year=$('year').value,paper=$('paper').value;
    const query=$('search').value.trim().toLowerCase();
    const only=$('playableOnly').checked;
    const matches=entries.filter(e=>(!only||available(e))&&(!exam||e.exam===exam)&&(!topic||e.unit.topic===topic)&&
      (!year||String(e.year)===year)&&(!paper||e.paper===paper)&&(!query||e.keywords.includes(query)||
      e.ref.toLowerCase().includes(query.replace(/\s/g,''))));
    shown=matches;
    const totalPages=Math.max(1,Math.ceil(matches.length/perPage));
    page=Math.max(0,Math.min(page,totalPages-1));
    const first=page*perPage;
    $('resultCount').textContent=matches.length ? 'Showing '+(first+1)+'–'+Math.min(first+perPage,matches.length)+' of '+matches.length+' entries'
      : 'No matching questions. Try another filter or uncheck “Show questions ready to practise”.';
    $('results').replaceChildren(...matches.slice(first,first+perPage).map(card));
    $('paging').hidden=totalPages===1;
    $('pageLabel').textContent='Page '+(page+1)+' of '+totalPages;
    $('prev').disabled=page===0;
    $('next').disabled=page===totalPages-1;
    updateQuestionNav();
  }

  let pdfModule;
  const pdfDocuments=new Map();
  function pdfDocument(url){
    if(!pdfModule)pdfModule=import('./vendor/pdf.min.mjs').then(pdf=>{
      pdf.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',location.href).href;
      return pdf;
    });
    if(!pdfDocuments.has(url))pdfDocuments.set(url,pdfModule.then(pdf=>pdf.getDocument({
      url, isEvalSupported:false, useSystemFonts:true, disableFontFace:true
    }).promise));
    return pdfDocuments.get(url);
  }
  function renderPDF(host,file,parts,label){
    const url=pdfUrls.get(file);
    if(!url){
      host.append(node('p','Load the '+label.toLowerCase()+' PDF to view the source page.','muted'));
      return;
    }
    const pane=node('div',null,'pdf-pane'), controls=node('div',null,'pdf-controls');
    const previous=node('button','← PDF page'), next=node('button','PDF page →');
    const toggle=node('button','Show full page'), state=node('p','Loading PDF…','pdf-state');
    const zoomOut=node('button','− Zoom'), zoomIn=node('button','+ Zoom');
    const canvas=node('canvas',null,'pdf-canvas'), scroll=node('div',null,'pdf-scroll');
    scroll.tabIndex=0;scroll.setAttribute('aria-label',label+' preview, scroll horizontally when zoomed');
    const link=node('a','Open this page in a PDF tab','pdf-fallback');
    link.target='_blank';link.rel='noopener';
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label+' from the original PDF');
    controls.append(previous,next,toggle,zoomOut,zoomIn);
    scroll.append(canvas);pane.append(controls,state,scroll,link);host.append(pane);
    let full=false,index=0,currentPage=parts[0][0],doc,drawId=0,zoom=1;
    previous.disabled=next.disabled=toggle.disabled=zoomOut.disabled=zoomIn.disabled=true;
    async function draw(){
      const id=++drawId;
      const [number,start,end]=full?[currentPage,0,1]:parts[index];
      currentPage=number;
      link.href=url+'#page='+number;
      canvas.hidden=true;
      state.textContent=label+' · PDF p. '+number+(!full&&parts.length>1?' · part '+(index+1)+' of '+parts.length:'');
      previous.disabled=full?number<=1:index===0;
      next.disabled=full?number>=doc.numPages:index>=parts.length-1;
      toggle.textContent=full?'Show question excerpt':'Show full page';
      zoomIn.disabled=zoom>=3;zoomOut.disabled=zoom<=1;
      if(zoom>1)state.textContent+=' · '+Math.round(zoom*100)+'% zoom';
      try{
        const page=await doc.getPage(number);
        const natural=page.getViewport({ scale:1 });
        const displayWidth=Math.max(220,Math.min(1000,pane.clientWidth))*zoom;
        const viewport=page.getViewport({scale:Math.min(4,displayWidth*2/natural.width)});
        const buffer=document.createElement('canvas');
        buffer.width=Math.ceil(viewport.width);
        buffer.height=Math.ceil(viewport.height*(end-start));
        const context=buffer.getContext('2d',{alpha:false});
        await page.render({canvasContext:context,viewport,transform:[1,0,0,1,0,-viewport.height*start],background:'white'}).promise;
        if(id!==drawId||!pane.isConnected)return;
        canvas.width=buffer.width;canvas.height=buffer.height;
        canvas.style.width=zoom===1?'min(100%, 1000px)':displayWidth+'px';
        canvas.getContext('2d').drawImage(buffer,0,0);
        canvas.hidden=false;
      }catch{
        if(id===drawId)state.textContent=label+' · PDF p. '+number+' · preview unavailable. Use the PDF tab link below.';
      }
    }
    previous.onclick=()=>{if(full)currentPage--;else index--;draw()};
    next.onclick=()=>{if(full)currentPage++;else index++;draw()};
    toggle.onclick=()=>{full=!full;draw()};
    zoomIn.onclick=()=>{zoom=Math.min(3,zoom+.5);draw()};
    zoomOut.onclick=()=>{zoom=Math.max(1,zoom-.5);draw()};
    link.href=url+'#page='+currentPage;
    pdfDocument(url).then(d=>{doc=d;if(pane.isConnected){toggle.disabled=false;draw()}}).catch(()=>{
      state.textContent='The PDF preview could not load. Use the PDF tab link below.';
    });
  }
  function updateQuestionNav(){
    const pos=shown.indexOf(current);
    $('previousQuestion').disabled=pos<=0;
    $('nextQuestion').disabled=pos<0||pos>=shown.length-1;
  }
  function showFeedback(record){
    const entry=current, checked=Boolean(record.checked);
    const status=$('answerStatus'), output=$('answerView');
    status.textContent='';delete status.dataset.result;output.replaceChildren();
    $('retry').hidden=!checked;
    $('check').disabled=checked;
    for(const input of $('choiceGrid').querySelectorAll('input'))input.disabled=checked;
    $('written').readOnly=checked;
    if(!checked)return;
    const key=entry.starter?.key||entry.archiveKey;
    if(key){
      const correct=record.choice===key;
      status.textContent=(correct?'Correct.':'Not quite.')+' The answer is '+key+'.';
      status.dataset.result=correct?'correct':'retry';
    }else status.textContent='Response saved. Compare it with the worked answer.';
    if(entry.starter?.feedback)output.append(node('p',entry.starter.feedback));
    else renderPDF(output,data.teacher,entry.answerParts,'Annotated answer');
  }
  function start(entry,navigate=true){
    current=entry;
    const record=response(entry);
    const player=$('player'), source=$('questionView'), choices=$('choiceGrid');
    player.hidden=false;
    $('playerTitle').textContent=entry.unit.title;
    $('playerSource').textContent=names[entry.exam]+' · '+entry.ref+' · Student Q'+entry.n;
    source.replaceChildren();choices.replaceChildren();
    if(entry.starter)source.append(node('p',entry.starter.stem));
    else renderPDF(source,entry.unit.file,entry.questionParts,'Question');
    const mc=entry.starter?Boolean(entry.starter.options):entry.format==='mc';
    $('answerChoices').hidden=!mc;
    $('writtenResponse').hidden=mc;
    $('written').value=record.written||'';
    if(mc){
      'ABCD'.split('').forEach((letter,i)=>{
        const label=node('label',null,'choice-label'),radio=node('input'),content=node('span');
        radio.type='radio';radio.name='answer';radio.value=letter;radio.checked=record.choice===letter;
        content.append(node('b',letter),document.createTextNode(entry.starter?.options?.[i]?' · '+entry.starter.options[i]:''));
        label.append(radio,content);choices.append(label);
      });
    }
    $('check').textContent=mc?'Check answer':'Compare with worked answer';
    showFeedback(record);updateQuestionNav();
    if(navigate){$('playerTitle').focus({preventScroll:true});player.scrollIntoView({block:'start'})}
  }
  $('choiceGrid').addEventListener('change',event=>{
    if(current&&event.target.name==='answer')save(current,{...response(current),choice:event.target.value,checked:false});
  });
  $('written').addEventListener('input',()=>{if(current)save(current,{...response(current),written:$('written').value,checked:false})});
  $('responseForm').addEventListener('submit',event=>{
    event.preventDefault();
    if(!current)return;
    const record=response(current);
    const blank=$('answerChoices').hidden?!record.written?.trim():!record.choice;
    if(blank){$('answerStatus').textContent=$('answerChoices').hidden?'Write your answer first.':'Choose an answer first.';return}
    const checked={...record,checked:true};
    save(current,checked);showFeedback(checked);
  });
  $('retry').onclick=()=>{
    if(!current)return;
    save(current,{});
    start(current,false);
    const focus=$('answerChoices').hidden?$('written'):$('choiceGrid').querySelector('input');
    focus?.focus({preventScroll:true});
  };
  $('backToList').onclick=()=>{
    $('player').hidden=true;current=null;
    const entry=priorFocus?.closest('li');
    const index=Array.from($('results').children).indexOf(entry);
    render();
    const focus=$('results').children[index]?.querySelector('button')||$('browseTitle');
    focus.focus({preventScroll:true});focus.scrollIntoView({block:'center'});
  };
  $('previousQuestion').onclick=()=>{const entry=shown[shown.indexOf(current)-1];if(entry)start(entry)};
  $('nextQuestion').onclick=()=>{const entry=shown[shown.indexOf(current)+1];if(entry)start(entry)};

  function cleanName(name){return name.split(/[\\/]/).pop().trim().normalize('NFC').toLowerCase()}
  const maxPDF=24*1024*1024, maxZip=80*1024*1024;
  function addPDF(name,bytes){
    if(!knownFiles.has(cleanName(name))||bytes.length>maxPDF||
        new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')return false;
    const standard=knownFiles.get(cleanName(name));
    if(pdfUrls.has(standard)){
      const old=pdfUrls.get(standard);
      URL.revokeObjectURL(old);
      pdfDocuments.get(old)?.then(doc=>doc.destroy()).catch(()=>{});
      pdfDocuments.delete(old);
    }
    pdfUrls.set(standard,URL.createObjectURL(new Blob([bytes],{type:'application/pdf'})));
    return true;
  }
  async function inflate(bytes,expected){
    let decompressor;
    try {decompressor = new DecompressionStream('deflate-raw')}
    catch {throw new Error('This browser cannot open ZIP files. Extract the ZIP and select the PDFs instead.')}
    const reader=new Blob([bytes]).stream().pipeThrough(decompressor).getReader();
    const output=new Uint8Array(expected);
    let pos=0;
    try {
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        if(pos+value.length>expected)throw new Error('ZIP entry exceeds its stated size.');
        output.set(value,pos); pos+=value.length;
      }
      if(pos!==expected)throw new Error('ZIP entry is incomplete.');
      return output;
    } finally {await reader.cancel().catch(()=>{});}
  }
  async function loadZip(file){
    if(file.size>maxZip)throw new Error('This ZIP exceeds the 80 MB load limit.');
    const buffer=await file.arrayBuffer(), view=new DataView(buffer), bytes=new Uint8Array(buffer);
    const u16=p=>view.getUint16(p,true), u32=p=>view.getUint32(p,true);
    const decode=new TextDecoder();
    let end=buffer.byteLength-22;
    while(end>=Math.max(0,buffer.byteLength-65557)){
      if(u32(end)===0x06054b50&&end+22+u16(end+20)===buffer.byteLength)break;
      end--;
    }
    if(end<Math.max(0,buffer.byteLength-65557))throw new Error('ZIP directory not found.');
    const count=u16(end+10), directoryStart=u32(end+16), directoryEnd=directoryStart+u32(end+12);
    if(count>500||u16(end+4)||u16(end+6)||directoryEnd>end)throw new Error('Unsupported ZIP directory.');
    let cursor=directoryStart, added=0;
    const visited=new Set();
    for(let i=0;i<count;i++){
      if(cursor+46>directoryEnd||u32(cursor)!==0x02014b50)throw new Error('ZIP directory is incomplete.');
      const flags=u16(cursor+8),method=u16(cursor+10),compressed=u32(cursor+20),size=u32(cursor+24);
      const nameLength=u16(cursor+28),local=u32(cursor+42),name=decode.decode(bytes.subarray(cursor+46,cursor+46+nameLength));
      cursor+=46+nameLength+u16(cursor+30)+u16(cursor+32);
      if(cursor>directoryEnd)throw new Error('ZIP directory is incomplete.');
      const key=cleanName(name);
      if(!knownFiles.has(key)||visited.has(key))continue;
      if(flags&1||size>maxPDF||local+30>directoryStart||u32(local)!==0x04034b50)continue;
      const start=local+30+u16(local+26)+u16(local+28);
      if(start+compressed>directoryStart)continue;
      const payload=bytes.subarray(start,start+compressed);
      const unpacked=method===0&&compressed===size ? payload : method===8 ? await inflate(payload,size) : null;
      if(unpacked&&addPDF(name,unpacked)){visited.add(key);added++}
    }
    return added;
  }
  $('files').addEventListener('change',async event=>{
    const input=event.currentTarget, files=[...input.files];
    if(!files.length)return;
    input.disabled=true;
    $('sourceStatus').textContent='Loading PDFs in this browser…';
    let added=0, error='';
    try{
      for(const file of files){
        if(/\.zip$/i.test(file.name))added+=await loadZip(file);
        else if(knownFiles.has(cleanName(file.name))&&file.size<=maxPDF&&addPDF(file.name,new Uint8Array(await file.arrayBuffer())))added++;
      }
    }catch(e){error=e instanceof RangeError?'The ZIP could not be read. Try selecting the extracted PDFs.':e.message}
    const status=pdfUrls.size+' of '+knownFiles.size+' source PDFs loaded.';
    $('sourceStatus').textContent=error ? error+' '+status : added ? status : 'No matching PDFs found. Use the original ZIP or its extracted PDFs. '+status;
    input.value='';
    input.disabled=false;
    resetPage();
    if(current&&available(current))start(current,false);
  });
  render();
})();
