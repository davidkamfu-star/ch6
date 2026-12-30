// Run from the root of the Hub after changing a trusted question bank.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.existsSync('dist/planet-earth.html')?'dist/':'';
const read=p=>fs.readFileSync(source+p,'utf8');
const banks=[...read("practice-ux.js").matchAll(/\['([\w-]+.html)','([^']+)',(\d+)\]/g)].map(m=>[m[1],m[2],+m[3]]);
assert.equal(banks.length,12);
const sets=banks.map(([path,key,total],i)=>{
 const html=read(path), ctx=vm.createContext({window:{}});
 for(const m of html.matchAll(/<script src="(topic[\w-]+\.js)[^"]*"/g))vm.runInContext(read(m[1]),ctx,{timeout:2000});
 const data=html.split('<script>').pop().split(/(?:const |,)key\s*=/)[0];
 const q=vm.runInContext(data+';typeof questions==="undefined"?qs:questions',ctx,{timeout:1500});
 assert.equal(q.length,total,path);
 return {path,key,total,name:html.match(/<h1>(.*?)<\/h1>/)[1].replaceAll('&amp;','&'),q}
});

const groups={
 1:[[3,'Separation methods'],[4,'Hazard pictograms'],[6,'Flame and water tests'],[11,'Limestone and the lime cycle'],[14,'Identifying solids']],
 2:[[5,'Atoms and isotopes'],[7,'Groups and electron arrangement'],[9,'Subatomic particle counts'],[13,'Ions and chemical formulae'],[16,'Electrolytes and ion migration'],[20,'Electron arrangement and bonding'],[23,'Electrical conductivity'],[27,'Giant covalent structures'],[30,'Delocalised electrons'],[35,'Structure and physical properties']],
 3:[[1,'Choosing materials'],[6,'Metal extraction and decomposition'],[12,'Metal reactions'],[14,'Balancing equations'],[19,'Reactivity series'],[23,'Moles and mass percentages'],[31,'Empirical formulae'],[36,'Reacting masses'],[48,'Corrosion and protection'],[51,'Anodisation'],[52,'Particle counts'],[53,'Metal reactivity'],[54,'Water of crystallisation'],[56,'Properties of metals'],[58,'Reacting amounts']],
 4:[[1,'Collecting hydrogen'],[3,'Acid reactions'],[7,'Acids in water'],[12,'Tests and observations'],[16,'Products of acid–base reactions'],[19,'Distinguishing ions'],[21,'Acid hazards'],[22,'Solution concentration'],[27,'pH and ion concentration'],[32,'Acid strength and concentration'],[36,'Ions in solution'],[39,'Solubility and precipitation'],[45,'Preparing salts'],[48,'Identifying salts'],[55,'Reacting amounts in solution'],[56,'Reactions of carbonates'],[60,'Titration technique'],[63,'Titration calculations'],[65,'Neutralisation curves'],[66,'Preparing salts'],[67,'Neutralisation and excess reagent'],[69,'Distinguishing substances']],
 8:[[1,'Enthalpy cycles'],[7,'Endothermic and exothermic changes'],[10,'Enthalpy definitions'],[17,'Calorimetry'],[20,'Enthalpy changes'],[31,'Hess’s law'],[32,'Enthalpy of neutralisation'],[33,'Sign of ΔH']],
 10:[[3,'Concentration–time graphs'],[5,'Dynamic equilibrium'],[11,'Equilibrium constants'],[18,'Calculations with Kc'],[31,'Shifting equilibrium'],[34,'Calculations with Kc'],[36,'Shifting equilibrium'],[37,'Calculations with Kc']]
};
const clean=x=>String(x||'').replace(/<sub>(\d+)<\/sub>/gi,(_,s)=>s.replace(/\d/g,n=>'₀₁₂₃₄₅₆₇₈₉'[n])).replace(/<sup>([\d+−-]+)<\/sup>/gi,(_,s)=>s.replace(/./g,n=>'⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻'['0123456789+−-'.indexOf(n)])).replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/\s+/g,' ').trim();
function compact(x,max=235){x=clean(x);if(x.length<=max)return x;let s=x.slice(0,max),at=s.lastIndexOf('. ');return at>45?s.slice(0,at+1):s.slice(0,s.lastIndexOf(' '))+'…'}
const rows=sets.map(({q,...bank},i)=>({...bank,items:q.map((item,j)=>{
 const m=item.detailedMarking||item;
 const correct=item.answer??item.a,options=item.o||item.options;
 assert(Number.isInteger(correct)&&correct>=0&&correct<4,bank.path+':'+j);
 const skill=clean(item.strand||groups[i+1]?.find(([last])=>last>=j+1)?.[1]);assert(skill);
 const analysis=m.analysis||m.x||m.d;
 let details={};
 if(Array.isArray(analysis))for(const line of analysis){const match=clean(line).match(/^(?:Option |Graph )?([A-D])(?:[.:)–-]|\s+(?=is |ignores |incorrectly |assumes ))\s*(.+)/);if(match)details[match[1]]=compact(match[2],160)}
 const why=i===3?compact(item.w):compact(m.principle||m.k||m.why||m.w||item.explanation);
 const tip=clean(m.tip);
 return {ref:item.r||item.ref,a:correct,skill,stem:compact(item.title||item.t||item.stem||item.html,155),o:options?.map(o=>compact(o,106)),why,tip:/check every word|test every statement|each statement separately/i.test(tip)?'':compact(tip,170),details:Object.keys(details).length?details:undefined}
})}));
const out='assets/coach-index.js';
fs.writeFileSync(source+out,'window.CF_TOPICS='+JSON.stringify(rows)+';\n');
console.log(rows.map(b=>[b.total,b.items.filter(q=>!q.why).length,b.items.filter(q=>!q.tip).length,b.items.filter(q=>!q.o).length]));

