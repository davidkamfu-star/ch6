(()=>{
 const key='cf-jungle-v1';
 const topics=['Litmus tests','Balancing neutralisation','Acid–alkali amounts','Diprotic acids','Titration curves','Concentration from a titre'];
 const tips=[
 'An acid turns blue litmus red. An alkali turns red litmus blue. A neutral sample leaves both unchanged.',
 'H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O. Balance K first, then H and O.',
 'HCl + NaOH → NaCl + H₂O. Use n = cV: 20.0 × 0.100 = 2.00 mmol. Divide by 0.200 mmol cm⁻³ to get 10.0 cm³.',
 'Each H₂SO₄ needs two NaOH. For 2.00 mmol H₂SO₄, supply 4.00 mmol OH⁻: 20.0 cm³ of 0.200 mol dm⁻³ NaOH.',
 'For strong HCl and NaOH at 25 °C the steep rise crosses pH 7 at 25.0 cm³. Read the volume, not half the plotted range.',
 '2.50 mmol NaOH neutralises 1.25 mmol H₂SO₄. Divide by 25.0 cm³: 0.0500 mol dm⁻³. For the same titre and sample volume, HCl would need 0.100 mol dm⁻³.'
 ];
 const read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
 const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const independent=r=>r?.ok&&!r.hint&&!r.errors;
 function report(s){
  const good=[],review=[],actions=[];
  topics.forEach((name,i)=>{
   const r=s.records?.[i];if(!r||(!r.first&&!r.hint))return;
   if(independent(r))good.push(name);
   else{
    review.push('<p><b>'+name+'</b> · '+(r.first?'You chose “'+esc(r.first)+'”. ':'')+(r.hint?'Hint used. ':'')+(r.ok?'Corrected.':'In progress.')+'</p><p>'+tips[i]+'</p>');
    actions.push(i)
   }
  });
  const focus=actions[0]??Math.min(s.wave||0,5);
  return '<h3>1 · What you mastered</h3><p>'+(good.length?'Correct independently: '+good.join(' · '):'No independent first answers recorded yet.')+'</p><h3>2 · What to strengthen</h3>'+(review.join('')||(s.won?'<p>Try the calculation again without the graph.</p>':'<p>No mistakes recorded so far.</p>'))+'<h3>3 · What to practise next</h3><p>Topic IV · '+topics[focus]+'. '+['Predict both litmus results before testing.','Count atoms on both sides before checking.','Convert the titre to mmol, then use the mole ratio.','Compare equal amounts of HCl and H₂SO₄.','Mark the centre of the steep rise before reading the x-axis.','Calculate moles of acid before dividing by its volume.'][focus]+'</p><a href="jungle.html?review='+focus+'">Retry this skill</a> <a href="revision-notes.html?topic=4">Topic IV notes</a> <a href="acids-and-bases.html">Exam practice</a>'
 }
 window.Guardian={read,key,report,independent,topics,tips};
 const node=document.getElementById('jungleReport'),s=read();
 if(node&&s.records?.length){
  node.hidden=false;node.innerHTML='<h2>Acid Jungle · '+(s.won?'Jungle Guardian':'In progress')+'</h2>'+report(s)+'<p><a href="jungle.html">Return to the lab</a> · <a href="world-map.html">World map</a></p>'
 }
})();
