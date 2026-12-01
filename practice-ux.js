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
  function questionPage(pair,number){var arcade=document.createElement("a");arcade.textContent="◆ Play this topic";arcade.href="topic-vault.html?topic="+number;document.querySelector(".hub-section-links")?.append(arcade);var hunt=arcade.cloneNode(false);hunt.href="hunter.html?topic="+number;hunt.textContent="◎ Hunt this topic";arcade.after(hunt);
    var map=document.getElementById('questionNav'),header=document.querySelector('.topbar,header');
    if(!map||!header)return;
    // Keep the action row stationary when diagrams and explanations change height.
    var pager=document.getElementById('nextButton'), card=pager?.closest('article');
    var readerLabel;
    if(card){
      card.classList.add('study-question');
      card.style.scrollMarginTop=(header.offsetHeight+12)+'px';
      var actions=pager;
      while(actions.parentElement!==card)actions=actions.parentElement;
      var reader=make('div','topic-question-reader');
      reader.tabIndex=0;reader.setAttribute('role','region');
      reader.setAttribute('aria-label','Question and answer choices');
      card.insertBefore(reader,card.firstChild);
      while(reader.nextElementSibling && reader.nextElementSibling!==actions)reader.append(reader.nextElementSibling);
      var rail=make('div','study-reader-rail');
      readerLabel=make('strong','');var hub=make('a','','Study hub ↗');hub.href='index.html';
      rail.append(readerLabel,hub);reader.before(rail);
      function newQuestion(){reader.scrollTop=0}
      map.addEventListener('click',newQuestion);
      pager.addEventListener('click',newQuestion);
      document.getElementById('previousButton')?.addEventListener('click',newQuestion);
    }
    var strip=make('nav','practice-guide');strip.setAttribute('aria-label','Question practice shortcuts');
    var status=make('span','guide-status');status.innerHTML='<small>TOPIC MASTERY</small>Choose a question to begin';
    var links=make('div','guide-links');
    var notes=make('a','','Topic notes');notes.href='revision-notes.html?topic='+number;
    var next=make('button','','Next unanswered →');next.type='button';
    links.appendChild(notes);links.appendChild(next);
    strip.appendChild(status);strip.appendChild(links);header.insertAdjacentElement('afterend',strip);
    function buttons(){return Array.from(map.querySelectorAll('button[data-i]'))}
    function currentIndex(){
      var active=map.querySelector('button.active[data-i]');
      return active?Number(active.dataset.i):0;
    }
    function update(){
      var list=buttons();if(!list.length)return;
      var index=currentIndex(),done=list.filter(function(button){return button.classList.contains('correct')||button.classList.contains('wrong')}).length;
      if(readerLabel)readerLabel.textContent='TOPIC PRACTICE  /  Q'+(index+1)+' OF '+list.length;
      status.innerHTML='<small>TOPIC MASTERY</small>Q'+(index+1)+' of '+list.length+' · '+done+' checked · '+(list.length-done)+' remaining';
      next.disabled=done>=list.length;
      try{
        if(!document.hidden)localStorage.setItem('cf-last-study',JSON.stringify({bank:'dse',topic:number,id:index}));
        localStorage.setItem('chemistry-last-question-'+number,String(index));
        var url=new URL(location.href);url.searchParams.set('q',String(index+1));
        if(url.href!==location.href)history.replaceState(null,'',url);
      }catch(e){}
    }
    next.addEventListener('click',function(){
      var list=buttons(),index=currentIndex();
      var unanswered=list.filter(function(button){return !button.classList.contains('correct')&&!button.classList.contains('wrong')});
      var target=unanswered.find(function(button){return Number(button.dataset.i)>index})||unanswered[0];
      if(target)target.click();
    });
    // Answer updates replace the option buttons. Restore focus without moving
    // the viewport, including when the browser adjusts scroll after the redraw.
    var options=document.getElementById('options');
    document.addEventListener('click',function(event){
      var button=event.target.closest('button');
      if(!button||(!options?.contains(button)&&button.id!=='checkButton'&&button.id!=='clearButton'))return;
      var optionIndex=Array.from(options?.querySelectorAll('button')||[]).indexOf(button);
      var question=options?.closest('article');
      var top=question?.getBoundingClientRect().top;
      var focused=document.activeElement===button;
      requestAnimationFrame(function(){
        if(focused){
          var replacement=optionIndex<0?button:options.querySelectorAll('button')[optionIndex];
          if(replacement&&!replacement.disabled)replacement.focus({preventScroll:true});
          else if(question){question.tabIndex=-1;question.focus({preventScroll:true})}
        }
        if(top===undefined)return;
        var shift=question.getBoundingClientRect().top-top;
        if(Math.abs(shift)>1)window.scrollBy({top:shift,behavior:'instant'});
      });
    },true);
    var requested=Number(new URLSearchParams(location.search).get('q'));
    var target=buttons().find(function(button){return Number(button.dataset.i)===requested-1});
    if(target){
      target.click();
      requestAnimationFrame(()=>card?.scrollIntoView({block:'start',behavior:'instant'}));
    }
    var queued=false;
    var observer=new MutationObserver(function(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;update()})});
    observer.observe(map,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    update();
  }
  var path=location.pathname.split('/').pop()||'index.html';
  if(path==='index.html')home();
  else topics.forEach(function(pair,i){if(pair[0]===path)questionPage(pair,i+1)});
})();
