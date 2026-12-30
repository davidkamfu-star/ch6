'use strict';
const smallLab=matchMedia('(max-width:840px)');
const labSvg=path=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+path+'</svg>';
const writeIcon=labSvg('<path d="M15 5l4 4M4 20l4-1L21 6l-4-4L4 15zM12 20h8"/>');
const slidersIcon=labSvg('<path d="M3 6h4m4 0h10M3 18h10m4 0h4"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="18" r="2"/>');
const pinKey=()=>[q,step,sentence,cueTrack()].join('/');
let pinFocus=null;
function selectedPin(){return pinFocus?.[0]===pinKey()?pinFocus[1]:-1}
function setupPanel(){
 $('#tryIt').innerHTML=writeIcon+t('Hub 練習 ↗','Hub ↗');
 $('#pickedLabel').textContent=ids[q].slice(0,4)+'  '+(paper1(q)?'P1':'P2')+'  Q'+ids[q].slice(5);
 $('#readTitle').innerHTML=labSvg('<path d="M5 2h10l4 4v16H5zM14 2v5h5M9 12h6m-6 4h4"/>')+t('完整題目','Question');
 $('#workTitle').innerHTML=labSvg('<path d="M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5"/>')+t('解題步驟','Worked steps');
 $('#experiment summary').innerHTML=slidersIcon+t('調整模型','Adjust model')+'<b></b>';
 $('#experiment summary').title=t('調整模型','Adjust model');
 $('#experiment summary').setAttribute('aria-label',$('#experiment summary').title);
 $('#experiment summary b').textContent=model().slider;
 $('#start').innerHTML=t('看解題','See steps')+ico('right',15);
 $('#brand').textContent=t('3D 幾何研習室','3D Geometry Lab');
 document.title=titles()[q]+' · '+ref(q)+' · 3D Geometry Lab';
 $('#paper').scrollTop=0;
 $('#lang').title=t('切換語言','Switch language');
}
function startGuide(collapse){
 if(collapse||smallLab.matches)$('#paper').open=false;
 $('#stepsPanel').open=true;
}
function refreshSteps(){
 const all=steps(),total=all.length;
 $('#tally').textContent=(step+1)+' / '+total;
 const practiceId=(paper1(q)?'B-':'')+ids[q];
 $('#tryIt').href='https://davidkamfu-star.github.io/ch6/math-bank/practice.html?paper='+(paper1(q)?1:2)+'&lang='+t('zh','en')+'&item='+practiceId+'&fromLab='+(step+1);
 const trackbar=$('.progress');
 trackbar.querySelectorAll('button').forEach((b,i)=>{
  b.textContent=i+1;
  b.setAttribute('aria-current',i===step?'step':'false');
 });
 const action=$('[data-act="auto"]');
 action.innerHTML=ico(auto?'stop':'play',14)+(auto?t('暫停','Pause'):t('自動','Auto'));
 action.title=t('自動切換步驟（不播放語音）','Cycle through steps without narration');
 trackbar.append(action);
 $('#stepsPanel').scrollTop=0;
 $('#quickSteps [data-act=read]').textContent=t('題目','Question');
 $('#quickSteps').insertAdjacentHTML('beforeend',button('work',t('詳解','Steps')));
 $('#quickSteps [data-act=work]').onclick=()=>{$('#stepsPanel').open=true;$('#stepsPanel').scrollIntoView({block:'start'})};
}
function cueData(){
 return audioScripts[ids[q]].map(a=>a[cueTrack()].split(/(?<=[。？！])\s*|(?<=[.?!])\s+/u).filter(Boolean))
}
function goCue(s,k){
 const list=cueData();if(!list[s]?.[k])return;
 const resume=playing();holdNext=singleCue=false;cancelSpeech();pause();pinFocus=null;
 voiceMode='paused';notice='';readSingle=false;
 if(step!==s){sentence=0;jump(s,false,true)}
 sentence=k;
 if(resume){voiceMode='run';readCue()}else{showNarration();draw()}
}
function seekCue(delta){
 let s=step,i=sentence+delta;
 const list=cueData();
 if(i<0&&s>0)i=list[--s].length-1;
 else if(i>=list[s].length){s++;i=0}
 goCue(s,i)
}
$('#cuePrev').onclick=()=>seekCue(-1);
$('#cueNext').onclick=()=>seekCue(1);
function transport(){
 const list=cueData(),done=voiceMode==='done',n=list[step].length;
 const prev=$('#cuePrev'),next=$('#cueNext');
 for(const [b,name,path] of [[prev,t('上一句','Previous sentence'),'M5 5v14M19 5l-10 7 10 7z'],[next,t('下一句','Next sentence'),'M19 5v14M5 5l10 7-10 7z']]){
  b.title=name;b.setAttribute('aria-label',name);b.innerHTML=labSvg('<path d="'+path+'"/>')
 }
 prev.disabled=!step&&!sentence;next.disabled=step===list.length-1&&sentence===n-1;
 const line=$('#timeline');
 line.replaceChildren();
 for(let i=0;i<n;i++){
  const b=document.createElement('button');
  b.className=i<sentence||done?'played':i===sentence?'current':'';
  b.title=list[step][i];b.setAttribute('aria-label',t('第 '+(i+1)+' 句','Sentence '+(i+1))+' · '+b.title);
  b.setAttribute('aria-pressed',String(sentence===i));b.onclick=()=>goCue(step,i);
  line.append(b)
 }
 $('#phrase').textContent=(done?t('完成','Done'):t('步驟','Step'))+' '+(step+1)+' / '+steps().length+'　'+t('第 '+(sentence+1)+' / '+n+' 句','Sentence '+(sentence+1)+' / '+n);
 $('#repeat').innerHTML=ico('reset',17)+'<span>'+t('重播','Replay')+'</span>';
 const noSpeaker=track!==2&&!chooseVoice().v&&!chooseVoice().unknown;
 if(noSpeaker&&!notice)$('#device').textContent=t('未有語音，可選字幕','Select captions for silent playback');
}
function fallbackFull(){
 const on=$('.stage').classList.toggle('wideStage');document.body.classList.toggle('overflowLock',on);fullLabel()
}
function fullLabel(){
 const b=$('[data-act=max]');if(!b)return;
 const on=!!document.fullscreenElement||$('.stage').classList.contains('wideStage');
 b.title=on?t('離開全螢幕','Exit full screen'):t('全螢幕','Full screen');b.setAttribute('aria-label',b.title);
 b.innerHTML=on?labSvg('<path d="M5 5l14 14M5 19 19 5"/>'):ico('max');
}
function toggleFull(){
 if(document.fullscreenElement){document.exitFullscreen();return}
 if($('.stage').classList.contains('wideStage')||!document.fullscreenEnabled||!$('.stage').requestFullscreen){fallbackFull();return}
 $('.stage').requestFullscreen().catch(fallbackFull);
}
document.addEventListener('fullscreenchange',fullLabel);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.stage').classList.contains('wideStage'))fallbackFull()});
$('#paper').addEventListener('toggle',()=>{if($('#paper').open&&smallLab.matches&&playing())haltNarration()});
$('#stepsPanel').addEventListener('toggle',()=>{if(!$('#stepsPanel').open&&$('#paper').open)$('#paper').scrollTop=0});


new ResizeObserver(()=>$('#picker').style.setProperty('--try-size',$('#tryIt').offsetWidth+'px')).observe($('#tryIt'));
function playCaptionsInstead(){
 const last=sentence;
 cancelSpeech();
 track=2;sentence=Math.min(last,spokenParts().length-1);
 notice=t('裝置未能朗讀，已切換至字幕。','Voice unavailable. Switched to captions.');
 voiceMode='run';readCue()
}
