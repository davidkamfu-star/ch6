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
  let data, playerMap, ready, context, reviewed;
  try {
    [data,playerMap,ready,context,reviewed] = await Promise.all(['catalog.json','player-map.json?v=wording1','ready.json?v=text2','question-context.json','choice-content.json?v=option-graph2'].map(async file=>{
      const response=await fetch(file);
      if(!response.ok)throw new Error('Practice data could not load');
      return response.json();
    }));
  } catch {
    $('resultCount').textContent = 'The questions could not load. Please reload the page.';
    $('directoryStatus').textContent = 'The questions could not load. Please reload the page.';
    $('files').disabled = true;
    return;
  }
  const hosted = await fetch('packs.json').then(r=>r.ok?r.json():null).catch(()=>null);
  const reading = await fetch('reading.json?v=statements1').then(r=>r.ok?r.json():{}).catch(()=>({}));
  const entries = data.units.flatMap(unit => unit.entries.map(([ref,n,question,answer,answerNumber,answerRef],i) => {
    const [exam,shortYear,paper,original] = ref.split('/');
    const year = Number(shortYear) + (Number(shortYear) >= 80 ? 1900 : 2000);
    const [rawParts,answerParts,format,archiveKey]=playerMap[unit.unit][i];
    const id=unit.unit+':'+i, cutoff=context.trim[id];
    const questionParts=cutoff?rawParts.flatMap(([p,a,b])=>p>cutoff[0]||p===cutoff[0]&&a>=cutoff[1]?[]:[[p,a,p===cutoff[0]?Math.min(b,cutoff[1]):b]]):rawParts;
    const shared=context.groups[id];
    const starter=ready[unit.unit+':'+ref];
    const review=reviewed[id]?.ref===ref?reviewed[id]:null;
    return {id,shared,review,reading:starter||reading[unit.unit+':'+i],order:i,starter,questionParts,answerParts,format,archiveKey,unit,ref,exam,year,paper:paper||'unknown',original:original||'',n,question,answer,answerNumber,answerRef,
      keywords:[unit.title,topics[unit.topic],unit.unit,'unit '+unit.unit,names[exam],year,paper&&'paper '+paper,ref].join(' ').toLowerCase()};
  })).sort((a,b) => b.year-a.year || a.exam.localeCompare(b.exam) ||
    a.paper.localeCompare(b.paper) || a.original.localeCompare(b.original, 'en', {numeric:true}));
  const knownFiles = new Map([data.teacher,...data.units.map(u=>u.file)].map(file=>[cleanName(file),file]));
  const pdfUrls = new Map();
  const importedBlobs = new Map();
  const topicQueues = new Map(Object.keys(topics).map(topic=>[topic,entries.filter(entry=>entry.unit.topic===topic)
    .sort((a,b)=>parseInt(a.unit.unit,10)-parseInt(b.unit.unit,10)||a.order-b.order)]));
  const starterQueue=[...topicQueues.values()].flat().filter(entry=>entry.starter);
  const topicCards=new Map();
  let exam = '', page = 0, shown = [], current = null, priorFocus = null, activeSequence = null;

  let responses = {};
  const saveKey='chemistry-legacy-responses-v1';
  try{responses=JSON.parse(localStorage.getItem(saveKey)||'{}')||{}}catch{}
  function response(entry){return responses[entry.id]||{}}
  function completed(entry){const record=response(entry);return Boolean(record.completed||record.checked)}
  function countCompleted(queue){return queue.filter(completed).length}
  function save(entry,record){
    responses[entry.id]=record;
    try{localStorage.setItem(saveKey,JSON.stringify(responses))}catch{}
  }
  function onlinePack(file,number){
    if(file===data.teacher){
      const part=hosted?.answers.find(x=>x.start<=number&&number<=x.end);
      return part?{url:new URL(part.path,location.href).href,page:number-part.start+1,
        first:hosted.answers[0].start,last:hosted.answers[hosted.answers.length-1].end}:null;
    }
    const part=hosted?.student[file];
    return part?{url:new URL(part.path,location.href).href,page:number,first:1,last:part.pages}:null;
  }
  function sourcePage(file,number){
    const local=pdfUrls.get(file);
    return local?{url:local,page:number,first:1,last:null}:onlinePack(file,number);
  }
  const available=entry=>Boolean(entry.starter||pdfUrls.has(entry.unit.file)||hosted?.student[entry.unit.file]);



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
    if(completed(entry))description.append(node('p','Attempted on this device','play-note'));
    const actions=node('div',null,'actions');
    if(available(entry)){
      const button=node('button',completed(entry)?'Review attempt →':'Practise →','open');
      button.type='button';
      button.addEventListener('click',()=>{activeSequence=null;priorFocus=button;start(entry)});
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
    const matches=entries.filter(e=>(!exam||e.exam===exam)&&(!topic||e.unit.topic===topic)&&
      (!year||String(e.year)===year)&&(!paper||e.paper===paper)&&(!query||e.keywords.includes(query)||
      e.ref.toLowerCase().includes(query.replace(/\s/g,''))));
    shown=matches;
    const totalPages=Math.max(1,Math.ceil(matches.length/perPage));
    page=Math.max(0,Math.min(page,totalPages-1));
    const first=page*perPage;
    $('resultCount').textContent=matches.length ? 'Showing '+(first+1)+'–'+Math.min(first+perPage,matches.length)+' of '+matches.length+' entries'
      : 'No matching questions. Try another topic, exam, year or reference.';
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
    if(!pdfDocuments.has(url)){
      const loading=pdfModule.then(pdf=>pdf.getDocument({
        url, isEvalSupported:false, useSystemFonts:true, disableFontFace:false
      }).promise);
      pdfDocuments.set(url,loading);
      loading.catch(()=>pdfDocuments.delete(url));
    }
    return pdfDocuments.get(url);
  }
  function renderPDF(host,file,parts,label){
    if(!sourcePage(file,parts[0][0])){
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
    const refresh=node('button','Retry preview');refresh.type='button';refresh.hidden=true;
    link.target='_blank';link.rel='noopener';
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label+' from the original PDF');
    controls.append(previous,next,toggle,zoomOut,zoomIn,refresh);
    scroll.append(canvas);pane.append(state,scroll,controls,link);host.append(pane);
    let full=false,index=0,currentPage=parts[0][0],drawId=0,zoom=1;
    previous.disabled=next.disabled=toggle.disabled=zoomOut.disabled=zoomIn.disabled=true;
    async function draw(){
      const id=++drawId;
      const [number,start,end]=full?[currentPage,0,1]:parts[index];
      currentPage=number;
      const src=sourcePage(file,number);
      if(!src)return;
      refresh.hidden=true;link.href=src.url+'#page='+src.page;
      canvas.hidden=true;
      state.textContent=label+' · PDF p. '+number+(!full&&parts.length>1?' · part '+(index+1)+' of '+parts.length:'');
      previous.disabled=next.disabled=true;
      toggle.textContent=full?'Show question excerpt':'Show full page';
      zoomIn.disabled=zoom>=3;zoomOut.disabled=zoom<=1;
      if(zoom>1)state.textContent+=' · '+Math.round(zoom*100)+'% zoom';
      try{
        const doc=await pdfDocument(src.url);
        if(id!==drawId||!pane.isConnected)return;
        previous.disabled=full?number<=src.first:index===0;
        next.disabled=full?number>=(src.last??doc.numPages):index>=parts.length-1;
        toggle.disabled=false;
        const page=await doc.getPage(src.page);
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
        if(id===drawId){
          state.textContent=label+' · PDF p. '+number+' · preview unavailable. Retry or open the PDF tab below.';
          refresh.hidden=false;
        }
      }
    }
    previous.onclick=()=>{if(full)currentPage--;else index--;draw()};
    next.onclick=()=>{if(full)currentPage++;else index++;draw()};
    toggle.onclick=()=>{full=!full;draw()};
    zoomIn.onclick=()=>{zoom=Math.min(3,zoom+.5);draw()};
    zoomOut.onclick=()=>{zoom=Math.max(1,zoom-.5);draw()};
    refresh.onclick=draw;
    draw();
  }
  const transcriptPacks=new Map();
  let transcriptIndex;
  async function loadTranscript(entry){
    const online=hosted?.student[entry.unit.file]?.path;
    const stem=online?.split('/').pop().replace('-questions.pdf','') ||
      entry.unit.file.match(/^U[0-9+\-]+/)[0].toLowerCase().replaceAll('+','-');
    if(!transcriptIndex)transcriptIndex=fetch('transcripts/manifest.json').then(r=>{
      if(!r.ok)throw Error('Question index unavailable');return r.json();
    }).catch(e=>{transcriptIndex=null;throw e});
    const index=await transcriptIndex;
    const start=index[stem]?.filter(n=>n<=entry.order).pop();
    if(start===undefined)throw Error('Question text unavailable');
    const key=stem+'-'+start;
    if(!transcriptPacks.has(key)){
      const pending=fetch('transcripts/'+key+'.json').then(r=>{
        if(!r.ok)throw Error('Transcript unavailable');return r.json();
      });
      transcriptPacks.set(key,pending);
      pending.catch(()=>transcriptPacks.delete(key));
    }
    return transcriptPacks.get(key);
  }
  function showTranscript(host,entry,shared=false){
    const box=node('div','Loading question text…','transcript');host.append(box);
    loadTranscript(entry).then(pack=>{
      if(!box.isConnected||current!==entry)return;
      const blocks=shared?[pack.shared[entry.shared[3]+'-'+entry.shared[4]]]:pack.items[entry.order];
      if(!blocks?.length||blocks.some(b=>!b))throw Error('Missing text');
      // The build script escapes the source text and emits only local question markup.
      box.innerHTML=blocks.map(b=>'<section class="transcript-part">'+b+'</section>').join('');
      if(!shared && entry.review?.edits){
        for(const [before,after] of entry.review.edits){
          const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
          while(walker.nextNode()){
            const t=walker.currentNode;
            if(t.data.includes(before)){t.data=t.data.replace(before,after);break}
          }
        }
      }
      // Move a simple A–D list into the actual radio labels; diagram or table choices stay aligned.
      if(!shared && entry.format==='mc' && !entry.review?.options){
        const last=box.lastElementChild;
        const ps=Array.from(last.children).slice(-4);
        if(ps.length===4&&ps.every((p,i)=>p.tagName==='P'&&p.textContent.trim().startsWith('ABCD'[i]+'.'))){
          ps.forEach((p,i)=>{
            const body=$('choiceGrid').querySelectorAll('.choice-body')[i];
            if(!body)return;
            // Remove only the printed letter and dot, even when split over styled spans.
            let prefix=p.textContent.match(/^\s*[A-D]\.\s*/)[0].length;
            const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
            while(prefix && walker.nextNode()){
              const t=walker.currentNode,remove=Math.min(prefix,t.length);
              t.deleteData(0,remove);prefix-=remove;
            }
            body.replaceChildren(...p.childNodes);p.remove();
          });
        }
      }
      sizeFigures(box,entry);
    }).catch(()=>{
      if(!box.isConnected||current!==entry)return;
      box.textContent='The typed text could not load. Showing the original source.';
      renderAllParts(box,entry.unit.file,shared?[entry.shared.slice(0,3)]:entry.questionParts,'Source');
    });
  }
  function sizeFigures(box,entry){
    for(const svg of box.querySelectorAll('svg')){
        svg.setAttribute('aria-label','Source figure or aligned data for '+entry.ref);
        if(svg.viewBox.baseVal.width>200){
          const wrap=svg.parentElement;
          const zoom=node('button','Enlarge figure or table','figure-size');zoom.type='button';
          zoom.setAttribute('aria-expanded','false');
          zoom.onclick=()=>{
            const large=wrap.classList.toggle('magnified');
            zoom.setAttribute('aria-expanded',String(large));
            zoom.textContent=large?'Fit to screen':'Enlarge figure or table';
          };
          wrap.after(zoom);
        }
      }
  }
  function renderAllParts(host,file,parts,label){
    if(!parts.length)return;
    parts.forEach((part,i)=>renderPDF(host,file,[part],parts.length>1?label+' · part '+(i+1)+' of '+parts.length:label));
  }
  function makeTopicCards(){
    const frag=document.createDocumentFragment();
    for(const [topic,queue] of topicQueues){
      const card=node('article',null,'topic-card'), title=node('h3',topics[topic]), count=node('p',null,'muted');
      const meter=node('progress');
      meter.max=queue.length;meter.setAttribute('aria-label',topics[topic]+' questions checked');
      const chip=node('span',topic==='IND'||topic==='AN'?'ELECTIVE':'TOPIC '+topic,'tag');
      const button=node('button','Start topic →','open');
      button.type='button';
      button.addEventListener('click',()=>launchSequence(queue,topics[topic],button));
      card.append(chip,title,count,meter,button);frag.append(card);
      topicCards.set(topic,{card,count,meter,button});
    }
    $('topicGrid').append(frag);
    $('starterPractice').hidden=false;
    $('starterPractice').onclick=()=>launchSequence(starterQueue,'Starter questions',$('starterPractice'));
    updateTopicCards();
  }
  function updateTopicCards(){
    for(const [topic,{card,count,meter,button}] of topicCards){
      const queue=topicQueues.get(topic), done=countCompleted(queue);
      count.textContent=done+' / '+queue.length+' checked';
      meter.value=done;
      card.dataset.complete=String(done===queue.length);
      button.textContent=done===queue.length?'Review topic →':done?'Continue topic →':'Start topic →';
      button.setAttribute('aria-label',button.textContent.replace(' →','')+': '+topics[topic]);
    }
    const done=countCompleted(entries), n=entries.filter(available).length;
    $('directoryStatus').textContent=done+' of '+entries.length+' checked across all topics. '+
      (n===entries.length?'All questions ready to practise.':n+' questions ready. Load source files to open the rest.');
  }
  function launchSequence(queue,name,focus,requested){
    activeSequence={queue,name};
    priorFocus=focus;
    const jump=$('questionJump');
    jump.replaceChildren(...queue.map((entry,i)=>new Option('Question '+(i+1),String(i))));
    const grid=$('questionGrid');
    grid.replaceChildren(...queue.map((entry,i)=>{
      const li=node('li'), button=node('button',String(i+1),'question-tile');
      button.type='button';button.onclick=()=>start(entry);
      li.append(button);return li;
    }));
    $('questionChecklist').open=true;
    $('backToList').textContent='Back to topics';
    start(requested||queue.find(entry=>!completed(entry))||queue[0]);
  }
  function currentQueue(){return activeSequence?.queue||shown}
  function nextPending(){
    if(!activeSequence||!current)return null;
    const queue=activeSequence.queue, pos=queue.indexOf(current);
    return [...queue.slice(pos+1),...queue.slice(0,pos)].find(entry=>!completed(entry))||null;
  }
  function updateQuestionNav(){
    const queue=currentQueue(), pos=queue.indexOf(current);
    $('previousQuestion').disabled=pos<=0;
    $('nextQuestion').disabled=pos<0||pos>=queue.length-1;
    $('sequenceStatus').hidden=!activeSequence||pos<0;
    if(!activeSequence||pos<0)return;
    const done=countCompleted(queue);
    $('questionPosition').textContent='Question '+(pos+1)+' of '+queue.length;
    $('sequenceCount').textContent=done+' / '+queue.length+' checked';
    $('sequenceProgress').max=queue.length;$('sequenceProgress').value=done;
    $('topicComplete').hidden=done!==queue.length;
    $('checklistTitle').textContent='All '+queue.length+' questions · '+done+' checked';
    $('nextUnchecked').disabled=!nextPending();
    for(let i=0;i<queue.length;i++){
      const opt=$('questionJump').options[i];
      const state=completed(queue[i])?' · checked':!available(queue[i])?' · needs files':'';
      opt.textContent='Q'+(i+1)+state;
      const tile=$('questionGrid').children[i].firstElementChild;
      const checked=completed(queue[i]);
      tile.dataset.checked=String(checked);
      tile.setAttribute('aria-label','Question '+(i+1)+' · '+queue[i].ref+' · '+(checked?'checked':'to do'));
      tile.textContent=(checked?'✓ ':'')+(i+1);
      if(i===pos)tile.setAttribute('aria-current','step');else tile.removeAttribute('aria-current');
    }
    $('questionJump').value=String(pos);
  }
  function openArchiveSetup(){
    const box=$('archiveSetup');
    if($('player').open)$('player').close();
    box.open=true;
    $('returnToQuestion').hidden=!current;
    box.querySelector('summary').focus({preventScroll:true});
    box.scrollIntoView({block:'start'});
  }
  $('returnToQuestion').onclick=()=>{
    if(!current)return;
    start(current);
  };
  $('questionJump').addEventListener('change',event=>{
    const entry=activeSequence?.queue[Number(event.target.value)];
    if(entry)start(entry);
  });
  $('nextUnchecked').onclick=()=>{const entry=nextPending();if(entry)start(entry)};
  function showFeedback(record){
    const entry=current, checked=Boolean(record.checked);
    const status=$('answerStatus'), output=$('answerView');
    status.textContent='';delete status.dataset.result;output.replaceChildren();
    $('retry').hidden=!checked;
    $('check').disabled=checked;
    for(const input of $('choiceGrid').querySelectorAll('input'))input.disabled=checked;
    $('written').readOnly=checked;
    if(!checked)return;
    status.textContent='Answer saved. Loading explanation…';
    const panel=node('section',null,'worked-solution');
    panel.append(node('h3','Worked explanation'));
    const source=node('details',null,'original');
    source.append(node('summary','Compare with the original annotated answer'));
    source.addEventListener('toggle',()=>{
      if(source.open&&!source.querySelector('.pdf-pane'))renderAllParts(source,data.teacher,entry.answerParts,'Annotated answer');
    });
    output.append(panel);
    function stillHere(){return current===entry&&panel.isConnected}
    explanationFor(entry).then(row=>{
      if(!stillHere())return;
      if(!row.standalone)output.append(source);
      const key=row.key||entry.starter?.key||entry.archiveKey;
      if(entry.format==='mc' && !record.choice && record.written?.trim()){
        status.textContent='Your earlier written response is saved. Choose Retry to answer this as multiple choice.';
        panel.append(node('p','Your earlier response: '+record.written));
      }else if(key && entry.format==='mc'){
        const correct=record.choice===key;
        status.textContent=(correct?'Correct.':'Not quite.')+' The answer is '+key+'.';
        status.dataset.result=correct?'correct':'retry';
      }else status.textContent='Answer saved. Compare your reasoning with the worked solution.';
      if(row.lesson){
        const steps=node('dl',null,'lesson-steps');
        for(const [label,detail] of row.lesson){
          steps.append(node('dt',label),node('dd',detail));
        }
        panel.append(steps);
      }else if(row.why)panel.append(node('p',row.why,'reason'));
      if(row.guide)panel.append(node('p',row.guide,'method'));
      if(row.optionsReview){
        const choices=node('ul',null,'option-review');
        for(const detail of row.optionsReview)choices.append(node('li',detail));
        panel.append(node('h4','Checking the other options'),choices);
      }
      if(row.sourceNote)panel.append(node('p',row.sourceNote,'worked-key'));
      if(row.markingReview){
        const marks=node('ul',null,'option-review');
        for(const point of row.markingReview)marks.append(node('li',point));
        panel.append(node('h4','Marking checkpoints'),marks);
      }
      if(entry.format==='written'){
        panel.append(node('p','Archive reference: '+entry.ref+' · annotated page '+entry.answer+
          ', question '+entry.answerNumber+'.','worked-key'));
      }
      if(row.work){
        const work=node('div',null,'transcript worked-steps');
        if(entry.format==='written')panel.append(node('p','Read each printed part with the model answer in dark blue. Mark values, where shown, come from the annotated archive.','worked-key'));
        // Generated by build_legacy_explanations.py from escaped exam text and local illustrations.
        work.innerHTML=row.work.map(w=>'<section class="transcript-part">'+w+'</section>').join('');
        panel.append(work);sizeFigures(work,entry);
      }
    }).catch(()=>{
      if(!stillHere())return;
      status.textContent='Answer saved. The explanation could not load.';
      const retry=node('button','Reload explanation');
      retry.type='button';retry.onclick=()=>showFeedback(record);
      panel.append(retry);
    });
  }
  const solutionFiles=new Map();
  function solutionFile(name){
    if(!solutionFiles.has(name)){
      const request=fetch('explanations/'+name).then(r=>{
        if(!r.ok)throw Error('Explanation unavailable');return r.json();
      });
      solutionFiles.set(name,request);
      request.catch(()=>solutionFiles.delete(name));
    }
    return solutionFiles.get(name);
  }
  async function explanationFor(entry){
    const index=await solutionFile('index.json?v=item-notes1');
    const chunk=index[entry.unit.unit]?.filter(([first])=>first<=entry.order).pop();
    if(!chunk)throw Error('Missing explanation');
    const row=(await solutionFile(chunk[1]))[entry.order];
    if(!row||row.ref!==entry.ref)throw Error('Mismatched explanation');
    return row;
  }
  function start(entry,navigate=true){
    current=entry;
    if(navigate)try{localStorage.setItem('cf-last-study',JSON.stringify({bank:'archive',topic:entry.unit.topic,id:entry.id}));}catch{}
    const record=response(entry);
    const player=$('player'), source=$('questionView'), choices=$('choiceGrid');
    if(!player.open)player.showModal();
    if(navigate){$('sequenceStatus').open=false;$('readerBody').scrollTop=0;}
    $('readerPosition').textContent='Question '+(currentQueue().indexOf(entry)+1)+' of '+currentQueue().length;
    $('playerTitle').textContent=activeSequence?.name||entry.unit.title;
    $('backToList').textContent=activeSequence?'Back to topics':'Back to questions';
    $('playerSource').textContent=names[entry.exam]+' · '+entry.ref+' · '+entry.unit.title+' · Student Q'+entry.n;
    source.replaceChildren();choices.replaceChildren();
    $('responseForm').hidden=!available(entry);
    if(!available(entry)){
      const notice=node('div',null,'archive-needed'), load=node('button','Load source files','open');
      load.type='button';load.onclick=openArchiveSetup;
      notice.append(node('p','Load the original archive to show this question and its diagrams.'),load);
      source.append(notice);$('answerStatus').textContent='';$('answerView').replaceChildren();
      updateQuestionNav();
      if(navigate)$('playerTitle').focus({preventScroll:true});
      return;
    }
    if(entry.shared){
      const [page,top,bottom,first,last]=entry.shared;
      const setup=node('section',null,'shared-context');
      setup.append(node('h3','Shared information for source questions '+first+'–'+last));
      source.append(setup);
      showTranscript(setup,entry,true);
    }
    if(entry.reading){
      const text=entry.reading;
      source.append(node('p',text.stem,'typed-stem'));
      if(text.statementPair){
        const pair=node('dl',null,'statement-pair');
        text.statementPair.forEach((statement,index)=>{
          const column=node('div');
          column.append(node('dt',index===0?'1st statement':'2nd statement'),node('dd',statement));
          pair.append(column);
        });
        source.append(pair);
      }
      if(text.figure){
        const fig=node('img',null,'source-figure');fig.src='figures/'+text.figure+'.png';fig.alt=text.alt;
        source.append(fig);
      }
      if(text.after)source.append(node('p',text.after,'typed-stem'));
      if(text.sourceNote)source.append(node('p',text.sourceNote,'source-note'));
    }else showTranscript(source,entry);
    if(entry.review?.note)source.append(node('p',entry.review.note,'source-note'));
    if(entry.review?.edits?.length){
      const note=node('details',null,'original');
      note.append(node('summary','Wording corrections'));
      for(const [before,after] of entry.review.edits)note.append(node('p','“'+before+'” → “'+after+'”'));
      source.append(note);
    }
    {
      const original=node('details',null,'original'), summary=node('summary','View original question');
      original.append(summary);source.append(original);
      original.addEventListener('toggle',()=>{if(original.open&&!original.querySelector('.pdf-pane'))renderAllParts(original,entry.unit.file,entry.questionParts,'Question')});
    }
    const mc=entry.starter?Boolean(entry.starter.options):entry.format==='mc';
    $('answerChoices').hidden=!mc;
    $('writtenResponse').hidden=mc;
    $('written').value=record.written||'';
    if(mc){
      'ABCD'.split('').forEach((letter,i)=>{
        const label=node('label',null,'choice-label'),radio=node('input'),content=node('span',entry.review?.options?.[i]||entry.reading?.options?.[i]||'','choice-body');
        if(entry.review?.art){
          const [file,w,h]=entry.review.art;
          const frame=node('span',null,'choice-figure'),img=node('img');
          frame.style.aspectRatio=w+'/'+h;
          frame.style.maxWidth=Math.min(w,320)+'px';
          img.src='figures/options/'+file;img.alt='';img.style.top=(-100*i)+'%';
          frame.append(img);content.append(frame);
        }
        radio.type='radio';radio.name='answer';radio.value=letter;radio.checked=record.choice===letter;
        label.append(radio,node('b',letter+'.','choice-letter'),content);choices.append(label);
      });
    }
    $('check').textContent=mc?'Check answer':'Compare with worked answer';
    showFeedback(record);updateQuestionNav();
    if(navigate)$('playerTitle').focus({preventScroll:true});
  }
  $('choiceGrid').addEventListener('change',event=>{
    if(current&&event.target.name==='answer')save(current,{...response(current),choice:event.target.value,checked:false});
  });
  $('written').addEventListener('input',()=>{if(current)save(current,{...response(current),written:$('written').value,checked:false})});
  $('responseForm').addEventListener('submit',event=>{
    event.preventDefault();
    if(!current||!available(current))return;
    const record=response(current);
    const blank=$('answerChoices').hidden?!record.written?.trim():!record.choice;
    if(blank){$('answerStatus').textContent=$('answerChoices').hidden?'Write your answer first.':'Choose an answer first.';return}
    const checked={...record,checked:true,completed:true};
    save(current,checked);showFeedback(checked);updateTopicCards();updateQuestionNav();
  });
  $('retry').onclick=()=>{
    if(!current)return;
    save(current,{completed:completed(current)});
    start(current,false);
    const focus=$('answerChoices').hidden?$('written'):$('choiceGrid').querySelector('input');
    focus?.focus({preventScroll:true});
  };
  $('backToList').onclick=()=>{
    if($('player').open)$('player').close();current=null;
    $('returnToQuestion').hidden=true;
    if(activeSequence){
      activeSequence=null;
      const focus=priorFocus?.isConnected?priorFocus:$('topicDirectoryTitle');
      focus.focus({preventScroll:true});focus.scrollIntoView({block:'center'});
      return;
    }
    const entry=priorFocus?.closest('li');
    const index=Array.from($('results').children).indexOf(entry);
    render();
    const focus=$('results').children[index]?.querySelector('button')||$('browseTitle');
    focus.focus({preventScroll:true});focus.scrollIntoView({block:'center'});
  };
  $('player').addEventListener('cancel',e=>{e.preventDefault();$('backToList').click()});
  $('previousQuestion').onclick=()=>{const entry=currentQueue()[currentQueue().indexOf(current)-1];if(entry)start(entry)};
  $('nextQuestion').onclick=()=>{const entry=currentQueue()[currentQueue().indexOf(current)+1];if(entry)start(entry)};

  function cleanName(name){return name.split(/[\\/]/).pop().trim().normalize('NFC').toLowerCase()}
  const maxPDF=24*1024*1024, maxZip=80*1024*1024;
  function discardPDF(name){
    const old=pdfUrls.get(name);
    if(!old)return;
    URL.revokeObjectURL(old);
    pdfDocuments.get(old)?.then(doc=>doc.destroy()).catch(()=>{});
    pdfDocuments.delete(old);
    pdfUrls.delete(name);
  }
  function registerPDF(name,blob){
    if(!knownFiles.has(cleanName(name))||!(blob instanceof Blob)||blob.size>maxPDF||blob.type!=='application/pdf')return false;
    const standard=knownFiles.get(cleanName(name));
    discardPDF(standard);
    pdfUrls.set(standard,URL.createObjectURL(blob));
    return true;
  }
  function addPDF(name,bytes){
    if(!knownFiles.has(cleanName(name))||bytes.length>maxPDF||
        new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')return false;
    const blob=new Blob([bytes],{type:'application/pdf'});
    if(!registerPDF(name,blob))return false;
    importedBlobs.set(knownFiles.get(cleanName(name)),blob);
    return true;
  }

  const archiveDB='chemfighter-legacy-archive-v1', storeName='source-pdfs';
  let savedFiles=false;
  function openStore(){
    return new Promise((resolve,reject)=>{
      const request=indexedDB.open(archiveDB,1);
      request.onupgradeneeded=()=>request.result.createObjectStore(storeName,{keyPath:'name'});
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(new Error('Archive storage is temporarily unavailable.'));
    });
  }
  async function archiveStore(mode,action){
    const db=await openStore();
    try{
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction(storeName,mode);
        const result=action(tx.objectStore(storeName));
        tx.oncomplete=()=>resolve(result?.result);
        tx.onabort=tx.onerror=()=>reject(tx.error||new Error('Archive storage failed.'));
      });
    }finally{db.close()}
  }
  function refreshAfterFiles(){
    render();updateTopicCards();
    if(current)start(current,false);
    $('clearArchive').hidden=!savedFiles&&!pdfUrls.size;
    $('returnToQuestion').hidden=!current;
  }
  async function restoreArchive(){
    $('files').disabled=true;
    try{
      const files=await archiveStore('readonly',store=>store.getAll());
      files.forEach(({name,blob})=>registerPDF(name,blob));
      savedFiles=pdfUrls.size>0;
      $('sourceStatus').textContent=savedFiles?pdfUrls.size+' of '+knownFiles.size+' source PDFs restored from this device.':
        'No local copies saved.';
    }catch{
      $('sourceStatus').textContent='Local copies could not be restored. The online question bank is still available.';
    }finally{
      $('files').disabled=false;refreshAfterFiles();
    }
  }
  $('clearArchive').onclick=async()=>{
    $('clearArchive').disabled=true;$('files').disabled=true;
    try{
      if(savedFiles)await archiveStore('readwrite',store=>store.clear());
      savedFiles=false;
      for(const name of pdfUrls.keys())discardPDF(name);
      $('sourceStatus').textContent='Source files removed. Your checked answers are still saved.';
    }catch{
      $('sourceStatus').textContent='Saved source files could not be removed. Try again.';
    }finally{
      $('clearArchive').disabled=false;$('files').disabled=false;refreshAfterFiles();
    }
  };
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
    importedBlobs.clear();
    try{
      for(const file of files){
        if(/\.zip$/i.test(file.name))added+=await loadZip(file);
        else if(knownFiles.has(cleanName(file.name))&&file.size<=maxPDF&&addPDF(file.name,new Uint8Array(await file.arrayBuffer())))added++;
      }
    }catch(e){error=e instanceof RangeError?'The ZIP could not be read. Try selecting the extracted PDFs.':e.message}
    let cacheMessage='';
    if(importedBlobs.size&&$('rememberArchive').checked){
      try{
        await archiveStore('readwrite',store=>{
          for(const [name,blob] of importedBlobs)store.put({name,blob});
        });
        savedFiles=true;
        cacheMessage=' Saved on this device.';
      }catch{cacheMessage=' Loaded for this session only; device storage is unavailable.'}
    }
    importedBlobs.clear();
    const status=pdfUrls.size+' of '+knownFiles.size+' source PDFs loaded.'+cacheMessage;
    $('sourceStatus').textContent=error ? error+' '+status : added ? status : 'No matching PDFs found. Use the original ZIP or its extracted PDFs. '+status;
    input.value='';
    input.disabled=false;
    page=0;refreshAfterFiles();
  });
  makeTopicCards();render();restoreArchive();
  const linked=new URLSearchParams(location.search).get('question');
  const entry=linked&&entries.find(e=>e.id===linked||e.ref===linked);
  if(entry){
    const topic=entry.unit.topic;
    launchSequence(topicQueues.get(topic),topics[topic],topicCards.get(topic).button,entry);
  }
})();
