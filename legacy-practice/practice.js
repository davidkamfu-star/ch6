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
  let data;
  try {
    const response = await fetch('catalog.json');
    if (!response.ok) throw new Error('Index could not be loaded');
    data = await response.json();
  } catch {
    $('resultCount').textContent = 'The question index could not load. Please reload the page.';
    $('files').disabled = true;
    return;
  }
  const entries = data.units.flatMap(unit => unit.entries.map(([ref,n,question,answer,answerNumber,answerRef]) => {
    const [exam,shortYear,paper,original] = ref.split('/');
    const year = Number(shortYear) + (Number(shortYear) >= 80 ? 1900 : 2000);
    return {unit,ref,exam,year,paper:paper||'unknown',original:original||'',n,question,answer,answerNumber,answerRef,
      keywords:[unit.title,topics[unit.topic],unit.unit,'unit '+unit.unit,names[exam],year,paper&&'paper '+paper,ref].join(' ').toLowerCase()};
  })).sort((a,b) => b.year-a.year || a.exam.localeCompare(b.exam) ||
    a.paper.localeCompare(b.paper) || a.original.localeCompare(b.original, 'en', {numeric:true}));
  const knownFiles = new Map([data.teacher,...data.units.map(u=>u.file)].map(file=>[cleanName(file),file]));
  const pdfUrls = new Map();
  let exam = '', page = 0;

  for (const [key,title] of Object.entries(topics)) $('topic').add(new Option(title,key));
  for (const year of [...new Set(entries.map(x=>x.year))]) $('year').add(new Option(String(year),String(year)));
  for (const button of document.querySelectorAll('[data-exam]')) button.addEventListener('click', () => {
    exam = button.dataset.exam;
    for (const other of document.querySelectorAll('[data-exam]')) other.setAttribute('aria-pressed',String(other===button));
    resetPage();
  });
  for (const id of ['topic','year','paper']) $(id).addEventListener('change',resetPage);
  $('search').addEventListener('input',resetPage);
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
  function openPDF(file,number,label,answer){
    const url=pdfUrls.get(file);
    if(!url)return node('span',label+' · PDF p. '+number,'pdf-label');
    const link=node('a',label+' · PDF p. '+number,'open'+(answer?' answer':''));
    link.href=url+'#page='+number;
    link.target='_blank';
    link.rel='noopener';
    return link;
  }
  function card(entry){
    const {unit,ref,exam,year,paper,n,question,answer,answerNumber,answerRef}=entry;
    const li=node('li',null,'result'), description=node('div'), title=node('h3');
    title.append(node('span',names[exam],'tag'),document.createTextNode(ref));
    description.append(title,node('p',unit.title+' · Unit '+unit.unit+' · '+year+' · '+
      (paper==='unknown'?'paper not stated':'Paper '+paper)+' · Student Q'+n));
    if(answerRef)description.append(node('p','Annotated source is labelled '+answerRef+'; both editions show parts (b) and (c).','ref-note'));
    else if(ref==='CE/87/II/I')description.append(node('p','The source prints “I” as the question reference.','ref-note'));
    if(answerNumber!==n)description.append(node('p','Annotated edition numbers this item Q'+answerNumber+'.','ref-note'));
    const actions=node('div',null,'actions');
    actions.append(openPDF(unit.file,question,'Question',false),openPDF(data.teacher,answer,'Annotated answers',true));
    li.append(description,actions);
    return li;
  }
  function render(){
    const topic=$('topic').value,year=$('year').value,paper=$('paper').value;
    const query=$('search').value.trim().toLowerCase();
    const matches=entries.filter(e=>(!exam||e.exam===exam)&&(!topic||e.unit.topic===topic)&&
      (!year||String(e.year)===year)&&(!paper||e.paper===paper)&&(!query||e.keywords.includes(query)||
      e.ref.toLowerCase().includes(query.replace(/\s/g,''))));
    const totalPages=Math.max(1,Math.ceil(matches.length/perPage));
    page=Math.max(0,Math.min(page,totalPages-1));
    const first=page*perPage;
    $('resultCount').textContent=matches.length ? 'Showing '+(first+1)+'–'+Math.min(first+perPage,matches.length)+' of '+matches.length+' entries'
      : 'No matching entries. Try another topic, year or reference.';
    $('results').replaceChildren(...matches.slice(first,first+perPage).map(card));
    $('paging').hidden=totalPages===1;
    $('pageLabel').textContent='Page '+(page+1)+' of '+totalPages;
    $('prev').disabled=page===0;
    $('next').disabled=page===totalPages-1;
  }

  function cleanName(name){return name.split(/[\\/]/).pop().trim().normalize('NFC').toLowerCase()}
  const maxPDF=24*1024*1024, maxZip=80*1024*1024;
  function addPDF(name,bytes){
    if(!knownFiles.has(cleanName(name))||bytes.length>maxPDF||
        new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')return false;
    const standard=knownFiles.get(cleanName(name));
    if(pdfUrls.has(standard))URL.revokeObjectURL(pdfUrls.get(standard));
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
    render();
  });
  render();
})();
