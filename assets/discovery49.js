(function(root){
'use strict'
const names={
 "A mixture of four gases": "四種氣體的混合物",
 "Acidic and basic oxides": "酸性與鹼性氧化物",
 "Acids and alkalis": "酸和鹼",
 "Acids, bases and ionic equations": "酸、鹽基及離子方程式",
 "Addition polymers": "加成聚合物",
 "Addition to alkenes": "烯烴的加成反應",
 "Advanced reaction kinetics": "進階反應動力學",
 "Air and pollution": "空氣與污染",
 "Air pollution": "空氣污染",
 "Analytical chemistry": "分析化學",
 "Aqueous vanadium ions": "釩的水合離子",
 "Atomic structure": "原子結構",
 "Atoms, ions and isotopes": "原子、離子及同位素",
 "Basicity and pH of tartronic acid": "羥基丙二酸的鹽基度和 pH 值",
 "Boiling points and molecular structure": "沸點與分子結構",
 "Bond and molecular polarity": "鍵與分子的極性",
 "Calorimetry": "量熱法",
 "Catalysis": "催化作用",
 "Chemical analysis": "化學分析",
 "Chemical cells": "化學電池",
 "Chemical reactions and energy": "化學反應與能量",
 "Chlorine, hydrogen and their compounds": "氯、氫及其化合物",
 "Cobalt and a change of colour": "鈷與顏色變化",
 "Combustion analysis": "燃燒分析",
 "Condensation polymers": "縮合聚合物",
 "Corrosion and protection": "腐蝕與防蝕",
 "Corrosion of metals": "金屬腐蝕",
 "Covalent bonding": "共價鍵",
 "Cracking hydrocarbons": "烴的裂解",
 "Decomposition of hydrogen peroxide": "過氧化氫的分解",
 "Dilution": "稀釋",
 "Distilling sea water": "蒸餾海水",
 "Dynamic equilibrium": "動態平衡",
 "Electrical conduction": "導電性",
 "Electrolysis": "電解",
 "Electron diagrams": "電子圖",
 "Elimination reactions": "消去反應",
 "Enthalpy changes": "焓變",
 "Equilibrium": "化學平衡",
 "Equilibrium constants": "平衡常數",
 "Equilibrium graphs": "平衡圖像",
 "Extraction of metals": "提取金屬",
 "Finding a peroxide concentration": "測定過氧化物濃度",
 "Fluorides and water": "氟化物與水",
 "Formation of a red complex": "形成紅色配合物",
 "Formulae and composition": "化學式與組成",
 "Fossil fuels": "化石燃料",
 "Free-radical substitution": "自由基取代反應",
 "From gas volume to concentration rate": "由氣體體積計算濃度變化速率",
 "Fuel cells": "燃料電池",
 "Fuels and fractions": "燃料與餾分",
 "Functional groups": "官能基",
 "Galvanic cells": "原電池",
 "Gas production in an airbag": "安全氣袋內的產氣反應",
 "Gases and mole ratios": "氣體與摩爾比",
 "Giant covalent structures": "巨型共價結構",
 "Half-equations": "半方程式",
 "Hazards and storage": "危害與貯存",
 "Heating hydrated crystals": "加熱水合晶體",
 "Hess’s law": "赫斯定律",
 "Homologous series and naming": "同系列與命名",
 "Hydrated salts": "水合鹽",
 "Hydrocarbon formulae": "烴的化學式",
 "Hydrogen bonding": "氫鍵",
 "Hydrogenation of methyl oleate": "油酸甲酯的氫化",
 "Hydrolysis": "水解",
 "Hydrolysis of an ester": "酯的水解",
 "Identifying three fluorine compounds": "鑑別三種含氟化合物",
 "Important industrial processes": "重要工業過程",
 "Important organic substances": "重要有機物",
 "Industrial processes": "工業過程",
 "Intermolecular forces": "分子間作用力",
 "Ionic and metallic bonding": "離子鍵和金屬鍵",
 "Ionic charges and formulae": "離子電荷與化學式",
 "Ionisation of 4-nitrophenol": "4-硝基苯酚的電離",
 "Isomerism": "異構現象",
 "Isotopes and properties of neon": "氖的同位素與性質",
 "Limestone and its products": "石灰石及其製品",
 "Limiting reagent": "限制反應物",
 "Metal reactivity": "金屬的反應活性",
 "Metals and dilute acids": "金屬與稀酸",
 "Metals and water": "金屬與水",
 "Molar volume": "摩爾體積",
 "Molarity and dilution": "摩爾濃度與稀釋",
 "Molarity, pH and acid–base strength": "摩爾濃度、pH 值及酸鹼強度",
 "Molecular shapes": "分子形狀",
 "Molecular shapes and viscosity": "分子形狀與黏度",
 "Monitoring reactions": "監測反應",
 "Movement of ions": "離子的移動",
 "Naming and physical properties of carbon compounds": "碳化合物的命名與物理性質",
 "Nitrogen dioxide and its dimer": "二氧化氮及其二聚體",
 "Organic conversions": "有機轉化",
 "Organic nomenclature": "有機化合物命名",
 "Organic preparations": "有機物的製備",
 "Oxidation and reduction": "氧化與還原",
 "Oxidation numbers": "氧化數",
 "Oxidation of alcohols": "醇的氧化",
 "Oxidising acids": "氧化性酸",
 "Percentage conversion of nitrogen monoxide": "一氧化氮的轉化百分率",
 "Percentage yield": "產率百分比",
 "Periodic table": "元素周期表",
 "Periodic trends": "周期性趨勢",
 "Periodicity and compounds": "周期性與化合物",
 "Planet Earth": "地球",
 "Precipitation": "沉澱",
 "Preparation and identification of gases": "氣體的製備與鑑別",
 "Properties and uses of metals": "金屬的性質與用途",
 "Rate and extent": "反應速率與反應程度",
 "Rate of reaction": "反應速率",
 "Reacting masses": "反應物的質量",
 "Reacting quantities": "反應物的份量",
 "Reactions of alkanes and alkenes": "烷烴與烯烴的反應",
 "Reactions of carbon compounds": "碳化合物的反應",
 "Reactions of metals": "金屬的反應",
 "Redox reactions": "氧化還原反應",
 "Removing carbon dioxide in space": "在太空中除去二氧化碳",
 "S1    -    Lead-acid accumulators": "鉛酸蓄電池",
 "Salt preparation": "鹽的製備",
 "Salts and neutralisation": "鹽及中和作用",
 "Separation of mixtures": "混合物的分離",
 "Separation techniques": "分離技術",
 "Shapes of molecules": "分子形狀",
 "Soaps and detergents": "肥皂及洗滌劑",
 "Solving for the equilibrium concentration": "計算平衡濃度",
 "Strength and basicity": "酸的強度與鹽基度",
 "Structural and stereoisomerism": "結構與立體異構",
 "Structure and physical properties": "結構與物理性質",
 "Structure and properties": "結構與性質",
 "Synthesis of carbon compounds": "碳化合物的合成",
 "Tests for ions": "離子的檢驗",
 "Tests for metal ions": "金屬離子的檢驗",
 "The effect of dilution on pH": "稀釋對 pH 值的影響",
 "The fading colour of manganate(VII)": "錳酸(VII)根離子褪色",
 "Transition metals": "過渡金屬",
 "Volumetric analysis": "容量分析",
 "Water and ice": "水與冰",
 "pH and ion concentrations": "pH 值與離子濃度",
 "Explanation": "解釋",
 "Experiment": "實驗",
 "Data interpretation": "數據分析",
 "Integrated": "綜合應用",
 "Mole calculation": "摩爾計算",
 "Error analysis": "誤差分析",
 "Equations": "方程式",
 "Concept": "概念",
 "Apparatus": "儀器",
 "Graph": "圖像"
}
const C=root.RevisionCore||require('./revision-core.js').RevisionCore
const unique=a=>[...new Set(a)]
const clean=s=>String(s).toLowerCase().normalize('NFKC').replace(/鹽基/g,'鹼').replace(/课题/g,'課題').replace(/[\s·,，/\\\-_.()]+/g,'')
const ofYear=(q,y)=>!y||(q.years||[q.y]).includes(+y)
const ofExam=(q,s)=>s==='Legacy'?q.s!=='HKDSE':q.s===s
const reference=(q,y)=>q.years&&y?q.n.split(/\s*\+\s*/).find(n=>n.startsWith(y+' '))||q.n:q.n
// Extracts spell subparts as Q1a and Q1(b). Ignore typography when ordering.
function sortPaper(a,b,year){
 const key=q=>reference(q,year||q.y).replace(/^\d{4}\s+/,'').replace(/[()*\s]/g,'')
 return a.s.localeCompare(b.s)||(!year&&b.y-a.y)||a.p.localeCompare(b.p)||key(a).localeCompare(key(b),'en',{numeric:true})||a.id.localeCompare(b.id,'en',{numeric:true})
}
const papers=['HKDSE','HKCEE','HKALE','Legacy']
const exams=(items,s)=>items.filter(q=>ofExam(q,s))
const years=pool=>unique(pool.flatMap(q=>q.years||q.y)).sort((a,b)=>b-a)
function parse(items,input){
 const pick=(k,values,fallback='')=>values.includes(input.get(k))?input.get(k):fallback
 const source=pick('source',papers,'HKDSE'),available=years(exams(items,source))
 const year=pick('year',['all',...available.map(String)],String(available[0]))
 const topic=+input.get('topic')
 return {source,year,paper:pick('paper',unique(exams(items,source).filter(q=>ofYear(q,year==='all'?'':year)).map(q=>q.p))),
 topic:Number.isInteger(topic)&&topic>0&&topic<=14?topic:0,
 sub:pick('sub',unique(items.map(q=>q.sub))),skill:pick('skill',unique(items.flatMap(q=>q.sk))),format:pick('format',['mc','written']),level:pick('level',['1','2','3']),
 status:pick('status',['new','retry','due','saved','done','review']),order:pick('order',['rate','hard','easy','old','recent']),
 query:(input.get('query')||'').slice(0,120),count:pick('count',['3','5','10','20','all'],'5')}
}
function params(f){
 const u=new URLSearchParams()
 for(const [k,v] of Object.entries(f))if(v&&!(k==='count'&&v==='5'))u.set(k,String(v))
 return u.toString()
}
function matches(q,terms,ctx,year){
 if(!terms)return true
 const normal=terms.trim().toLowerCase().normalize('NFKC').replace(/\bquestion\s*(\d+)/g,'q$1').replace(/第\s*(\d+)\s*題/g,'q$1').replace(/\bq\s+(\d+)/g,'q$1')
 const yearHint=normal.match(/\b(?:19|20)\d\d\b/)?.[0]||year
 const cited=q.years&&yearHint?q.n.split(/\s*\+\s*/).filter(n=>n.startsWith(yearHint+' ')).join(' + '):q.n
 const all=[q.s,q.ref||'',q.originalRef||'',q.p,cited,q.f,q.sub,names[q.sub],q.t.includes(4)?'酸鹼':'',...q.sk,...q.sk.map(x=>names[x]),...q.t.flatMap(t=>[ctx.topics[t],ctx.cn[t]])].map(clean)
 return normal.split(/\s+/).every(t=>{
  if(/^\d{4}$/.test(t))return ofYear(q,+t)
  if(/^q?\d{1,3}[a-z]*$/.test(t)){
   const num=t.replace(/^q/,'')
   if(q.years)return [...cited.replace(/[()]/g,'').matchAll(/Q\*?(\d+)([a-z]*)/gi)].some(([,n,p])=>n===num||(n+p).toLowerCase()===num)
   return q.n.toLowerCase()===num||q.n.match(/^\d+/)?.[0]===num
  }
  return all.some(v=>v.includes(clean(t)))
 })
}
function filter(items,f,state,ctx){
 const y=f.year==='all'?'':f.year
 const annual=exams(items,f.source).filter(q=>ofYear(q,y))
 const slices=annual.filter(q=>(!f.topic||q.t.includes(f.topic))&&(!f.paper||f.paper===q.p))
 const results=slices.filter(q=>{
  if(f.sub&&q.sub!==f.sub||f.skill&&!q.sk.includes(f.skill)||f.level&&q.l!==+f.level||f.format&&q.mc!==(f.format==='mc'))return false
  const s=state(q)
  if(f.status&&!({new:C.eligible(q)&&s.ok==null,done:C.eligible(q)&&s.ok!=null,retry:C.eligible(q)&&(s.ok===false||!!s.due),due:C.eligible(q)&&s.due&&s.due<=Date.now(),saved:s.star||ctx.saved?.has(q.id),review:!C.eligible(q)})[f.status])return false
  return matches(q,f.query,ctx,y)
 })
 results.sort((a,b)=>{
  const d=({hard:b.l-a.l,easy:a.l-b.l,rate:(a.r??101)-(b.r??101),old:a.y-b.y,recent:b.y-a.y})[f.order]
  return d||sortPaper(a,b,y)
 })
 const scored=C.unique(results.filter(C.eligible))
 return {annual,slices,results,scored}
}
root.Discover49={names,clean,parse,params,filter,matches,years,exams,ofYear,reference,papers}
})(typeof window==='object'?window:module.exports)
