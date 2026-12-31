(()=>{
if(document.getElementById('study21')?.hidden)return;
const svg=$('model'),g=$('shape'),pi=Math.PI,rad=pi/180;
svg.setAttribute('aria-label',t('正四面體 PQRS。拖動或使用方向鍵旋轉，空格鍵暫停。','Tetrahedron PQRS. Drag or use arrow keys to rotate. Space pauses rotation.'));
const baseYaw=202, inclination=23;
let raf=0,yaw=baseYaw, tilt=inclination,drag=null,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=0;
let grid='';
for(let i=-14;i<=14;i++)grid+=`<path d="M${270+i*15} 124 L${270+i*45} 335 M-50 ${125+210*((i+14)/28)**1.8} H620"/>`;
$('grid').innerHTML=grid;
const round=x=>Math.round(x*100)/100;
function draw(){
 const a=yaw*rad,h=tilt*rad,scale=222/(Math.SQRT2*Math.cos(h)+.92*Math.sin(h)),cy=47+Math.SQRT2*scale*Math.cos(h);
 const P=[270,47],O=[270,cy],points=[0,-120,120].map(v=>[270+scale*Math.cos(a+v*rad),cy+scale*Math.sin(a+v*rad)*Math.sin(h),Math.sin(a+v*rad)]);
 const Q=points[0],R=points[1],S=points[2],xy=p=>p.slice(0,2).map(round).join(' '),poly=(arr,f)=>`<polygon points="${arr.map(xy).join(' ')}" fill="${f}"/>`;
 const line=(arr,c,w,d='',glow=false)=>`<polyline points="${arr.map(xy).join(' ')}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" fill="none" stroke-dasharray="${d}" ${glow?'filter="url(#neon)"':''}/>`;
 const glint=(arr,c,w)=>line(arr,c,5,'',true)+line(arr,c,w);
 const mix=(a,b,r)=>[a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r];
 const gold='#ffdf60',white='#f5ffff';
 let s=poly([Q,R,S],'url(#base)');
 const faces=points.map((p,i)=>[p,points[(i+1)%3]]).sort(([l,r],[m,n])=>l[2]+r[2]-m[2]-n[2]);
 for(const [l,r] of faces){
 const back=l[2]+r[2]<0;
 s+=poly([P,l,r],back?'#1f8afa40':(l[0]<270&&r[0]<355?'url(#glass)':'url(#right)'));
 if(!back)s+=poly([P,l,mix(l,r,.065)],'#ffffff22');
 s+=line([l,r],back?'#cbf7ff':'#e4fbff',back?1.65:2.2,back?'6 5':'');
 }
 for(const p of points)s+=glint([P,p],white,2.3);
 const H=mix(O,Q,0.085),u=[0,-scale*.085];
 s+=line([H,[H[0],H[1]+u[1]],[O[0],O[1]+u[1]]],white,1.65);
 s+=line([P,O],gold,2.3,'6 5')+glint([Q,O],gold,2.5);
 const arc=[];
 for(let i=0;i<=28;i++){
 const f=Math.atan(Math.SQRT2)*i/28;
 const p=mix(Q,O,.24*Math.cos(f));p[1]-=.24*scale*Math.sin(f)*Math.cos(h);arc.push(p);
 }
 s+=poly([Q,...arc],'#ffe97050')+line(arc,gold,2.6);
 const used=[],abs=Math.abs;
 for(const p of [P,Q,R,S,O])s+=`<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#60eaff" opacity=".7" filter="url(#neon)"/><circle cx="${p[0]}" cy="${p[1]}" r="4.9" fill="${p===O?gold:white}" stroke="${p===O?'#fff4af':'#dbf7ff'}" stroke-width="1.7"/>`;
 function label(n,p,dx,dy,c=white){
 const opts=[[dx,dy],[0,-24],[22,-17],[-22,-17],[22,13],[-22,13],[0,24],[-34,0],[34,0],[0,-45],[0,46]];
 let x,y;
 for(const [ox,oy] of opts){x=Math.max(58,Math.min(482,p[0]+ox));y=Math.max(18,Math.min(303,p[1]+oy));if(!used.some(([a,b])=>abs(a-x)<27&&abs(b-y)<27)&&![P,Q,R,S,O].some(([a,b])=>abs(a-x)<15&&abs(b-y)<15))break}
 used.push([x,y]);s+=`<text x="${x}" y="${y}" fill="${c}" font-size="${n==='θ'?26:24}" font-family="Georgia,serif" font-style="italic" text-anchor="middle" dominant-baseline="central" stroke="#1043a9" stroke-width="2.7" paint-order="stroke">${n}</text>`;
 }
 label('P',P,0,-24);
 [Q,R,S].forEach((p,i)=>label('QRS'[i],p,Math.sign(p[0]-270)*(abs(p[0]-270)>62?21:9),p[2]>.55?23:-12));
 label('O',O,Q[0]<270?21:-21,-9,gold);
 if(abs(Q[0]-270)>60)label('θ',arc[14],Math.sign(270-Q[0])*19,-6,gold);
 g.innerHTML=s;
}
let visible=true;
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting}).observe(svg);
function run(ts){
 if(!auto)return;
 if(visible&&ts-last>=40){time+=Math.min(60,ts-last);last=ts;yaw+=.10*Math.cos(time/3100);draw()}
 (raf=requestAnimationFrame(run));
}
function set(flag){
 const changed=auto!==flag;
 if(!flag)cancelAnimationFrame(raf);auto=flag;$('motion').innerHTML=icon(flag?'Pause':'Play',15);
 $('motion').setAttribute('aria-label',flag?t('暫停旋轉','Pause rotation'):t('自動旋轉','Rotate automatically'));
 if(auto&&changed){last=0;time=0;(raf=requestAnimationFrame(run))}
}
$('motion').onclick=()=>set(!auto);
$('reset').onclick=()=>{set(false);yaw=baseYaw;tilt=inclination;draw()};
svg.onpointerdown=e=>{if(drag||e.button!==0)return;set(false);svg.setPointerCapture(e.pointerId);drag=[e.pointerId,e.clientX,e.clientY,yaw,tilt]};
const clamp=x=>Math.max(14,Math.min(42,x));
svg.onpointermove=e=>{if(drag&&drag[0]===e.pointerId){yaw=drag[3]-(e.clientX-drag[1])*.53;tilt=clamp(drag[4]+(e.clientY-drag[2])*.18);draw()}};
svg.onlostpointercapture=()=>drag=null;
svg.onkeydown=e=>{if(e.key===' '){e.preventDefault();set(!auto);return}if(!e.key.startsWith('Arrow'))return;e.preventDefault();set(false);yaw+=e.key==='ArrowLeft'?7:e.key==='ArrowRight'?-7:0;tilt=clamp(tilt+(e.key==='ArrowUp'?3:e.key==='ArrowDown'?-3:0));draw()};
draw();set(auto);if(auto)(raf=requestAnimationFrame(run));
})();
