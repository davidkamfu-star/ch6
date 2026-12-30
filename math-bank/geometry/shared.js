const records=(()=>{
 const index='geometry.lab.phase5',legacy='geometry.lab.preview.2025-40.v1'
 let local=true,r={},p={}
 function read(key){try{return JSON.parse(localStorage.getItem(key))||{}}catch{local=false;return {}}}
 function load(){if(!local)return;r=read(index);p=read(legacy);r.rows??={};p.stars??=[]}
 function persist(){try{localStorage.setItem(index,JSON.stringify(r));localStorage.setItem(legacy,JSON.stringify(p))}catch{local=false}}
 load()
 return {get row(){return r.rows},get last(){return r.last},get local(){return local},load,starred:k=>p.stars.includes(k),
 star(k){load();p.stars=p.stars.includes(k)?p.stars.filter(i=>i!==k):[...p.stars,k];persist()},
 update(k,info){load();r.rows[k]={...r.rows[k],...info};r.last=k;persist()}}
})()
const names5={angle:['線面角與仰角','Line–plane angles'],fold:['摺疊與傾斜','Folding and tilting'],dihedral:['二面角','Dihedral angles'],projection:['正投影','Projections'],prism:['棱柱與截面','Prisms and sections'],solid:['體積','Volume'],circ:['外心','Circumcentre'],mixed:['四心比較','Multiple centres'],ortho:['垂心','Orthocentre'],in:['內心','Incentre']}
const level5=[null,['基礎','Foundation'],['進階','Core'],['挑戰','Challenge']]
function icon5(k){
 const a={save:'M6 3h12v18l-6-4-6 4z',arrow:'M4 12h15m-6-6 6 6-6 6',play:'M7 4l12 8-12 8z',book:'M12 20V6Q7 3 2 5v14q4-2 10 1 6-3 10-1V5q-5-2-10 1',practice:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',cube:'M12 2L2 7v10l10 5 10-5V7L12 2zm0 20V12l10-5M2 7l10 5',tri:'M12 3 2 21h20L12 3zm0 0v18m-2-3h2',exam:'M5 4h14v17H5zM9 3h6v3H9zM8 11h8m-8 5h5',compare:'M12 3v18M4 5h4v14H4zm12 0h4v14h-4z',search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14',again:'M4 10a8 8 0 1 1 2 8M4 4v6h6',light:'M9 21h6M9 17C9 13 5 14 5 9a7 7 0 1 1 14 0c0 5-4 4-4 8Z'}
 return `<svg class="i5" width="20" height="20" viewBox="0 0 24 24" stroke-width="1.85" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${a[k]}"/></svg>`
}
