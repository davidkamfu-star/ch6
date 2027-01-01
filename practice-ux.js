(function(){
  'use strict';
  var topics=[
    ['planet-earth.html','planet-earth-progress-v1',14],
    ['microscopic-world-i.html','microscopic-world-i-progress-v1',35],
    ['metals.html','metals-progress-v1',58],
    ['acids-and-bases.html','acids-bases-progress-v1',69],
    ['fossil-fuels-carbon.html','fossil-fuels-carbon-progress-v1',45],
    ['microscopic-world-ii.html','microscopic-world-ii-progress-v1',23],
    ['redox-reactions-cells-electrolysis.html','redox-cells-electrolysis-progress-v1',63],
    ['chemical-reactions-energy.html','chemical-reactions-energy-progress-v1',33],
    ['rate-of-reaction.html','rate-of-reaction-progress-v1',34],
    ['chemical-equilibrium.html','chemical-equilibrium-progress-v1',37],
    ['chemistry-of-carbon-compounds.html','chemistry-carbon-compounds-progress-v2',90],
    ['patterns-in-the-chemical-world.html','patterns-chemical-world-progress-v1',27]
  ];
  function data(key){try{var value=JSON.parse(localStorage.getItem(key)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{}}catch(e){return {}}}
  function checked(state){return Object.values(state).filter(function(v){return v&&v.checked===true}).length}
  function last(number){try{var n=Number(localStorage.getItem('chemistry-last-question-'+number));return Number.isInteger(n)&&n>=0?n:0}catch(e){return 0}}
  function make(tag,cls,text){var node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node}
  function home(){
    const cards=Array.from(document.querySelectorAll('.chapter-card'));
    const main=document.getElementById('startAction'), detail=document.getElementById('startDetail');
    if(!main)return;
    const key0=topics[0][1], choices=Array.from(document.querySelectorAll('#previewChoices button'));
    const memo=new Map();
    function read(k){return memo.get(k)||data(k)}
    function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));memo.delete(k)}catch{memo.set(k,v)}}
    let archiveIndex, generation=0;
    function nextAt(ids,from,done){
      const start=Math.max(0,ids.indexOf(from));
      for(let j=0;j<ids.length;j++){const at=(start+j)%ids.length;if(!done(ids[at]))return at}
      return -1;
    }
    async function sync(){
      const rev=++generation, recent=read('cf-last-study'), candidates=[];
      cards.forEach((card,i)=>{
        const [path,key,total]=topics[i],state=read(key),ids=Array.from({length:total},(_,j)=>j);
        const known=ids.some(j=>state[j]!=null),done=j=>state[j]?.checked===true;
        const count=ids.filter(done).length,preferred=recent.bank==='dse'&&recent.topic===i+1;
        const index=nextAt(ids,preferred?recent.id:last(i+1),done);
        const link=card.querySelector('.chapter-actions a:last-child'),copy=card.querySelector('.chapter-copy');
        const url=path+'?q='+((index<0?0:index)+1);
        link.href=url;
        let progress=copy.querySelector('.mastery-status');
        if(!progress){progress=make('span','mastery-status');copy.append(progress)}
        progress.textContent=count+' / '+total+' checked';
        if(preferred||known||last(i+1)>0)candidates.push({name:copy.querySelector('b').textContent,count,total,index,url,preferred});
        if(i===0)document.getElementById('continuePreview').href=url;
      });
      const records=read('chemistry-legacy-responses-v1');
      if(recent.bank==='archive'||Object.keys(records).length){
        try{
          if(!archiveIndex)archiveIndex=fetch('assets/archive-resume.json').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(e=>{archiveIndex=null;throw e});
          const archive=await archiveIndex;
          if(rev!==generation)return;
          for(const [topic,group] of Object.entries(archive)){
            const ids=group.units.flatMap(([unit,n])=>Array.from({length:n},(_,i)=>unit+':'+i));
            const preferred=recent.bank==='archive'&&recent.topic===topic;
            if(!preferred&&!ids.some(id=>records[id]))continue;
            const done=id=>!!(records[id]?.checked||records[id]?.completed),count=ids.filter(done).length;
            const index=nextAt(ids,preferred?recent.id:null,done);
            candidates.push({name:'Archive · '+group.title,count,total:ids.length,index,preferred,url:'legacy-practice/?question='+encodeURIComponent(ids[Math.max(0,index)])});
          }
        }catch{/* HKDSE and the live challenge remain usable offline. */}
      }
      candidates.sort((a,b)=>Number(b.index>=0)-Number(a.index>=0)||Number(b.preferred)-Number(a.preferred)||b.count-a.count);
      const best=candidates[0];main.href=best?best.url:'#dailyQuestion';
      main.firstChild.nodeValue=(best?(best.index<0?'Review practice':'Continue practice'):'Try one question')+' ';
      detail.textContent=best?best.name+' · '+best.count+' of '+best.total+' checked. '+(best.index<0?'Topic complete.':'Next: question '+(best.index+1)+'.'):'Try a past-paper question, check your reasoning, then decide what to practise next.';
    }
    function feedback(){
      const record=read(key0)[0],answered=record?.checked===true&&Number.isInteger(record.selected)&&record.selected>=0&&record.selected<4;
      const output=document.getElementById('previewResult');
      choices.forEach((b,i)=>{
        b.setAttribute('aria-disabled',String(answered));
        delete b.dataset.result;
        if(answered&&(i===2||record.selected===i))b.dataset.result=i===2?'correct':'wrong';
      });
      output.replaceChildren();
      if(answered){
        output.append(make('strong','',record.selected===2?'Correct · C':'Your choice: '+'ABCD'[record.selected]+' · Correct answer: C'),
          document.createTextNode((['Oil and water are both liquids. ','Ethanol mixes with water. ','','Dissolved sodium chloride passes through filter paper. '][record.selected])+'Silver chloride is insoluble. It stays on the filter paper as the residue; water passes through as the filtrate.'));
      }
      document.getElementById('continuePreview').hidden=!answered;
    }
    choices.forEach((button,i)=>button.addEventListener('click',()=>{
      const state=read(key0);if(state[0]?.checked)return;
      state[0]={index:0,selected:i,checked:true};put(key0,state);
      put('cf-last-study',{bank:'dse',topic:1,id:0});put('chemistry-last-question-1',0);
      const tools=window.ChemistryTools;
      if(tools)try{
        const target=new URL(topics[0][0],location.href),id=target.pathname+'#1',correct=i===2;
        if(!correct){
          const list=tools.mistakes(),prev=list.find(x=>x.id===id),now=new Date().toISOString();
          const rec={...prev,id,topic:'Planet Earth',number:1,question:document.getElementById('challengeTitle').textContent,
            source:'DSE/23/1A/1',reason:'Wrong answer',selected:{letter:'ABCD'[i],text:button.textContent.slice(1).trim()},
            href:target.pathname+'?q=1',mastered:false,attempts:(prev?.attempts||0)+1,savedAt:prev?.savedAt||now,lastTried:now};
          tools.writeMistakes([rec,...list.filter(x=>x.id!==id)]);
        }
        tools.logSession({type:'question',topic:'Planet Earth',label:'Filtration · homepage practice',score:correct?1:0,total:1,relatedId:id});
      }catch{/* The inline feedback also works without persistent storage. */}
      feedback();sync();
    }));
    function refresh(){feedback();sync()}
    window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh);refresh();
  }
  function questionPage(pair,number){
    const $=id=>document.getElementById(id), tools=window.ChemistryTools;
    const map=$('questionNav'), choices=$('options'), panel=$('markingPanel');
    const topic=document.querySelector('h1').textContent, path=pair[0];
    const style=document.createElement('link');
    style.rel='stylesheet';style.href='assets/study.css';document.head.append(style);
    const ic=name=>'<svg class="cf-icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
    const notes='revision-notes.html?topic='+number;
    const root=make('div','cf-desk');
    root.innerHTML=`
    <svg aria-hidden="true" width="0" height="0" style="position:absolute"><symbol id="i-book-open" viewBox="0 0 24 24">
  <path d="M12 5v16" />
  <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
</symbol><symbol id="i-clipboard-check" viewBox="0 0 24 24">
  <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
  <path d="m9 14 2 2 4-4" />
</symbol><symbol id="i-gamepad-2" viewBox="0 0 24 24">
  <line x1="6" x2="10" y1="11" y2="11" />
  <line x1="8" x2="8" y1="9" y2="13" />
  <line x1="15" x2="15.01" y1="12" y2="12" />
  <line x1="18" x2="18.01" y1="10" y2="10" />
  <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5" />
</symbol><symbol id="i-flask-conical" viewBox="0 0 24 24">
  <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
  <path d="M6.453 15h11.094" />
  <path d="M8.5 2h7" />
</symbol><symbol id="i-chart-no-axes-column" viewBox="0 0 24 24">
  <path d="M5 21v-6" />
  <path d="M12 21V3" />
  <path d="M19 21V9" />
</symbol><symbol id="i-x" viewBox="0 0 24 24">
  <path d="M18 6 6 18" />
  <path d="m6 6 12 12" />
</symbol><symbol id="i-chevron-right" viewBox="0 0 24 24">
  <path d="m9 18 6-6-6-6" />
</symbol><symbol id="i-target" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" />
  <circle cx="12" cy="12" r="6" />
  <circle cx="12" cy="12" r="2" />
</symbol><symbol id="i-notebook-pen" viewBox="0 0 24 24">
  <path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4" />
  <path d="M2 6h4" />
  <path d="M2 10h4" />
  <path d="M2 14h4" />
  <path d="M2 18h4" />
  <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z" />
</symbol><symbol id="i-rotate-3d" viewBox="0 0 24 24">
  <path d="m15.194 13.707 3.814 1.86-1.86 3.814" />
  <path d="M16.472 7.528A5 10 0 1 0 13 21.798" />
  <path d="M21.798 11A10 5 0 1 0 19 15.57" />
</symbol><symbol id="i-layers" viewBox="0 0 24 24">
  <path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />
  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
</symbol><symbol id="i-check" viewBox="0 0 24 24">
  <path d="M20 6 9 17l-5-5" />
</symbol><symbol id="i-flag" viewBox="0 0 24 24">
  <path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />
</symbol></svg>
    <div class="cf-bar"><div class="cf-row study-reader-rail">
      <a class="logo" href="index.html" aria-label="ChemFighter home"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 6H31M19 6V19L7 37Q5 42 12 42H36Q43 42 41 37L29 19V6" fill="#fff" stroke="#184bcb" stroke-width="4" stroke-linecap="round"/><path d="M16 28Q24 22 32 28L39 39H9Z" fill="#2359ef"/><g fill="#ffc12e"><circle cx="23" cy="23" r="3"/><circle cx="27" cy="32" r="3"/><path d="M39 1L41.6 8L48 10L41 12L39 19L36.5 12L30 10L36 8Z"/></g></svg>Chem<span>Fighter</span></a>
      <nav aria-label="Study shortcuts">
        <a href="practice.html?view=bank&amp;topic=${number}">Question bank</a>
        <a class="cf-notes" href="${notes}">${ic('book-open')}Notes</a>
        <a href="mistakes.html#revisionCoach">${ic('chart-no-axes-column')}<span>Mistake </span>Coach</a>
        <a class="cf-play" href="${number===4?'jungle.html':'hunter.html?topic='+number}">${ic('gamepad-2')}${number===4?'Acid Jungle':'Topic Hunt'}</a>
      </nav>
    </div></div>
    <div class="cf-title cf-row"><div><small>HKDSE CHEMISTRY &nbsp; / &nbsp; TOPIC ${String(number).padStart(2,'0')}</small>
      <h1>${topic}</h1></div>
      <button id="cfMapOpen" aria-haspopup="dialog">${ic('layers')}<span>Questions</span><strong id="cfPosition"></strong></button>
    </div>
    <div class="cf-track cf-row"><i id="cfDone"></i></div>
    <div class="cf-row cf-work">
      <article class="cf-paper" aria-label="Exam question">
        <div class="cf-head"><b id="cfNumber"></b><span id="cfSource"></span><div id="cfSaved"></div></div>
        <div class="cf-scroll topic-question-reader" id="cfQuestion" tabindex="0" role="region" aria-label="Question and answer choices">
          <div id="cfBody"></div><div id="cfTags"></div>
        </div>
      </article>
      <section id="cfReview" class="cf-review" tabindex="0" aria-label="Marking and revision">
        <div id="cfFeedback"></div>
        <div id="cfWelcome">
          <div class="cf-art"><i></i><div><small>PAPER 1A</small><h2>Topic practice</h2><p id="cfCount"></p></div></div>
          <div class="cf-tallies"><div><strong id="cfCorrect"></strong>Correct</div><div><strong id="cfMissed"></strong>To revisit</div><div><strong id="cfLeft"></strong>Unanswered</div></div>
          <button class="cf-secondary" id="cfJump">Next unanswered ${ic('chevron-right')}</button>
          <div class="cf-guide"><h3>Study tools</h3>
          <a class="cf-notes" href="${notes}"><i></i>Quick revision notes ${ic('chevron-right')}</a>
          <a href="topic-vault.html?topic=${number}"><i></i>Play this topic ${ic('chevron-right')}</a>
          <a href="mistakes.html#revisionCoach"><i></i>Mistake Coach ${ic('chevron-right')}</a></div>
        </div>
        <div id="cfMarked"><div id="cfMark"></div>
          <div class="cf-follow"><a class="cf-notes" href="${notes}">Topic notes</a><a href="mistakes.html#revisionCoach">Mistake Coach</a></div>
        </div>
      </section>
    </div>
    <div class="cf-foot"><div class="cf-row"><div id="cfPrev"></div><div id="cfCenter">
      <button id="cfBack" hidden>Question</button><button id="cfSee" hidden>Solution</button>
      <button id="cfRetry" hidden>Retry</button><button id="cfSubmit" hidden>Check retry</button>
    </div><div id="cfNext"></div></div></div>
    <dialog id="cfMap" aria-label="Choose a question">
      <div class="cf-h"><h2>Question map</h2><button id="cfClose" aria-label="Close question map">${ic('x')}</button></div>
      <p id="cfStats"></p>
      <div id="cfFilter"><button data-mode="all" aria-pressed="true">All</button><button data-mode="blank">Unanswered</button><button data-mode="wrong">Revisit</button><button data-mode="saved">Saved</button></div>
      <p id="cfEmpty" hidden></p>
      <div id="cfGrid"></div>
      <div class="cf-maplinks"><a href="practice.html?view=bank&amp;topic=${number}">Question bank</a><a href="topic-vault.html?topic=${number}">Topic game</a><a href="hunter.html?topic=${number}">Hunt</a></div>
      <details><summary>Progress settings</summary><div id="cfReset"></div></details>
    </dialog>
    <dialog id="cfZoom" aria-label="Enlarged figure"><button id="cfExit" aria-label="Close figure">${ic('x')}</button><img alt=""></dialog>
    <span role="status" id="cfSpeech"></span>`;
    document.body.append(root);
    const move=(id,...nodes)=>nodes.forEach(n=>{if($(n))$(id).append($(n))});
    move('cfSource','sourceTag');move('cfTags','strandTag','difficultyTag');
    move('cfBody','questionTitle','questionExtra','questionContent','stem','diagramStack','afterDiagram','options');
    move('cfGrid','questionNav');move('cfMark','markingPanel');move('cfReset','resetButton');
    move('cfSaved','saveRevisionButton');move('cfCenter','clearButton','checkButton');
    move('cfPrev','previousButton');move('cfNext','nextButton');
    document.body.className='cf-practice';
    document.querySelectorAll('body > main, body > nav,body > header,body > section,body > footer').forEach(n=>n.hidden=true);
    document.querySelectorAll('link[href*="student-fun.css"],link[href*="practice-ux.css"],link[href*="student-tools.css"],link[href*="mastery-theme.css"],link[href*="hub-interior.css"]').forEach(n=>n.disabled=true);
    $('previousButton').innerHTML=ic('chevron-right')+'<span>Previous</span>';
    $('previousButton').setAttribute('aria-label','Previous question');
    $('nextButton').innerHTML='<span>Next</span>'+ic('chevron-right');
    $('nextButton').setAttribute('aria-label','Next question');
    $('clearButton').textContent='Clear';
    const buttons=()=>Array.from(map.querySelectorAll('button[data-i]'));
    const idFor=i=>location.pathname+'#'+(i+1);
    const media=matchMedia('(max-width: 850px)');
    const recordKey='cf-retest:'+path;
    const retries=data(recordKey);
    let index=-1, mode='all', retry=null, checked=false, answer=-1;
    const letter=i=>'ABCD'[i], show=(id,yes)=>$(id).hidden=!yes;
    const announce=text=>{$('cfSpeech').textContent=text};
    function view(solution){
      root.classList.toggle('solution',solution);
      show('cfSee',checked&&!solution&&retry===null&&media.matches);
      show('cfBack',checked&&solution&&retry===null&&media.matches);
      show('cfRetry',checked&&retry===null);
      show('cfSubmit',retry!==null);show('checkButton',!checked);show('clearButton',!checked);
    }
    function filter(){
      const saved=new Set(tools.mistakes().map(r=>r.id));let visible=0;
      for(const b of buttons()){
        const n=+b.dataset.i, blank=!b.matches('.correct,.wrong');
        b.hidden=!(mode==='all'||(mode==='blank'&&blank)||(mode==='wrong'&&b.matches('.wrong')&&!retries[n]?.passed)||(mode==='saved'&&saved.has(idFor(n))));
        if(!b.hidden)visible++;
        b.classList.toggle('recovered',!!retries[n]?.passed);
        b.setAttribute('aria-current',String(n===index));
        b.setAttribute('aria-label','Question '+(n+1)+', '+(blank?'unanswered':b.matches('.correct')?'correct':retries[n]?.passed?'corrected on retry':'incorrect')+(saved.has(idFor(n))?', saved':''));
      }
      show('cfEmpty',!visible);
      $('cfEmpty').textContent=mode==='saved'?'Save a question to find it here.':mode==='wrong'?'No missed questions left to retry.':'You’ve checked every question.';
    }
    function refresh(){
      const list=buttons(), i=list.findIndex(b=>b.matches('.active'));
      if(i<0)return;
      const changed=index!==i;
      if(changed){$('cfQuestion').scrollTop=0;$('cfReview').scrollTop=0}
      index=i;retry=null;
      const opts=[...choices.querySelectorAll('button')];
      answer=opts.findIndex(b=>b.matches('.correct'));
      checked=answer!==-1;announce('');
      const count=list.length,right=list.filter(b=>b.matches('.correct')).length,
        wrong=list.filter(b=>b.matches('.wrong')),done=right+wrong.length,
        recovered=wrong.filter(b=>retries[b.dataset.i]?.passed).length;
      $('cfNumber').textContent='Question '+(i+1);
      $('cfPosition').textContent=(i+1)+' / '+count;
      $('cfDone').style.width=100*done/count+'%';
      $('cfCount').textContent=done+' of '+count+' checked';
      $('cfCorrect').textContent=right;$('cfMissed').textContent=wrong.length-recovered;$('cfLeft').textContent=count-done;
      $('cfStats').textContent=right+' correct · '+wrong.length+' missed · '+recovered+' corrected on retry';
      $('cfJump').disabled=done===count;
      $('cfJump').innerHTML=done===count?'Topic complete':'Next unanswered '+ic('chevron-right');
      root.querySelectorAll('.cf-notes').forEach(a=>a.href=notes+'&fromQ='+(i+1));
      const saved=tools.mistakes().some(r=>r.id===idFor(i));
      const save=$('saveRevisionButton');
      if(save){save.setAttribute('aria-pressed',String(saved));save.setAttribute('aria-label',saved?'Remove saved question':'Save for revision');save.innerHTML=ic('flag')+'<span>'+(saved?'Saved':'Save')+'</span>'}
      opts.forEach(b=>{
        b.setAttribute('aria-pressed',String(b.matches('.chosen,.wrong')||(b.matches('.correct')&&!choices.querySelector('.wrong'))));
        b.setAttribute('aria-disabled',String(checked));
      });
      show('cfWelcome',!checked);show('cfSaved',true);show('cfMarked',checked);
      $('cfFeedback').replaceChildren();
      if(checked){
        const picked=opts.findIndex(b=>b.classList.contains('wrong'));
        const feed=$('cfFeedback'),rec=retries[i];
        feed.className=picked>=0?'miss':'hit';
        feed.append(make('strong','',picked>=0?'Original choice: '+letter(picked)+' · Correct: '+letter(answer):'Correct · '+letter(answer)));
        const detail=[...panel.querySelectorAll('li')].find(li=>new RegExp('^'+letter(picked)+'[.:)\\s–-]','i').test(li.textContent.trim()));
        if(picked>=0&&detail)feed.append(make('p','',detail.textContent));
        if(rec)feed.prepend(make('p','retry-line','Retry '+rec.count+' · '+letter(rec.last)+(rec.last===answer?' correct':' incorrect')));
        announce([...feed.children].map(n=>n.textContent).join('. '));
      }
      filter();view(checked&&media.matches);
      try{
        localStorage.setItem('cf-last-study',JSON.stringify({bank:'dse',topic:number,id:i}));
        localStorage.setItem('chemistry-last-question-'+number,String(i));
        localStorage.setItem('cf47-last',JSON.stringify('reader'));
        const current=pair[0]+'?q='+(i+1),recents=JSON.parse(localStorage.getItem('cf47-recent')||'[]');
        if(Array.isArray(recents))localStorage.setItem('cf47-recent',JSON.stringify([current,...recents.filter(x=>x!==current)].slice(0,20)));
        const url=new URL(location.href);
        url.searchParams.delete('question');url.searchParams.set('q',i+1);
        if(url.href!==location.href)history.replaceState(null,'',url)
      }catch{}
    }
    $('cfMapOpen').onclick=()=>{filter();$('cfMap').showModal()};
    $('cfClose').onclick=()=>$('cfMap').close();
    $('cfFilter').onclick=e=>{
      if(!e.target.dataset.mode)return;mode=e.target.dataset.mode;
      for(const b of $('cfFilter').children)b.setAttribute('aria-pressed',String(b===e.target));filter()
    };
    map.addEventListener('click',e=>{if(e.target.closest('button'))$('cfMap').close()});
    $('cfJump').onclick=()=>{
      const blanks=buttons().filter(b=>!b.matches('.wrong,.correct'));
      (blanks.find(b=>+b.dataset.i>index)||blanks[0])?.click()
    };
    $('cfSee').onclick=()=>view(true);$('cfBack').onclick=()=>view(false);
    media.addEventListener('change',()=>view(checked&&retry===null&&media.matches));
    $('cfRetry').onclick=()=>{
      retry=-1;view(false);show('cfSaved',false);announce('Retry. Choose your answer.');
      $('cfQuestion').scrollTop=0;$('cfReview').scrollTop=0;
      $('cfNumber').textContent='Retry · Q'+(index+1);
      $('cfFeedback').className='retrying';
      $('cfFeedback').replaceChildren(make('strong','','Try again from memory'),make('p','','Your first mark stays on record. This check counts as a retry.'));
      show('cfMarked',false);$('cfSubmit').disabled=true;
      for(const b of choices.querySelectorAll('button')){
        b.className='option';b.setAttribute('aria-pressed','false');b.setAttribute('aria-disabled','false')
      }
      $('cfQuestion').focus({preventScroll:true})
    };
    choices.addEventListener('click',e=>{
      const b=e.target.closest('button.option');if(!b)return;
      const opts=[...choices.querySelectorAll('button.option')],n=opts.indexOf(b);
      if(checked){
        e.stopImmediatePropagation();
        if(retry===null)return;
        retry=n;$('cfSubmit').disabled=false;
        opts.forEach((option,j)=>{option.classList.toggle('chosen',n===j);option.setAttribute('aria-pressed',String(n===j))});
      }else{
        const top=$('cfQuestion').scrollTop;
        queueMicrotask(()=>{
          $('cfQuestion').scrollTop=top;
          choices.querySelectorAll('button')[n]?.focus({preventScroll:true})
        })
      }
    },true);
    $('cfSubmit').onclick=()=>{
      if(retry===null||retry<0)return;
      const ok=retry===answer,previous=retries[index],id=idFor(index),now=new Date().toISOString();
      retries[index]={last:retry,count:(previous?.count||0)+1,passed:ok};
      try{
        localStorage.setItem(recordKey,JSON.stringify(retries));
        const records=tools.mistakes(),record=records.find(r=>r.id===id);
        if(record){
          record.attempts=(record.attempts||1)+1;record.lastTried=now;
          record.lastRetry=letter(retry);record.mastered=ok;if(ok)record.lastCorrect=now;
          tools.writeMistakes(records)
        }
        tools.logSession({type:'retest',topic,label:'Q'+(index+1)+' retry · '+letter(retry),score:ok?1:0,total:1,relatedId:id})
      }catch{announce('Progress could not be saved on this device.')}
      retry=null;buttons()[index].click();$('cfReview').scrollTop=0
    };
    $('cfReset').addEventListener('click',()=>{
      if(!localStorage.getItem(pair[1])){
        localStorage.removeItem(recordKey);Object.keys(retries).forEach(k=>delete retries[k]);
        $('cfMap').close()
      }
    });
    $('cfSaved').addEventListener('click',()=>{
      const b=$('saveRevisionButton'),saved=b.getAttribute('aria-pressed')==='true';
      b.innerHTML=ic('flag')+'<span>'+(saved?'Saved':'Save')+'</span>';
      b.setAttribute('aria-label',saved?'Remove saved question':'Save for revision')
    });
    $('cfQuestion').addEventListener('click',e=>{
      if(!e.target.matches('img')||e.target.closest('button')||e.target.onclick)return;
      const big=$('cfZoom').querySelector('img');big.src=e.target.src;big.alt=e.target.alt;
      $('cfZoom').showModal()
    });
    $('cfExit').onclick=()=>$('cfZoom').close();
    const params=new URLSearchParams(location.search);
    const requested=+(params.get('q')||params.get('question')||1)-1;
    buttons()[requested]?.click();
    refresh();
    if(params.get('retry')==='1'&&checked){
      const clean=new URL(location.href);clean.searchParams.delete('retry');history.replaceState(null,'',clean);
      $('cfRetry').click()
    }
    new MutationObserver(refresh).observe(map,{childList:true});
    $('checkButton').addEventListener('click',()=>{$('cfReview').scrollTop=0});
    window.addEventListener('pageshow',e=>{if(e.persisted&&JSON.stringify(data(pair[1]))!==JSON.stringify(snapshot))location.reload()});
    let snapshot=data(pair[1]);
    window.addEventListener('pagehide',()=>{snapshot=data(pair[1])});
  }
  var path=location.pathname.split('/').pop()||'index.html';
  if(path==='index.html'||path==='classic.html')home();
  else topics.forEach(function(pair,i){if(pair[0]===path)document.addEventListener("DOMContentLoaded",()=>questionPage(pair,i+1),{once:true})});
})();
