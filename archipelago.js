import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js').then(T=>{
 const sky=document.getElementById('sky'),pins=[...document.querySelectorAll('#pins button')],renderer=new T.WebGLRenderer({alpha:true,antialias:true});
 const canvas=renderer.domElement,scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,2000);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));cam.position.z=1000;
 scene.add(new T.HemisphereLight(0xffffff,0xb2bfff,1.95));const lamp=new T.DirectionalLight(0xfff6da,2.15);lamp.position.set(-4,7,5);scene.add(lamp);
 const materials=new Map();
 function part(g,shape,color,x,y,z){
 if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,flatShading:true}));
 let m=new T.Mesh(shape,materials.get(color));m.position.set(x,y,z);g.add(m);return m
 }
 const islands=pins.map((pin,i)=>{
 const root=new T.Group(),g=new T.Group();scene.add(root);root.add(g);g.rotation.x=.40;
 const hue=pin.style.getPropertyValue('--hue');
 const tower=(x,z,r,s,h,y,c,n=8)=>part(g,new T.CylinderGeometry(r,s,h,n),c,x,y+h/2,z);
 tower(0,0,1,.28,.64,-.75,0x795278,10);tower(0,0,1.04,1,.16,-.12,hue,10);tower(0,0,.95,1.04,.08,.04,i===7?0x663c57:0x74d8ae,10);
 const white=0xfff5dd;
 if(i===0||i===7){tower(0,0,.21,.79,.85,.1,i?0x7e464a:0x889cce);tower(0,0,.14,.36,.2,.77,i?0xff6125:white)}
 else if(i===1||i===5){for(let j=0;j<3;j++)part(g,new T.TorusGeometry(.58,.052,6,24),j?hue:white,0,.65,0).rotation.set(.6*j,.95*j,.8*j);part(g,new T.IcosahedronGeometry(.24),0xfd8444,0,.65,0)}
 else if(i===3){for(let j=-1;j<=1;j++){tower(j*.5,0,.08,.1,.65,.1,0x8f5641);tower(j*.5,0,0,.46,.83,.42-j*j*.2,0x0f9871)}}
 else if(i===8){part(g,new T.TorusGeometry(.64,.16,8,24),0x4c5383,0,.22,0).rotation.x=1.57;tower(.65,0,.09,.09,.66,.2,white);part(g,new T.BoxGeometry(.5,.28,.05),hue,.45,.84,0)}
 else if(i===9){for(let k=0;k<4;k++)tower(0,0,.72-k*.15,.88-k*.15,.22,.11+k*.22,k%2?hue:white,4)}
 else if(i===10){tower(0,0,.17,.72,.66,.1,0xbb8bf7);tower(0,0,.17,.17,.45,.76,white);tower(0,0,.23,.23,.1,1.18,hue)}
 else for(let j=-1;j<=1;j++){let h=(j?.57:.94);tower(.5*j,0,.24,.3,h,.1,white,i===6?4:8);tower(.5*j,0,i===4?.26:0,.34,i===4?.12:.39,h+.1,hue,6)}
 for(let j=0;j<3;j++)part(g,new T.OctahedronGeometry(.15),j?0xffdb52:hue,.4*j-.45,.25,.68);
 return root});
 let selected=1,scale=1,frame;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(t=0){
 cancelAnimationFrame(frame);if(!sky.clientWidth||document.hidden)return;
 islands.forEach((g,i)=>{g.rotation.y=i*.61+(i===selected&&!reduced.matches?t*.00048:0);g.scale.setScalar(scale*(i===selected?1.14:1))});
 renderer.render(scene,cam);if(!reduced.matches)frame=requestAnimationFrame(draw)
 }
 function fit(){
 let w=sky.clientWidth,h=sky.clientHeight;if(!w||!h)return;
 let cols=w<600?3:4,rows=12/cols;
 renderer.setSize(w,h,false);Object.assign(cam,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});cam.updateProjectionMatrix();scale=Math.min(w/cols*.36,h/rows*.34);
 islands.forEach((g,i)=>g.position.set(((i%cols+.5)/cols-.5)*w,(.5-(Math.floor(i/cols)+.63)/rows)*h,0));
 draw()
 }
 window.focusIsland=i=>{selected=i;draw()};
 sky.onclick=e=>{if(e.target.id!=='pins')return;let r=sky.getBoundingClientRect(),c=r.width<600?3:4;
 pins[Math.floor((e.clientY-r.top)/r.height*(12/c))*c+Math.floor((e.clientX-r.left)/r.width*c)]?.click()};
 sky.prepend(canvas);sky.classList.add('ready');new ResizeObserver(fit).observe(sky);document.addEventListener('visibilitychange',fit);reduced.onchange=fit;fit()
}).catch(()=>{});