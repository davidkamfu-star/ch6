// Only a guide-owned embedded walkthrough gets throwaway, in-memory records.
// A normal top-level visit (including a copied link) uses the unmodified application.
;(()=>{
 if(window===parent||!new URLSearchParams(location.search).has('walk23'))return
 try{
  const env=parent.walkthrough23
  if(!env||env.frame!==window.frameElement)return
  for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{value:env[key]})
  window.guideSample23=true
 }catch{
  // The tour requires a same-origin frame.
 }
})()
