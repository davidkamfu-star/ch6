/* Pure Euclidean calculations in diagram units. Positive y points down. */
const Geometry = (()=>{
 const presets=[
  [[-1.95,-3.88],[-5.6,3],[5.6,3]],
  [[-1,-2],[-5,3],[5.25,3]],
  [[-2.35,-1],[-5.6,2.8],[5.6,2.8]],
  [[0,-2.2],[-4.6,3],[4.6,3]],
  [[0,2.9-5*Math.sqrt(3)],[-5,2.9],[5,2.9]]
 ]
 const add=([x,y],[u,v])=>[x+u,y+v], sub=([x,y],[u,v])=>[x-u,y-v]
 const mul=([x,y],k)=>[x*k,y*k],dot=([x,y],[u,v])=>x*u+y*v
 const cross=([x,y],[u,v])=>x*v-y*u
 const len=p=>Math.hypot(...p),dist=(a,b)=>len(sub(a,b)),unit=p=>mul(p,1/(len(p)||1))
 const lerp=(a,b,t)=>add(a,mul(sub(b,a),t))
 function foot(p,a,b){
  const d=sub(b,a)
  return add(a,mul(d,dot(sub(p,a),d)/dot(d,d)))
 }
 function calc(v){
  const [A,B,C]=v, u=sub(B,A),w=sub(C,A),z=cross(u,w)
  if(!Number.isFinite(z)||Math.abs(z)<1e-6)return null
  const sides=v.map((_,i)=>[v[(i+1)%3],v[(i+2)%3]])
  const lengths=sides.map(([p,q])=>dist(p,q))
  const angles=v.map((p,i)=>Math.atan2(Math.abs(z),dot(sub(sides[i][0],p),sub(sides[i][1],p)))*180/Math.PI)
  const max=Math.max(...angles),right=angles.findIndex(a=>Math.abs(a-90)<1e-7)
  const kind=right>=0?1:max>90?2:0
  const equal=(p,q)=>Math.abs(p-q)<1e-7
  const eq=lengths.filter((l,i)=>equal(l,lengths[(i+1)%3])).length
  const O=add(A,mul([w[1]*dot(u,u)-u[1]*dot(w,w),u[0]*dot(w,w)-w[0]*dot(u,u)],1/(2*z)))
  const G=mul(add(A,add(B,C)),1/3), H=sub(mul(G,3),mul(O,2))
  const per=lengths.reduce((s,x)=>s+x,0)
  const I=mul(v.map((p,i)=>mul(p,lengths[i])).reduce(add),1/per)
  const M=sides.map(([p,q])=>lerp(p,q,.5))
  const F=sides.map(([p,q],i)=>foot(v[i],p,q)),T=sides.map(([p,q])=>foot(I,p,q))
  const D=sides.map(([p,q],i)=>lerp(p,q,lengths[(i+2)%3]/(lengths[(i+1)%3]+lengths[(i+2)%3])))
  return {v,sides,lengths,angles,max,right,kind,eq,O,I,G,H,M,F,T,D,R:dist(A,O),r:Math.abs(z)/per,area:Math.abs(z)/2,per,z}
 }
 function allowed(g){
  return !!g && Math.min(...g.lengths)>=1.65 && Math.max(...g.lengths)<=18 && Math.min(...g.angles)>=14 && g.max<=137
 }
 function location(g,key){
  if(key==='I'||key==='G')return 0
  return g.kind===1?(key==='O'?1:2):g.kind===0?0:3
 }
 return {presets,add,sub,mul,dot,cross,len,dist,unit,lerp,foot,calc,allowed,location}
})()

