'use strict'
const Hub21=(()=>{
 const groups=[
 ['練習與探索','Practice & explore'],['溫習與備試','Revision & exams'],['進度與報告','Progress & reports'],['教學與家校','Teaching & families']]
 // id, group, glyph, Chinese, English, path, optional keywords
 const items=[
 ['p1',0,'FileText','卷一長題目','Paper 1','practice.html?paper=1','lq 長題'],
 ['p2',0,'SquareCheckBig','卷二選擇題','Paper 2','practice.html?paper=2','mc mcq 選擇題'],
 ['smart',0,'WandSparkles','智能練習','Smart practice','smart.html','個人化 弱項 adaptive'],
 ['geo',0,'Cube','3D 幾何研習室','3D Geometry Lab','geometry/index.html','立體 三角學 trigonometry'],
 ['centres',0,'Shapes','三角形的中心','Triangle centres','geometry/centres.html','幾何 重心 垂心 外心 內心 centers 3d'],
 ['concepts',0,'Sigma','公式與概念實驗室','Formula lab','concepts.html','concept'],
 ['tutor',0,'GraduationCap','智能解題導師','Smart tutor','tutor.html','提示 hints'],
 ['adventure',0,'Sparkles','學習冒險','Learning adventure','adventure.html','遊戲 game'],
 ['notes',1,'BookOpen','分課題筆記','Topic notes','revision/index.html','revision'],
 ['mistakes',1,'BookMarked','智能錯題簿','Mistake notebook','mistakes.html','錯題集 corrections'],
 ['retest',1,'RefreshCw','重測清單','Retest queue','progress.html#retest','retry 重做'],
 ['saved',1,'Bookmark','收藏題目','Saved questions','progress.html#saved','bookmark'],
 ['planner',1,'CalendarDays','溫習計劃','Study planner','planner.html','revision'],
 ['prep',1,'Clock3','智能備試中心','Exam preparation','prep.html','倒數 衝刺 countdown'],
 ['exam',1,'FileCheck2','考試中心','Exam centre','exam.html','mock timed 模擬試 限時'],
 ['bank1',1,'Files','卷一 PDF · 公開題庫','Paper 1 PDF · Live bank','https://davidkamfu-star.github.io/ch6/math-bank/bank.html','匯出 export'],
 ['bank2',1,'Files','卷二 PDF 題庫','Paper 2 PDF bank','paper2/index.html','匯出 export'],
 ['help',2,'CircleHelp','使用指南','User guide','guide/index.html','help 教學 faq 操作 入門 家長 導覽 tour'],
 ['home',2,'Home','學習首頁','Student home','index.html?mode=student','dashboard 學生'],
 ['progress',2,'History','學習紀錄','Progress','progress.html','備份 還原 backup restore'],
 ['diagnosis',2,'ScanSearch','學習診斷中心','Diagnostics','diagnosis.html','弱項 分析 diagnostic'],
 ['report',2,'ChartNoAxesColumn','個人學習分析報告','My performance report','report.html','成績 pdf'],
 ['myfamily',2,'NotebookPen','我的家長月報','My family update','family.html?mine=1','家長 溝通 parent'],
 ['teach',3,'Home','教師首頁','Teacher home','index.html?mode=teacher','dashboard'],
 ['classroom',3,'GraduationCap','教師管理中心','Teacher dashboard','classroom.html','班級 學生 跟進 class roster 學習分析報告 report'],
 ['assignments',3,'ClipboardList','智能功課管理','Assignments','assignments.html','作業 homework'],
 ['builder',3,'FilePlus2','教師組卷','Paper builder','teacher.html','試卷生成 pdf worksheet'],
 ['family',3,'NotebookPen','家長及教師溝通','Parent communication','family.html','家校通訊 月報 family message']
 ].map(([id,g,icon,zh,en,file,extra=''])=>({id,g,icon,zh,en,file,extra}))
 const by=Object.fromEntries(items.map(x=>[x.id,x]))
 const defaults={student:['smart','mistakes','planner','tutor'],teacher:['classroom','assignments','builder','family']}
 const key='math.hub.mode.v21',pinKey=m=>'math.hub.shortcuts.v21.'+m
 function mode(search){
  const requested=new URLSearchParams(search).get('mode')
  if(Object.hasOwn(defaults,requested)){
   try{localStorage.setItem(key,requested)}catch{}
   return requested
  }
  try{if(localStorage.getItem(key)==='teacher')return 'teacher'}catch{}
  return 'student'
 }
 function pins(m){
  try{
   const saved=JSON.parse(localStorage.getItem(pinKey(m)))
   if(Array.isArray(saved)&&saved.length<=4&&new Set(saved).size===saved.length&&saved.every(id=>typeof id==='string'&&Object.hasOwn(by,id)))return saved
  }catch{}
  return [...defaults[m]]
 }
 function link(item,lang,base='',demo=false){
  const [f,hash]=item.file.split('#')
  return (/^https:/.test(f)?'':base)+f+(f.includes('?')?'&':'?')+'lang='+lang+
    (demo&&['teach','classroom','assignments','family'].includes(item.id)?'&demo=1':'')+(hash?'#'+hash:'')
 }
 const norm=v=>String(v).normalize('NFKC').toLowerCase().replace(/centers/g,'centres').replace(/三維/g,'3d').replace(/\s+/g,' ').trim()
 function catalogue({rows,topics,geo,labs}){
  const all=items.map(x=>({...x,kind:'tools'}))
  for(const [k,[zh,en]] of Object.entries(topics))if(k.includes('-'))all.push({kind:'notes',icon:'BookOpen',zh,en,extra:k+' 筆記 topic notes',file:'revision/index.html#'+k,band:k.split('-')[0]})
  function q(id,zh,en,p,geometry,extra){
   const parts=id.split('-'),num=Number(parts.pop()),year=Number(parts.pop()),band=parts[0]||''
   all.push({kind:geometry?'3d':'p'+p,p,num,year,band,zh,en,icon:geometry?'Cube':p===1?'FileText':'SquareCheckBig',
    extra:extra+' '+band+' '+year+' Q'+num+' 卷'+(p===1?'一 長題目 paper 1 lq':'二 選擇題 paper 2 mc mcq'),
    file:geometry?'geometry/classroom.html?q='+id:'practice.html?paper='+p+'&item='+id})
  }
  for(const [id,zh,en,p,c] of geo)q(id,zh,en,p,true,'3d 幾何 geometry '+(c?'三角形中心 三角形的中心 triangle centres':'立體三角學 trigonometry'))
  for(const [id,k,zh,en] of rows)q(id,zh,en,/^[AB]/.test(id)?1:2,false,topics[k].join(' '))
  for(const [k,zh,en] of labs)all.push({icon:'Sigma',kind:'labs',zh,en,file:'concepts.html?lab='+k,extra:'公式 實驗室 formula concept lab '+k})
  return all.map(x=>({...x,hay:norm([x.zh,x.en,x.extra].join(' '))}))
 }
 function find(index,value,kind='all',role='student'){
  const tokens=norm(value).replace(/([aA][12]|[bB])-(20\d\d)-(\d{1,2})\b/g,' $1 $2 q$3 ').replace(/(?:dse|hkdse)\s*(?=20\d\d)/g,' ').replace(/(20\d\d)\s*年?/g,' $1 ').replace(/(?:paper\s*|卷\s*|\bp\s*)([一二12])/g,(_,p)=>' p'+('一1'.includes(p)?1:2)+' ')
    .replace(/(?:第\s*|question\s*|q\s*|#\s*)(\d{1,2})\s*題?/g,' q$1 ').replace(/(\d{1,2})題/g,' q$1 ').split(/[\s,.:/-]+/).filter(Boolean)
  const results=index.filter(x=>(kind==='all'||kind===x.kind)&&tokens.every(w=>{
   if(/^(?:hkdse|dse)$/.test(w))return !!x.year
   if(/^q?\d{1,2}$/.test(w))return x.num===Number(w.replace('q',''))
   if(/^p[12]$/.test(w))return x.p===Number(w[1])||x.id===w||x.id==='bank'+w[1]
   if(/^(a1|a2|b)$/.test(w))return x.band?.toLowerCase()===w
   if(/^(mcq?|lq)$/.test(w))return x.p===(w[0]==='m'?2:1)||x.id===(w[0]==='m'?'p2':'p1')
   return x.hay.includes(w)
  }))
  const rank=x=>x.kind==='tools'?(role==='teacher'&&x.g===3?-1:0):x.kind==='notes'?1:x.kind==='labs'?2:3
  return results.sort((a,b)=>rank(a)-rank(b)||(b.year||0)-(a.year||0)||(a.num||0)-(b.num||0)||Number(a.kind==='3d')-Number(b.kind==='3d'))
 }
 return {groups,items,by,defaults,mode,pins,pinKey,link,catalogue,find}
})()
