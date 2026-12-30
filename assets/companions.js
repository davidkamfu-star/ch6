(()=>{
'use strict';
const key='cf-companions-v1';
const pets=[
 {name:'Dew',species:'Water otter',skill:'Tidal mist',topic:'Acids and bases',chapter:4,path:'acids-and-bases.html?q=61',scene:'temple',colour:'#0878bc',values:[3,5,7,9],
 effect:n=>'Slow all slimes by 50% for '+n+' seconds, including new arrivals.'},
 {name:'Volt',species:'Spark lynx',skill:'Chain lightning',topic:'Redox and cells',chapter:7,path:'redox-reactions-cells-electrolysis.html?q=36',scene:'observatory',colour:'#9b4c00',values:[1,2,3,4],
 effect:n=>'Hit every slime on the field for '+n+' damage.'},
 {name:'Jade',species:'Crystal turtle',skill:'Crystal guard',topic:'Metals and corrosion',chapter:3,path:'metals.html?q=46',scene:'glasshouse',colour:'#00745b',values:[15,25,40,55],
 effect:n=>'Block up to '+n+' damage from the next breach that gets past your shield.'}
];
const forms=['Young','Scout','Guardian','Astral'];
const image=(i,lv)=>lv===3?'assets/astral-'+i+'.webp':'assets/companion-'+i+'-'+lv+'.webp';
const fresh=()=>({active:null,selected:0,training:pets.map(()=>Array.from({length:6},()=>[]))});
function read(){
 const raw=localStorage.getItem(key);
 if(raw==null)return fresh();
 const s=JSON.parse(raw),id=x=>Number.isInteger(x)&&x>=0&&x<3;
 if(!id(s?.selected)||!(s.active===null||id(s.active))||!Array.isArray(s.training)||s.training.length!==3||
  !s.training.every(row=>Array.isArray(row)&&row.length===6&&row.every((a,j)=>Array.isArray(a)&&a.every(id)&&
    new Set(a).size===a.length&&(!a.length||!j||solved(row[j-1]))&&(!a.includes(0)||solved(a)))))throw Error('Invalid pet save');
 return s;
}
const solved=a=>a.at(-1)===0;
const count=(s,i)=>s.training[i].filter(solved).length;
const independent=(s,i)=>s.training[i].filter(a=>a.length===1&&solved(a)).length;
const teams=[[3,0,9,10],[6,7,8,1],[2,11,5,4]];
function stars(i,record){
 try{
  const list=(record||JSON.parse(localStorage.getItem('cf-arena-v1')))?.stars;
  return Array.isArray(list)?teams[i].filter(t=>list.includes(t)).length:0;
 }catch{return 0}
}
const stage=(s,i,record)=>count(s,i)===6&&stars(i,record)>=3?3:Math.floor(count(s,i)/3);
function train(s,i,j,p){
 if(!Number.isInteger(i)||!pets[i]||![0,1,2].includes(p)||j>=6||j!==count(s,i))return false;
 const a=s.training[i][j];
 if(a.includes(p))return false;
 a.push(p);return true;
}
function partner(s){
 if(s.active===null)return null;
 const i=s.active,p=pets[i],lv=stage(s,i),value=p.values[lv];
 return {i,lv,name:p.name,skill:p.skill,value,description:p.effect(value),src:image(i,lv)};
}
function current(){try{return partner(read())}catch{return null}}
// Use an independent charge for each wave. Player shields resolve before Jade.
function charge(){return {used:false,mist:0,guard:0}}
function cast(p,a,mobs,hit){
 if(!p||a.used||!mobs.length)return false;
 a.used=true;
 if(p.i===0)a.mist=p.value;
 if(p.i===1)for(const m of [...mobs])hit(m,p.value);
 if(p.i===2)a.guard=p.value;
 return true;
}
function breach(a,damage){
 const blocked=Math.min(damage,a.guard);a.guard=0;
 return damage-blocked;
}
window.Companions={key,teams,stars,pets,forms,image,fresh,read,solved,count,independent,stage,train,partner,current,charge,cast,breach};
})();
