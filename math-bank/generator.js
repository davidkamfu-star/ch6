// Find attainable mark totals by section for fixed question counts.
function suggest(pool,counts,goal){
 const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 let totals=new Map([[0,[]]])
 for(const [sec,num] of Object.entries(counts)){
 const items=shuffle(pool.filter(q=>sec==='all'||q.section===sec))
 const n=Math.min(items.length,num)
 if(n===0)continue
 if(!goal||n===items.length){totals=new Map([...totals].map(([k,r])=>[k+sum(items.slice(0,n)),r.concat(items.slice(0,n))]));continue}
 const dp=Array.from({length:n+1},()=>new Map());dp[0].set(0,null)
 for(const q of items)for(let i=n;i>0;i--)for(const [m,prev] of dp[i-1]){
 const value=m+q.marks
 if(!dp[i].has(value))dp[i].set(value,{prev,q})
 }
 const next=new Map()
 for(const [m,tail] of dp[n]){
 const added=[];for(let p=tail;p;p=p.prev)added.push(p.q)
 for(const [k,rows] of totals)if(!next.has(k+m))next.set(k+m,rows.concat(added))
 }
 totals=next
 }
 return [...totals].sort((a,b)=>Math.abs(a[0]-goal)-Math.abs(b[0]-goal))[0][1]
}
if(typeof module!=='undefined')module.exports=suggest
