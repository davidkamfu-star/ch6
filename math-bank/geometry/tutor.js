// The same sentence index drives the diagram, equation, speech and captions.
const Tutor = (() => {
 const glyphs={prev:'M6 5v14M18 5 8 12l10 7Z',next:'M18 5v14M6 5l10 7-10 7Z',again:'M4 11a8 8 0 1 1 3 7M4 4v7h7',play:'M6 4v16l13-8Z',pause:'M8 5v14M16 5v14',volume:'M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14',silent:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',x:'M5 5l14 14M19 5 5 19',warn:'M12 3 2 20h20ZM12 9v4m0 3v.3',headset:'M3 15v-3a9 9 0 0 1 18 0v3M3 13h4v7H5q-2 0-2-2ZM21 13h-4v7h2q2 0 2-2Z'}
 const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" stroke-width="${k==='pause'?3:2}" stroke-linejoin="round" stroke-linecap="round"><path d="${glyphs[k]}"/></svg>`
 const rates=[.75,1,1.25,1.5,1.75,2],synth=window.speechSynthesis
 function make(root,config){
  const t=config.t, $=key=>root.querySelector('[data-remote="'+key+'"]')
  let id='',index=0,voiceLang='zh',running=false,ended=false,manual=false,muted=false,rate=1,token=0,voice=null,utter=null
  let needsCue=false,fraction=0,clock=0,frame,timeout,restart,spoken=false,nativePaused=false,source='',waiting=false
  let saved={}
  try{saved=JSON.parse(localStorage.getItem('lab.speech.v4'))||{}}catch{}
  if(rates.includes(+saved.rate))rate=+saved.rate
  else if(rates.includes(config.speed))rate=config.speed
  manual=!!saved.manual
  function store(){
   Object.assign(saved,{rate,manual})
   try{localStorage.setItem('lab.speech.v4',JSON.stringify(saved))}catch{}
  }
  const rows=()=>lessons[id],row=()=>rows()[index]
  const track=()=>voiceLang==='zh'?'zh-HK':'en-GB'
  const voices=()=>{
   try{return (synth?.getVoices()||[]).filter(v=>voiceLang==='zh'?/^(yue|zh[-_]HK|zh[-_]Hant[-_]HK)/i.test(v.lang):/^en([-_]|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(b.lang===track())-Number(a.lang===track()))}catch{return []}
  }
  function loadVoices(){
   if(!id||!$('speaker'))return
   let all=voices(),select=$('speaker')
   voice=all.find(v=>v.voiceURI===saved[voiceLang])||all[0]
   select.replaceChildren()
   for(let v of all)select.add(new Option(v.name+' · '+v.lang,v.voiceURI,false,v===voice))
   if(!all.length)select.add(new Option(t('未找到相應語音','Voice unavailable'),''))
   select.disabled=!all.length
   if(!running&&!nativePaused&&fraction===0)source=''
   status()
  }
  function status(){
   if(!id)return
   const sub=muted?t('靜音','Muted'):source==='sub'||!voice?t('字幕模式','Captions'):voiceLang==='zh'?t('廣東話','Cantonese'):t('英文','English')
   $('state').textContent=sub
   $('message').textContent=muted?t('靜音播放，圖解會跟隨字幕。','Muted. The diagram follows the captions.'):source==='sub'||!voice?t('未能朗讀。可在裝置安裝相應語音，再重新整理。','Speech unavailable. Install a compatible device voice and reload.'):t('使用裝置語音。離線朗讀需已安裝的語音。','Uses device speech. Offline playback requires an installed voice.')
  }
  function ui(){
   if(!id)return
   const play=running?t('暫停','Pause'):ended?t('重播','Replay'):fraction||nativePaused?t('繼續','Resume'):t('播放','Play')
   $('play').innerHTML=icon(running?'pause':'play')+play
   $('play').setAttribute('aria-label',play)
   $('auto').textContent=manual?t('逐句','Manual'):t('連播','Auto')
   $('auto').setAttribute('aria-pressed',String(!manual))
   $('mute').innerHTML=icon(muted?'silent':'volume')
   $('mute').setAttribute('aria-pressed',String(muted))
   $('prev').disabled=index===0
   $('next').disabled=index===rows().length-1
   $('count').textContent=(index+1)+' / '+rows().length
   $('line').lang=voiceLang==='zh'?'zh-Hant-HK':'en'
   $('line').textContent=row()[voiceLang]
   $('math').textContent=config.equation?.(row(),index)||row().eq
   $('track').value=voiceLang
   $('speed').value=String(rate)
   root.classList.toggle('narrating',running);status()
  }
  function display(f){
   fraction=Math.min(1,Math.max(0,f))
   if(!id)return
   $('bar').style.width=100*(index+fraction)/rows().length+'%'
   config.frame?.(row(),index,fraction)
  }
  function cancel(){
   ++token;clearTimeout(timeout);clearTimeout(restart);cancelAnimationFrame(frame)
   if(utter){utter.onend=utter.onerror=utter.onstart=null;try{synth.cancel();if(synth.paused)synth.resume()}catch{}}
   utter=null;spoken=nativePaused=running=waiting=false
  }
  function stop(){
   cancel();id='';root.hidden=true;root.replaceChildren();root.classList.remove('narrating')
  }
  function duration(){return 1000*row().seconds*(voiceLang==='en'?1.16:1)}
  function tick(run){
   if(run!==token||!running||waiting)return
   let now=performance.now()
   display(fraction+(now-clock)*rate/duration());clock=now
   if(fraction<1)frame=requestAnimationFrame(()=>tick(run))
   else if(!spoken)finish(run)
  }
  function finish(run){
   if(token!==run||!running||waiting)return
   clearTimeout(timeout);cancelAnimationFrame(frame);utter=null;spoken=false;waiting=true
   display(1)
   if(manual||index===rows().length-1){
    running=waiting=false;ended=index===rows().length-1;ui();return
   }
   restart=setTimeout(()=>{if(run!==token)return;if(manual){running=waiting=false;ui()}else jump(index+1,true)},350/rate)
  }
  function read(){
   const run=++token
   running=true;ended=false;waiting=false;source='';clock=performance.now()
   const captions=()=>{
    if(run!==token||!running||waiting)return
    clearTimeout(timeout);cancelAnimationFrame(frame)
    if(utter){utter.onend=utter.onerror=utter.onstart=null;try{synth.cancel()}catch{}}
    utter=null;spoken=false;source='sub';status();clock=performance.now()
    frame=requestAnimationFrame(()=>tick(run))
   }
   ui()
   if(muted||!voice||!synth||!window.SpeechSynthesisUtterance){captions();return}
   try{
    const u=utter=new SpeechSynthesisUtterance(row().say[voiceLang])
    spoken=true;u.rate=rate;u.voice=voice;u.lang=voice.lang
    u.onstart=()=>{if(run!==token||!running)return;clock=performance.now();frame=requestAnimationFrame(()=>tick(run))}
    u.onerror=()=>{if(run!==token)return;if(!running){nativePaused=false;return}captions()}
    u.onend=()=>{if(run!==token)return;if(!running){nativePaused=false;return}finish(run)}
    timeout=setTimeout(captions,Math.max(9000,duration()*2.5/rate+3000))
    if(synth.paused)synth.resume()
    synth.speak(u)
   }catch{captions()}
  }
  function pause(){
   if(!running)return
   running=false;cancelAnimationFrame(frame);clearTimeout(timeout);clearTimeout(restart)
   if(spoken&&utter){
    nativePaused=true
    try{synth.pause()}catch{nativePaused=false}
   }
   ui()
  }
  function play(){
   if(running){pause();return}
   if(needsCue){jump(index,true);return}
   if(nativePaused&&utter){
    try{
     if(synth.paused&&synth.speaking){
      nativePaused=false;running=true;clock=performance.now();synth.resume();ui()
      const run=token
      timeout=setTimeout(()=>{if(token===run&&running){if(utter){utter.onend=utter.onerror=null;try{synth.cancel()}catch{}}finish(run)}},Math.max(10000,duration()*3/rate))
      frame=requestAnimationFrame(()=>tick(run));return
     }
    }catch{}
   }
   if(fraction>0&&fraction<1&&(muted||source==='sub')){cancel();read();return}
   jump(ended?0:fraction===1&&index+1<rows().length?index+1:index,true)
  }
  function jump(n,go=false){
   if(!id)return
   cancel();needsCue=false;index=Math.max(0,Math.min(rows().length-1,n));ended=false;source='';fraction=0
   config.cue(row(),index,go);ui();display(0)
   if(go)read()
  }
  function set(key,n=0,language='zh'){
   stop();needsCue=false;id=key;voiceLang=language;index=n;fraction=0;source='';ended=false;root.hidden=false
   const b=(k,g,title)=>`<button type="button" data-remote="${k}" title="${title}" aria-label="${title}">${g?icon(g):''}</button>`
   root.innerHTML=`<div class="cueTop"><b>${icon('headset')}${t('同步講解','Guided audio')}</b><span data-remote="state"></span><span data-remote="count"></span>${config.close?b('close','x',t('關閉講解','Close narration')):''}</div>
    <div class="cueText"><div aria-live="polite" data-remote="line"></div><strong data-remote="math"></strong></div>
    <div class="cueMeter"><i data-remote="bar"></i></div>
    <div class="cueButtons">${b('prev','prev',t('上一句','Previous sentence'))}${b('play','','') }${b('next','next',t('下一句','Next sentence'))}${b('again','again',t('重聽本句','Replay sentence'))}${b('mute','volume',t('切換靜音','Mute or unmute'))}
    <button type="button" data-remote="auto" title="${t('連續播放或每句停頓','Continuous or one sentence at a time')}"></button></div>
    <div class="cuePrefs"><select data-remote="track" aria-label="${t('旁白語言','Narration language')}"><option value="zh">廣東話</option><option value="en">English</option></select>
    <select data-remote="speed" aria-label="${t('語速','Speed')}">${rates.map(r=>`<option value="${r}">${r}×</option>`).join('')}</select><details><summary>${t('語音設定','Voice')}</summary><div><select data-remote="speaker" aria-label="${t('裝置聲音','Device voice')}"></select><p data-remote="message"></p></div></details></div>`
   loadVoices();ui();$('bar').style.width=100*index/rows().length+'%'
  }
  root.addEventListener('click',e=>{
   const k=e.target.closest('button[data-remote]')?.dataset.remote
   if(!k||!id)return
   if(k==='play')play()
   if(k==='again')jump(index,true)
   if(k==='prev'||k==='next')jump(index+(k==='prev'?-1:1),true)
   if(k==='auto'){manual=!manual;store();ui()}
   if(k==='mute'){muted=!muted;if(running||nativePaused)jump(index,running);else ui()}
   if(k==='close'){stop();config.close?.()}
  })
  root.addEventListener('change',e=>{
   const k=e.target.dataset.remote,v=e.target.value
   if(k==='speed'){rate=+v;store()}
   if(k==='track'){voiceLang=v;loadVoices();source=''}
   if(k==='speaker'){saved[voiceLang]=v;store();loadVoices()}
   if(running||nativePaused)jump(index,running);else ui()
  })
  synth?.addEventListener?.('voiceschanged',loadVoices)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('pagehide',()=>{if(id){cancel();needsCue=true;ui()}})
  return {set,stop,pause,jump,play,interrupt(){pause();needsCue=true},get playing(){return running},get current(){return id?index:-1},get visible(){return !!id},get lang(){return voiceLang}}
 }
 return {make,icon}
})()

