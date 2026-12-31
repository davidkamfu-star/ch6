'use strict'
const Figure11=(key,v,en,stage=2,base=null)=>{
 const t=(z,e)=>en?e:z,[a,b,c]=v,F=Concepts.fmt,blue='#1655dc',ink='#25456e',mint='#008978',gold='#c57200',lav='#7247ce',pale='#cde2ff'
 const pt=(x,y)=>x+','+y
 const path=(d,s=blue,w=3,f='none',dash='')=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="${f}" stroke-dasharray="${dash||'none'}"/>`
 const line=(x,y,X,Y,...args)=>path('M'+pt(x,y)+' L'+pt(X,Y),...args)
 const dot=(x,y,r,s=blue,fill='white',w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${s}" stroke-width="${w}"/>`
 const tx=(x,y,s,col=ink,size=20,anc='middle')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${col}" text-anchor="${anc}">${s}</text>`
 const box=(x,y,w,h,fill,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}"/>`
 const poly=(points,fill,col=blue,w=2)=>path('M'+points.join(' L')+'Z',col,w,fill)
 const handle=(x,y)=>`<g data-drag="1">${dot(x,y,16,'none','#276af726')+dot(x,y,9,'white',blue)+dot(x,y,4,'none','white')}<circle r="28" cx="${x}" cy="${y}" fill="transparent"/></g>`
 const deg=Math.PI/180
 let s=''
 if(['vertex','line','roots'].includes(key)){
  const roots=key==='roots',straight=key==='line'
  let unit=straight?22:29,X=x=>240+x*unit,Y=y=>150-y*unit

  for(let i=-11;i<=11;i++)s+=line(X(i),0,X(i),300,'#dae7f8',1)
  for(let i=-7;i<=7;i++)s+=line(0,Y(i),480,Y(i),'#dae7f8',1)
  s+=line(0,150,480,150,'#7e99bc',1.8)+line(240,0,240,300,'#7e99bc',1.8)+tx(465,140,'x')+tx(254,21,'y')
  const labels=[]
  const axes=(x,y,w,h)=>{for(let [u,v,txt] of labels)if(Math.abs(u-x)>w+12||Math.abs(v-y)>h+10)s+=tx(u,v+5,txt,'#566e91',16)}
  for(let i of [-6,-4,-2,2,4,6])labels.push([X(i),166,F(i)])
  for(let i of [-4,-2,2,4])labels.push([220,Y(i),F(i)])
  const curve=([p,q,r],col,w,dash)=>{
   if(straight)return line(X(-12),Y(q-p*12),X(12),Y(q+p*12),col,w,'none',dash)
   const f=x=>roots?x*x+p*x+q:p*(x-q)**2+r
   return path('M'+pt(X(-9),Y(f(-9)))+' Q'+pt(X(0),Y(2*f(0)-(f(-9)+f(9))/2))+' '+pt(X(9),Y(f(9))),col,w,'none',dash)
  }
  if(base)s+=curve(base,gold,3,'8 7')
  if(straight){
   const run=1
   const xx=X(run),yy=Y(b+a*run)
   if(stage>0)s+=poly([[240,Y(b)],[xx,Y(b)],[xx,yy]],'#0eab931f',mint,2.5)
   axes(240,Y(b),13,14)
   s+=curve(v,blue,4,'')+handle(240,Y(b))
   if(stage>0)s+=dot(xx,yy,6,mint)
  }else if(roots){
   s+=curve(v,blue,4,'')
   const d=a*a-4*b
   axes(0,0,0,0)
   if(stage>0)s+=line(X(-a/2),0,X(-a/2),300,mint,2,'none','6 6')
   if(d>=0&&stage===2)for(let r of new Set([(-a+Math.sqrt(d))/2,(-a-Math.sqrt(d))/2]))s+=dot(X(r),150,8,'white',mint)
  }else{
   const [u,h,k]=stage===0?[1,0,0]:stage===1?[a,b,0]:v,xx=X(h),yy=Y(k)
   if(!base&&stage>0&&(h||k||u!==1))s+=curve([1,0,0],'#879cbc',2.5,'6 6')
   s+=line(xx,0,xx,300,mint,2,'none','7 6')+curve([u,h,k],blue,4,'')+handle(xx,yy)
   const dx=h>0?-75:75,dy=k<=-2?-29:k===-1?-46:36
   axes(xx+dx,yy+dy,49,19)
   s+=box(xx+dx-49,yy+dy-18,98,36,blue,11)+tx(xx+dx,yy+dy+7,'('+F(h)+', '+F(k)+')','white')
  }
 }else if(key==='pythagoras'){
  let l=230,u=l*a/(a+b),r=l-u
  s+='<g transform="translate(125 35)">'+box(0,0,l,l,'#ffffff',0)
  for(let i=0;i<4;i++)s+=`<g transform="rotate(${90*i} 115 115)">${poly([[0,0],[u,0],[0,r]],i%2?'#a8eadd':'#cddfff',ink,2)+path('M0 10H10V0',ink,1.5)}</g>`
  if(stage>0)s+=poly([[u,0],[l,u],[r,l],[0,r]],'#2460df',blue,2)+tx(115,123,stage===1?'c²':'c² = '+(a*a+b*b),'white',24)
  s+=tx(u/2, -10,'a',blue)+tx(u+r/2,-10,'b',mint)+tx(-17,r/2+6,'b',mint)+tx(-17,r+u/2+6,'a',blue)+'</g>'
 }else if(key==='trig'){
  let x=b*Math.cos(a*deg)*23,y=b*Math.sin(a*deg)*23,ox=215-x/2,oy=157+y/2
  s+=`<g transform="translate(${ox} ${oy})">`+poly([[0,0],[x,0],[x,-y]],'#dae9ff',blue,3)+path('M'+(x-10)+' 0v-10h10',ink,2)
  if(stage>0)s+=line(x,0,x,-y,mint,4)+line(0,0,x,0,gold,4)
  let r=Math.min(35,x*.58)
  s+=path('M0 0H'+r+' A'+r+' '+r+' 0 0 0 '+pt(r*Math.cos(a*deg),-r*Math.sin(a*deg))+'Z',lav,1.8,'#ded6ff')
  s+=tx(-12,6,a+'°',lav,20,'end')+tx(x/2-14,-y/2-13,'c = '+b,blue,19,'end')
  if(stage>0)s+=tx(x+12,-y/2+5,F(y/23),mint,20,'start')+tx(x/2,27,F(x/23),gold)
  s+='</g>'
 }else if(key==='circle'||key==='sector'){
  const circle=key==='circle',r=circle?112:11*b
  const point=(d,r1=r)=>[240+Math.cos(d*deg)*r1,150+Math.sin(d*deg)*r1]
  const tag=(d,name)=>tx(...point(d,r+21).map((v,i)=>v+6*i),name)
  let u=circle?-90-a/2:-90,w=u+a,A=point(u),B=point(w)
  const arc='M'+A+' A'+r+' '+r+' 0 '+(a>180?1:0)+' 1 '+B
  s+=dot(240,150,r,'#87a2cd','#fff',2.5)+path(arc+' L240 150Z',blue,2.7,'#c4ddff')+path(arc,blue,5)
  if(circle){
   const P=point(90+b),D=point(-90+b)
   if(stage===1)s+=line(...P,...D,gold,2.8,'none','6 4')+tx(...point(-90+b,81),'D',gold,18)
   s+=line(...A,...P,mint,3)+line(...B,...P,mint,3)+dot(...P,5,mint,mint)+tag(90+b,'P')+tag(u,'A')+tag(w,'B')
   if(stage>0)s+=path('M'+point(u,30)+' A30 30 0 0 1 '+point(w,30),blue,3)
   if(stage===2){
    const direction=X=>Math.atan2(X[1]-P[1],X[0]-P[0])
    let g=direction(A),h=direction(B),l=Math.min(34,.37*Math.min(...[A,B].map(z=>Math.hypot(z[0]-P[0],z[1]-P[1]))))
    s+=path('M'+pt(P[0]+l*Math.cos(g),P[1]+l*Math.sin(g))+' A'+l+' '+l+' 0 0 1 '+pt(P[0]+l*Math.cos(h),P[1]+l*Math.sin(h)),mint,3)
   }
   s+=dot(240,150,4,ink,ink)+tx(240,173,'O')
  }else{
   s+=dot(240,150,3,ink,ink)+tx(230,150-r/2+6,'r',ink,19,'end')
   if(stage===2)s+=line(240,150,...A,mint,4)+line(240,150,...B,mint,4)
  }
 }else if(key==='scale'){
  const cube=(x,y,z,n)=>{
   const p=(u,v,h)=>[x+(u-v)*z*.85,y+(u+v)*z*.4+h*z]
   let res=''
   for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    res+=poly([p(i,j,0),p(i+1,j,0),p(i+1,j+1,0),p(i,j+1,0)],'#b9dcff','white',1.6)
    res+=poly([p(n,i,j),p(n,i+1,j),p(n,i+1,j+1),p(n,i,j+1)],'#1d55d1','white',1.6)
    res+=poly([p(i,n,j),p(i+1,n,j),p(i+1,n,j+1),p(i,n,j+1)],'#4187fa','white',1.6)
   }
   return res
  }
  let k=8.75*b
  s+=cube(110,224-k*1.8,k,1)+cube(330,224-k*a*1.8,k*a/(stage===0?1:a),stage===0?1:a)+tx(110,261,'s = '+b)+tx(330,261,'ks = '+a*b)
 }else if(key==='chance'){
  const n=a+b
  for(let i=0;i<n;i++)s+=dot(240+(i-(n-1)/2)*31,28,12,'#fff',i<a?blue:'#ef991d',2)+tx(240+(i-(n-1)/2)*31,33,i<a?'B':'O',i<a?'white':ink,14)
  const arm=(x,y,X,Y,label,active=false)=>{
   const col=active?blue:'#7588a4'
   return line(x,y,X,Y,col,active?4:2)+box((x+X)/2-33,(y+Y)/2-15,66,30,'#fff',8)+tx((x+X)/2,(y+Y)/2+7,label,col)
  }
  s+=arm(40,165,219,102,a+'/'+n,true)+arm(40,165,219,228,b+'/'+n)
  if(stage>0){
   for(let i=0;i<4;i++){
    const y=71+63*i
    s+=arm(219,i<2?102:228,390,y,[a-1,b,a,b-1][i]+'/'+(n-1),i===0)+tx(427,y+7,['BB','BO','OB','OO'][i],i?ink:blue)
   }
  }
  for(let i=0;i<2;i++)s+=dot(219,102+126*i,18,'white',i?'#ef991d':blue)+tx(219,109+126*i,i?'O':'B',i?ink:'white')
 }else{
  const growth=key==='growth',mean=key==='mean'
  const nums=growth?Array.from({length:b+1},(_,i)=>1000*(1+a/100)**i):mean?[1,2,3,b,b,5,a]:Array.from({length:c},(_,i)=>a*b**i)
  const max=growth?4200:mean?30:Math.max(...nums),Y=x=>245-200*x/max
  s+=line(24,245,458,245,ink,2)
  if(growth){
   const X=i=>35+41*i
   for(let y=1000;y<=4000;y+=1000)s+=line(35,Y(y),445,Y(y),'#b8cbe6',1)+tx(35,Y(y)-8,y,ink,15,'start')
   if(stage===2)s+=line(X(0),Y(1000),X(b),Y(1000+10*a*b),gold,3,'none','5 6')
   if(stage===0)nums.splice(2)
   s+=path('M'+nums.map((x,i)=>pt(X(i),Y(x))).join(' L'),blue,3)
   nums.forEach((x,i)=>{s+=dot(X(i),Y(x),5,blue)+tx(X(i),273,i)})
  }else{
   const w=402/nums.length
   nums.forEach((x,i)=>{
    let X=39+(i+.5)*w,h=Math.max(.6,245-Y(x))
    s+=box(X-.34*w,245-h,.68*w,h,mean&&i===3?mint:i===nums.length-1?blue:'#8eb9ff',3)
    if(!mean&&stage===0&&i>0)s+=box(X-.34*w,245-h,.68*w,h,'#dbe7f8',3)
    s+=tx(X,230-h,F(x),ink,nums.length===8?16:19)+tx(X,273,i+1,'#577294',17)
   })
   if(!mean&&stage===1)s+=tx(240,16,'r = '+b,mint,16)
   if(mean&&stage>0)s=line(25,Y((11+a+2*b)/7),455,Y((11+a+2*b)/7),gold,2.4,'none','6 6')+s
  }
 }
 return `<svg aria-hidden="true" viewBox="0 0 480 300" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">${s}</svg>`
}
