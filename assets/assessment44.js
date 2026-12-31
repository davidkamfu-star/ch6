// Measured against the supplied 2024 book, printed pp. 44, 56–66.
// The marks column in the answer book and the response shares below have distinct meanings.
;(function(root){
'use strict'
const {Widths43:width,Credits43}=root.Widths43?root:require('./marking43-data.js')
const text=(x,y,s,size=10.5,b=false,align='start')=>({t:'t',x,y,s:String(s),size,b,align,angle:0})
const center=(x,y,s,size,b)=>text(x,y,s,size,b,'middle')
const box=(x,y,w,h)=>({t:'r',x,y,w,h,stroke:.58})
const line=(x,y,x2,y2)=>({t:'l',x,y,x2,y2,w:.5})
const sum=(s,size)=>Array.from(s).reduce((v,c)=>v+(width[c]??1000)*size/1000,0)
function wrap(s,w,z=10.5){
 const lines=[]
 let curr='',blank=''
 for(const t of s.match(/\s+|[^\s\u2e80-\u9fff\uff00-\uffef]+|./gu)||[]){
  if(/^\s/.test(t)){blank=curr?' ':'';continue}
  if(curr&&sum(curr+blank+t,z)>w-11&&!/^[，。、：；）？！]/.test(t)){lines.push(curr);curr='';blank=''}
  curr+=blank;blank=''
  for(const ch of t){
   if(sum(curr+ch,z)>w){lines.push(curr.trimEnd());curr=''}
   curr+=ch
  }
 }
 if(curr)lines.push(curr)
 return lines
}
function keyPage({cfg:c,qs},docs,year){
 const zh=c.lang==='zh',both=c.lang==='both'
 const l=(en,tc)=>zh?tc:both?en+'   '+tc:en
 const split=qs.length<12?qs.length:Math.round(qs.length*2/3)
 const ops=[center(297.6,77,l('Marking Schemes','評卷參考'),12,true),box(60,102,475,47)]
 const notices=year?(zh?['本頁依據 2024 年原卷的題序列出答案。括號內為該年答對率。','後附考生表現摘要，由 Wong Sir 整理，供教師備課及講評之用。']:['The key and response rates follow the original 2024 paper. The following pages summarise','the published comments for classroom discussion. Prepared by Wong Sir.']):zh?['本評卷參考供教師批改練習之用。評分時請考慮答案的化學原理及題目要求。','括號內為原試題的歷屆答對率，並非本班成績。']:
 both?['For marking practice. Accept valid alternative reasoning that meets the question requirements.','本評卷參考供教師批改練習之用。括號內為原試題的歷屆答對率。']:
 ['For teachers marking this practice paper. Accept alternative answers which are chemically','sound and meet the requirements of the question. The figures in brackets refer to the original','examination cohorts.']
 notices.forEach((s,i)=>ops.push({...text(67,notices.length===2?119+16*i:115+i*13,s,10.4),italic:!zh&&(!both||i===0)}))
 ops.push(text(62,171,l('Chemistry','化學'),10.5,true),text(62,183,l('Paper 1','試卷一'),10.5,true),text(62,206,l('SECTION A','甲部'),10.5,true))
 for(let col=0;col<(split===qs.length?1:2);col++){
  const x=split===qs.length?250:168+171*col
  ops.push(center(x,263,l('Question No.','題號'),10.4,true),center(x+85,263,l('Key','答案'),10.4,true))
  if(split<qs.length)ops.push(center(x,277,col?l('Part II','第二部分'):l('Part I','第一部分'),10.1,true))
  const start=col?split:0,stop=col?qs.length:split
  for(let i=start;i<stop;i++){
   const y=293+(i-start)*14.25, q=qs[i], key=docs[i]?.[0]?.key
   if(!/^[A-D]$/.test(key)||docs[i].some(d=>d.key!==key))throw Error('Check MC key for Q'+(i+1))
   ops.push(center(x-2,y,(i+1)+'.'),{...center(x+58,y,key),item:q.id,choice:key})
   if(Number.isFinite(q.r))ops.push({...center(x+89,y,'('+q.r+'%)'),rate:q.r})
  }
 }
 if(zh||both)ops.push(text(62,668,'註　括號內數字為原試題所屬年份考生答對該題的百分比。',9.5))
 if(!zh)ops.push({...text(62,both?684:668,'Note   Percentages show the proportion of candidates who answered each item correctly in its original year.',9.5),italic:true})
 ops.push(text(62,809,'WONG SIR    /    '+(year?'HKDSE '+year:'CHEMISTRY MOCK')+'    1A',8.5),center(296,809,1,11))
 return {kind:'marking',paper:'1A',ops,ms43:true,key44:true,folio:1}
}
// Only these three MC items have option-level data in the 2024 report.
const choices={
 4:[[11,9,52,28],'C','Strength and concentration','酸的強度與濃度',
 'A 0.1 M solution is dilute. A strong monobasic acid at this concentration would give pH 1. The measured pH of 2.91 indicates partial ionisation. Option D confused dilution with acid strength.',
 '0.1 M 的溶液屬稀溶液。若一元酸完全電離，pH 應為 1。實測 pH 為 2.91，顯示酸只部分電離。選 D 的考生可能混淆了酸的強度和濃度。'],
 24:[[18,53,25,4],'B','Copper and dilute nitric acid','銅與稀硝酸',
 'Both statements are true. Copper reacts with dilute nitric acid but not with dilute ethanoic acid. Nitric acid is an oxidising agent. The difference in acid strength alone cannot explain the observation. A quarter of candidates chose C, rejecting the first statement.',
 '銅與稀硝酸反應，卻不與稀乙酸反應。兩個陳述均正確，稀硝酸可氧化銅，單憑酸的強弱無法解釋反應。四分之一考生選 C，誤以為第一個陳述不正確。'],
 30:[[11,11,49,29],'C','Equilibrium in a liquid mixture','液態混合物的化學平衡',
 'Water belongs in the equilibrium expression for this homogeneous mixture. Both sides have two concentration factors, so the volume cancels. The ratio is (1.65 × 1.65) / (0.85 × 0.85) = 3.77. Option D assumed that the volume was needed.',
 '水與其他成分同屬一液相，須列入平衡常數的算式。分子和分母各有兩個濃度因子，體積可約去。計算得 (1.65 × 1.65) / (0.85 × 0.85) = 3.77。選 D 的考生誤以為必須知道體積。']
}
// First field is the report's overall descriptor. Further fields paraphrase the reported difficulties.
const optionText={
 4:[['Concentrated, weak acid','Concentrated, strong acid','Dilute, weak acid','Dilute, strong acid'],['濃的弱酸溶液','濃的強酸溶液','稀的弱酸溶液','稀的強酸溶液']],
 24:[['Both true, and statement 2 explains statement 1','Both true, but statement 2 does not explain statement 1','Only statement 2 is true','Both false'],['兩句皆真，第二句能解釋第一句','兩句皆真，第二句不能解釋第一句','只有第二句正確','兩句皆錯']],
 30:[['0.27','2.28','3.77','Insufficient information because the volume is unknown'],['0.27','2.28','3.77','缺少體積，資料不足']]
}
const written=[
 [0,'Most candidates distinguished the two carbon isotopes. Some confused neutrons with protons. In comparing the two carbon structures, few stated both bond counts. Some electron diagrams omitted the nitrogen lone pairs.',
 '多數考生能分辨兩種碳同位素，少數混淆了中子和質子。比較金剛石與石墨時，少有答案列明每個碳原子分別形成四條和三條共價鍵。部分電子圖漏畫氮原子的孤電子對。'],
 [0,'Some answers named Fe²⁺ without explaining its formation by oxidation. About a quarter completed the explanation of the blue colour. In (d), answers often ranked the metals without linking the observations to electron loss.',
 '部分考生只寫出 Fe²⁺，沒有說明鐵失去電子。約四分之一能完整解釋藍色的成因。部分答案只列金屬活性次序，沒有利用兩組顏色變化解釋金屬失電子的難易。'],
 [0,'Some candidates attributed electron flow to the salt bridge. A complete explanation identifies the insoluble AgCl that obstructs ion movement. Many candidates omitted the positive sign from the cell voltage in (d)(ii).',
 '部分考生誤以為電子經鹽橋流動。解釋使用 KCl 的問題時，須指出生成難溶的 AgCl，阻礙離子移動。不少人在 (d)(ii) 漏寫電壓的正號。'],
 [0,'Some candidates gave a molecular formula without showing the deduction. Counting all hydrogen atoms led to an incorrect basicity. The ionic equation must keep insoluble calcium carbonate as CaCO₃(s).',
 '有考生只列分子式而欠缺推算。按化學式中的氫原子數判斷鹽基度，會得出錯誤結論。書寫離子方程式時須保留難溶的 CaCO₃(s)。'],
 [1,'Naming fractional distillation was easier than explaining how the boiling ranges of hydrocarbons differ. In (b), several answers confused the hot boiling tube with the delivery tube or omitted the role of the heated porcelain.',
 '多數考生能指出分餾法，但較少能解釋不同烴的沸點範圍。部分答案混淆了沸騰管和導氣管，或漏述瓷片溫度不足對裂解的影響。'],
 [0,'Fewer than half named the green precipitate correctly. The question requested the name iron(II) hydroxide. Some candidates supplied only the formula. About half wrote the correct ionic equation in (b)(ii).',
 '少於一半考生能正確說出綠色沉澱的名稱。題目要求寫出氫氧化鐵(II)的名稱，部分人只寫化學式。約一半能寫出 (b)(ii) 的離子方程式。'],
 [1,'The three-dimensional drawing was usually correct. Some explanations of polarity omitted electronegativity differences or the direction of bond dipoles. In the boiling point comparison, some named both forces without comparing their strength.',
 '多數考生能畫出立體結構。部分解釋遺漏電負性差異或鍵偶極的方向。比較沸點時，有考生只說出兩種分子間作用力，沒有比較強弱。'],
 [1,'Some candidates lost the negative sign for neutralisation or the positive sign for the enthalpy change in (c). The common feature in the first four experiments is complete dissociation of the acids and alkalis.',
 '有考生漏寫中和焓變的負號，或漏寫 (c) 的正號。解釋首四個實驗時，應指出所用的酸和鹼均在水中完全解離。'],
 [1,'About half described the three extraction methods. Some wrote equations alone or omitted the molten state of aluminium oxide. Clear communication required connecting each method to the reactivity of the metal.',
 '約一半考生能說明三種提取方法。部分人只列化學方程式，或沒有說明氧化鋁須熔融。表達時應把各方法與金屬的活性連繫起來。'],
 [0,'Some compared gas volumes at different times. With the same starting quantity, the catalyst changes the rate but the final gas volume is the same. Some curves missed either the doubled volume or the stated completion time of 20 s.',
 '有考生比較了不同時間的氣體體積。起始反應物分量相同時，催化劑改變速率，最終氣體體積相同。部分曲線漏了體積加倍或反應在第 20 秒完成的條件。'],
 [1,'Several answers identified the reducing agent but gave incompatible conditions. Some omitted methyl groups when drawing R or S. Only about a third identified both substances oxidised by permanganate and drew both products correctly.',
 '部分考生選對還原劑，卻配上不適合的反應條件。繪畫 R 或 S 時有人漏畫甲基。約三分之一能找出兩種與過錳酸鹽反應的物質並畫對兩種產物。'],
 [2,'The systematic name propane-1,2,3-triol was frequently misspelt. Only about a quarter fully explained emulsification. Many omitted either the location of the hydrophilic head and hydrophobic tail or the repulsion between negatively charged droplets.',
 '不少考生把 propane-1,2,3-triol 的系統名稱拼錯。約四分之一能完整解釋乳化過程，常見遺漏包括指出親水端及疏水端的位置，以及帶負電油滴之間的排斥。'],
 [1,'Some answers described aluminium oxide as amphoteric without identifying the respective products. In comparing sulphur and chlorine, several omitted S₈ or discussed breaking covalent bonds when explaining melting.',
 '部分答案只說明氧化鋁是兩性氧化物，沒有分別指出反應產物。比較硫與氯時，有考生漏寫 S₈，或以破壞分子內的共價鍵解釋熔化。'],
 [1,'About a quarter gave complete and clearly organised answers. Some described the colour only as darker. Several mentioned the change in the equilibrium constant on heating but omitted its constancy on adding salt at fixed temperature.',
 '約四分之一能完整而有條理地作答。部分人只用「變深」描述顏色。有人說明加熱對平衡常數的影響，卻遺漏在恆溫下加入食鹽時平衡常數維持不變。']
]
const electives=[
 [98,'Industrial Chemistry','工業化學',
 'In (a), answers often omitted the comparison between the two types of electrolytic cell. Several explanations of fermentation lacked the role of enzymes. In (b), some profiles had time along the horizontal axis. The explanation of catalysis needed to mention that HI is used up and then regenerated. In (c), a measured quantity was sometimes given without describing how to follow it over time.',
 '在 (a)，部分考生沒有直接比較兩種電解槽，亦有人未能指出酵母提供酶的作用。在 (b)，有人把能量圖橫軸標為時間。解釋催化作用時，應說明 HI 在反應中先被消耗，再重新生成。在 (c)，部分人只寫要量度的物理量，沒有說明如何隨時間監測。'],
 [6,'Materials Chemistry','材料化學',
 'All three parts proved particularly challenging. Some candidates could not relate rubber elasticity to cross-links. In (b), some drew the wrong monomer for PLA or confused a renewable resource with an energy source. In (c), the same crystal arrangement at two temperatures did not justify equal volumes. Some candidates incorrectly assumed that nylon cannot form hydrogen bonds.',
 '三個分題的表現均欠佳。部分考生未能將橡膠的彈性與交聯連繫。在 (b)，有人畫錯 PLA 的單體，或混淆可再生資源與能源。在 (c)，兩個溫度下晶體排列相同，並不足以推斷體積相等。亦有人誤以為尼龍分子之間不能形成氫鍵。'],
 [96,'Analytical Chemistry','分析化學',
 'Some candidates drew the final chromatogram instead of the apparatus. In (b), several answers referred to only one of the two carbonates removed by the acid. In (c), candidates sometimes confused wavenumber with wavelength or named the technique instead of the instrument. Some omitted the charge on the ion assigned to the peak at m/z = 29.',
 '部分考生只畫層析結果，沒有畫出實驗裝置。在 (b)，一些答案只提及酸除去其中一種碳酸鹽。在 (c)，有人混淆波數與波長，或把分析方法當作儀器名稱。亦有考生為 m/z = 29 的峰指認離子時漏寫電荷。']
]
const checks=[
 ['Explain which material stays on the filter paper and which condenses during distillation.','分別說明濾紙上的殘渣和蒸餾時冷凝的物質。'],
 ['Use the mole ratio in the decomposition equation. Name the solid responsible for cloudy limewater.','按分解反應的摩爾比計算，並指出令石灰水變濁的固體。'],
 ['Use the mass number for neutrons and the ionic charge for electrons.','用質量數推算中子數，再按離子電荷調整電子數。'],
 ['Define the isotope fraction before setting up the weighted mean. Check that the two percentages total 100%.','列加權平均式前先界定同位素的分數，檢查兩種百分比的總和是否等於 100%。'],
 ['Separate the visible deposit from the explanation involving electron transfer.','先描述沉積物的外觀，再用電子轉移解釋。'],
 ['Find the theoretical yield first. Divide the collected mass by that theoretical mass.','先求理論產量，再用實際收集的質量除以理論質量。'],
 ['At equal concentration compare the extent of ionisation and then the hydrogen ion concentration.','在相同濃度下，先比較電離程度，再比較氫離子濃度。'],
 ['Use two moles of NaOH per mole of acid. Relate dilution in the burette to the titre.','每摩爾酸需要兩摩爾 NaOH。解釋滴定管內溶液被稀釋如何影響滴定體積。'],
 ['Give both observations and show the two chain bonds crossing the repeat-unit brackets.','寫出兩者的觀察結果，並把聚合鏈的兩端畫至括號外。'],
 ['Balance the equation before comparing gas volumes. Explain the effect of carbon monoxide on oxygen transport.','配平方程式後才比較氣體體積，並說明一氧化碳對氧氣輸送的影響。'],
 ['Explain whether the ions can move. Use both charge and separation to compare ionic attractions.','說明離子能否移動，再用電荷及離子間距離比較靜電吸引力。'],
 ['Include the lone pair on nitrogen and distinguish electron-pair geometry from molecular shape.','畫出氮原子的孤電子對，分清電子對排列和分子形狀。'],
 ['Trace electrons in the wire separately from ions moving through the salt bridge.','分開說明導線內電子的流向和鹽橋內離子的移動。'],
 ['Use the two-electron ratio for copper. Compare the removal and replacement of copper ions.','按每個銅離子轉移兩個電子計算，比較銅離子消耗及補充的速率。'],
 ['Measure each activation energy from its own starting level to the peak.','從正、逆反應各自的起始能級量度至峰頂。'],
 ['Convert joules to kilojoules and divide by the amount burnt. Check the sign of the enthalpy change.','把焦耳換算成千焦耳，再除以燃燒的摩爾數。核對焓變的正負號。'],
 ['Use the change in volume over the specified time interval. Separate initial rate from final volume.','使用指定時段內的體積變化，分清初速率及最終體積。'],
 ['For a fixed endpoint, compare reciprocal times. Explain the proportion of collisions with sufficient energy.','終點相同時比較所需時間的倒數，並解釋具足夠能量的碰撞所佔比例。'],
 ['Describe equal forward and backward rates. Link the temperature change to the endothermic direction.','說明正逆反應的速率相同，再把溫度改變與吸熱方向連繫。'],
 ['Use the coefficient of HI as an exponent and check whether the concentration factors cancel.','以 HI 的係數作指數，並檢查濃度改變的因子能否相消。'],
 ['Identify the primary and secondary alcohols before drawing their oxidation products.','先辨認伯醇和仲醇，再畫出各自的氧化產物。'],
 ['Show water in the esterification equation. Identify the limiting reagent before calculating yield.','酯化方程式須包括水。先找出限量試劑，再計算產率。'],
 ['Explain the trend using nuclear charge, shielding and the attraction for the outer electron.','用核電荷、屏蔽效應及對最外層電子的吸引力解釋趨勢。'],
 ['Show both acid and base reactions when demonstrating the amphoteric behaviour of aluminium oxide.','說明氧化鋁的兩性時，須列出與酸及鹼的反應。'],
 ['Discuss the trade-off between equilibrium yield and rate. Account separately for gas recycled.','分別考慮平衡產率與速率，並另外計算循環再用的氣體。'],
 ['Use the calibration intercept and dilution factor. Explain the purpose of the blank.','留意校準線截距及稀釋倍數，並解釋空白試液的用途。']
]
// Keep elective labels tied to the printed questions, including a C-only paper.
const electiveReview={
 'paper2-13':[
  ['Energy profile and industrial processes','能量圖與工業過程','Read each activation energy from the preceding minimum. The first barrier must be higher. Check that the products lie above the reactants. Distinguish the hazards of electrolysis from the atom economy of ammonia synthesis.','由各步驟起點量度至相應峰頂。第一步的活化能較大，生成物的能量高於反應物。電解時的危害與合成氨的原子經濟性須分開討論。'],
  ['Methanol manufacture','製造甲醇','For the first chamber, use the change in the number of gas molecules to explain the effect of pressure on conversion. Explain the effect on rate separately. Trace the heat transfer and check the gas ratio entering the second chamber.','先比較第一反應室中反應前後的氣體分子數，解釋壓強如何影響轉化率。另述壓強對速率的影響。指出熱量傳遞的方向，並核對進入第二反應室的氣體比例。'],
  ['Rate measurements and catalysis','速率測定與催化作用','For a fixed endpoint use 1/t as the rate measure. Compare trials at the same temperature to find the reaction order. In the activation energy calculation use kelvin and keep the rate and temperature ratios consistent. Show how the catalyst is regenerated.','終點相同，故用 1/t 比較速率。比較溫度相同的實驗以求反應級數。計算活化能時使用絕對溫度，並核對速率常數及溫度的先後次序。列出催化劑再生的步驟。']
 ],
 'paper2-14':[
  ['Qualitative tests and colorimetry','定性測試與比色法','Describe the result for each solution under the same test conditions. Link the fingerprint pattern to the behaviour of iodine vapour. On the calibration graph put concentration on the horizontal axis and absorbance on the vertical axis.','在相同條件下列明兩種溶液各自的測試結果。解釋碘蒸氣如何令指紋顯色。校準曲線的橫軸為濃度，縱軸為吸光度。'],
  ['Determination of ethanol by back titration','以返滴定法測定乙醇','Account for the aliquot before subtracting the excess dichromate from the amount added. Apply the mole ratio for ethanol and allow for dilution. Explain how loss of volatile material would affect the calculated concentration.','先按所取溶液的體積換算剩餘重鉻酸根離子的總量，再從加入量扣除。按反應比例換算乙醇的物質的量，並計入稀釋倍數。解釋揮發損失對計算結果的影響。'],
  ['Chromatography and identification of X','層析法與化合物 X 的鑑定','Label the origin and both spots. Relate the lower position of ephedrine to its stronger attraction to the stationary phase. Use the infrared absorption and the chemical test together, then account for both mass spectral fragments in the proposed structure.','標示起點及兩個斑點。以麻黃素對固定相的吸引力較強，解釋其移動距離較短。綜合紅外光譜與化學測試的結果，再核對所畫結構能否解釋質譜中兩個碎片訊號。']
 ],
 'ws38-25':[
  ['Operating conditions','操作條件','Consider the equilibrium yield and rate separately. Relate pressure to gas mole numbers and compression cost. Use the exothermic nature of the reaction when explaining the temperature compromise.','分別討論平衡產率和反應速率。把壓強與氣體摩爾數和壓縮成本聯繫起來，並利用放熱反應的特性解釋溫度的選擇。'],
  ['Single-pass conversion and recycling','單次轉化率與循環再用','Apply the conversion to the nitrogen feed. Use the balanced equation to calculate hydrogen consumed and ammonia formed. Distinguish removal of ammonia from recycling the gases left over.','按通入的氮氣量計算已反應的氮氣，再按配平的方程式求消耗的氫氣量及生成的氨量。分別解釋分離氨和循環使用剩餘氣體的作用。']
 ],
 'ws38-26':[
  ['Calibration curve','校準曲線','Subtract the intercept before dividing by the slope. The result is the concentration of the diluted sample. Apply the dilution factor once and give the unit of concentration.','先扣除截距再除以斜率，所得為稀釋後的濃度。只須乘一次稀釋倍數，並註明濃度單位。'],
  ['Reliability of absorbance measurements','吸光度測量的可靠性','Select the wavelength of maximum absorption. Link each precaution to its effect on the reading, including light scattered by fingerprints and changes in the path length.','選用吸收最強的波長。解釋每項措施對讀數的影響，例如指紋會令光散射，光程的改變也會影響吸光度。']
 ]
}
const descriptors=[['Good','良好'],['Satisfactory','尚可'],['Fair','一般']]
const sources={'Set01-S1':1,'Set01-S18':1,'Set01-S13':1,'Set02-S17':2,'Set04-S3':3,'Set03-S29':4,'Set07-S12':5,'Set03-S15':6,'Set06-S6':7,'Set05-S16':8,'Set02-S2':9,'Set09-S7':10,'Set08-S21':11,'Set08-S34':12,'Set11-S8':13,'Set10-S11':14}
const parts1={
 'Set01-S1':['Use neutron numbers to identify the isotope difference. Write the abundance as a fraction in the equation and a percentage in the answer.','以中子數說明同位素的分別。列式時用分數，最後轉為百分數。'],
 'Set01-S18':['State the number of bonds per carbon atom in each structure and link conductivity to delocalised electrons.','列明兩種結構中每個碳原子所形成的鍵數，以離域電子解釋導電性。'],
 'Set01-S13':['For the 2024 part, show one lone pair on each nitrogen. The 2022 part is a separate question.','2024 年分題須在每個氮原子上畫一對孤電子。2022 年分題另計。']
}
function report(set,docs,year=false){
 const pages=[]
 for(const zh of set.cfg.lang==='both'?[false,true]:[set.cfg.lang==='zh']){
  const l=(en,tc)=>zh?tc:en, k=+zh
  let ops,y
  const put=(x,s,size=10.5,b=false)=>ops.push(text(x,y,s,size,b))
  const prose=(x,w,s,size=10.5,step=14)=>{for(const row of wrap(s,w,size)){put(x,row,size);y+=step}}
  function start(title,book,ref){
   const n=pages.length+1
   ops=[center(298,73,title,12.5,true),text(62,809,year?'WONG SIR    /    HKDSE 2024':'WONG SIR    /    CHEMISTRY MOCK',8.5),center(296,809,n,11)]
   if(set.cfg.code)ops.push(text(384,809,'SET '+set.cfg.code,8.5,true))
   if(ref)ops.push(text(533,809,ref,8.5,false,'end'))
   pages.push({ops,kind:'report',folio:n,bookmark:book?book+(zh?' (ZH)':' (EN)'):undefined})
   y=101
  }
  const title=year?l('Candidates’ Performance   /   2024','2024 年考生表現'):l('Question Review','試題講評')
  const rows=set.qs.map((q,i)=>({q,d:docs[i]?.find(r=>!!r.zh===zh)||docs[i]?.[0]}))
  const list=p=>rows.filter(({q})=>q.p===p).map((r,i)=>({...r,num:i+1}))
  const mc=list('1A')
  if(mc.length){
   start(title,'Paper 1 - Section A',year?'pp. 56–57':'')
   put(62,l('Paper 1','試卷一'),11,true);y+=23
   put(62,l('Section A   (multiple-choice questions)','甲部　多項選擇題'),10.8,true);y+=23
   if(year)prose(62,472,l('The mean mark was 24.8 out of 36. The following three items are summarised from the 2024 report. An asterisk marks the correct option. Each percentage is the share choosing that option.','本部共 36 題，平均分為 24.8 分。以下摘要涵蓋 2024 年報告評述的三題。星號表示正確選項，百分比表示選擇該選項的考生比例。'))
   else{
    const total=mc.filter(r=>Number.isFinite(r.q.r)).length
    prose(62,472,l((total===1?'This item’s historical correct rate is shown below.':'The '+Math.min(total,3)+' items below had the lowest historical correct rates in this selection.')+' The rates refer to the original cohorts. They do not measure performance on this practice paper.','以下 '+Math.min(total,3)+' 題為本卷歷屆答對率最低的題目。百分比來自各題原考試年份，並不代表本班或個別學生的成績。'))
   }
   const picked=year?mc.filter(({q})=>choices[q.n]):mc.filter(r=>Number.isFinite(r.q.r)).sort((a,b)=>a.q.r-b.q.r).slice(0,3)
   for(const {q,num,d} of picked){
    const record=q.y===2024?choices[q.n]:null
    const label=year?'Q.'+q.n:'Q.'+num+'     /     '+q.y+'  Q.'+q.n
    const detail=zh&&d?.tech?.startsWith('逐項判斷')?d.steps?.map(s=>s.replace(/^\d+）(?=（\d+）)/,'')).join('  '):null
    const body=record?record[4+k]:detail||d?.tech||d?.steps?.[0]||q.f
    const desc=wrap(body,423,10.5)
    const need=42+desc.length*14+(record?73:0)
    if(y+need>759)start(title,'','')
    y+=22
    put(62,label,10.8,true)
    ops.push(text(532,y,l('Key  ','答案　')+d.key+'    ('+q.r+'%)',10.6,true,'end'));y+=20
    if(record){put(93,record[2+k],10.6,true);y+=16}
    for(const s of desc){put(93,s);y+=14}
    if(record){
     y+=5
     record[0].forEach((v,j)=>{
      const ch='ABCD'[j],ok=ch===record[1]
      put(101,ch+(ok?' *':'.'),10.5,ok)
      put(124,optionText[q.n][k][j],10.4)
      ops.push(text(520,y,'('+v+'%)',10.5,ok,'end'));y+=13
     })
    }
   }
   if(!year){
    const count=Math.ceil(mc.length/3)
    if(y+77+count*16>769)start(title,'','')
    y+=25
    put(62,l('Question sources','試題出處'),10.8,true)
    y+=17
    const headings=[l('No.','題號'),l('Year','年份'),l('Item','原題'),l('Key','答案'),l('Correct','答對率')]
    for(let j=0;j<Math.min(3,Math.ceil(mc.length/count));j++){
     const x=62+159*j,group=mc.slice(j*count,j*count+count)
     const slots=[14,44,74,103,134]
     ops.push(line(x,y-9,x+152,y-9),line(x,y+9,x+152,y+9))
     headings.forEach((s,n)=>ops.push(center(x+slots[n],y+3,s,9.1,true)))
     group.forEach(({q,d,num},i)=>[num,q.y,'Q'+q.n,d.key,Number.isFinite(q.r)?q.r+'%':'–'].forEach((s,n)=>ops.push(center(x+slots[n],y+23+16*i,s,9.9))))
     ops.push(line(x,y+13+16*group.length,x+152,y+13+16*group.length))
    }
   }
   if(year)ops.push(text(62,772,l('Source   HKDSE Chemistry 2024, Candidates’ Performance, pp. 56–57. Summary by Wong Sir.','資料來源　2024 年香港中學文憑化學科考生表現報告，第 56–57 頁。Wong Sir 整理。'),9))
  }
  function table(p,entries,reference){
   const second=p==='2',pop=second&&year
   const edges=pop?[62,146,212,533]:[62,145,533]
   const wide=edges.at(-1)-edges.at(-2)
   function more(first){
    const part=second?l('Paper 2','試卷二'):l('Paper 1    Section B   (conventional questions)','試卷一　乙部　傳統題')
    start(title,first?(second?'Paper 2':'Paper 1 - Section B'):'',reference)
    put(62,part,11,true);y+=20
    const intro=pop?l('Candidates attempted two of three sections. Popularity measures selection, not accuracy. The three percentages total 200% because each candidate chose two sections.','考生在三個部分中選答兩個部分。選答率表示作答該部分的考生比例，與答對率不同。每人選兩部分，因此三項合計為 200%。'):year?l('The following summaries describe the original 2024 cohort. Question numbers follow the original paper.','以下按 2024 年原卷題號，撮錄當年考生的表現。'):l('Numbers follow this practice paper. Each row gives a point to check when reviewing the answer. No class results are assumed.','題號依照本練習卷排列。下表列出批改時應留意的地方，內容不涉及本班成績。')
    prose(62,471,intro,10.3);y+=7
    const labels=[l('Question No.','題號'),...(pop?[l('Popularity','選答率')]:[]),year?l('Performance in General','一般表現'):l('Points to check','批改重點')]
    labels.forEach((s,i)=>ops.push(center((edges[i]+edges[i+1])/2,y+(pop&&i===1?12:pop?20:16),s,9.9,true)))
    if(pop)ops.push(center(179,y+24,'(%)',9.4,true))
    grid(pop?31:25)
   }
   function grid(h){
    ops.push(box(62,y,471,h))
    for(const x of edges.slice(1,-1))ops.push(line(x,y,x,y+h))
    y+=h
   }
   more(true)
   const measured=entries.map(([id,src,heading,content])=>{
    const lines=wrap(content,wide-20,10.4)
    const names=src?wrap(String(src),pop?56:73,pop?10.5:9):[]
    const height=Math.max(48,37+14*lines.length,31+names.length*12)
    return {id,heading,lines,names,height}
   })
   // Balance a two-page table without breaking the notes for any one item.
   const capacity=773-y,total=measured.reduce((v,e)=>v+e.height,0)
   let split=-1,used=0,best=Infinity
   if(!year&&total>capacity&&total<=2*capacity)measured.forEach(({height},i)=>{
    used+=height
    const diff=Math.abs(used-(total-used))
    if(used<=capacity&&total-used<=capacity&&diff<best){split=i+1;best=diff}
   })
   for(const [i,{id,heading,lines,names,height}] of measured.entries()){
    if(i===split||y+height>773)more(false)
    ops.push(center(103,y+17,id,10.5,true))
    names.forEach((s,i)=>ops.push(center(pop?179:103,y+(pop?17:32)+i*12,s,pop?10.5:9)))
    ops.push(text(edges.at(-2)+9,y+17,heading,10.5,true))
    lines.forEach((s,i)=>ops.push(text(edges.at(-2)+9,y+33+14*i,s,10.4)))
    grid(height)
   }
  }
  if(year){
   table('1B',written.map(([level,en,tc],i)=>[i+1,'',descriptors[level][k],l(en,tc)]),'pp. 58–63')
   table('2',electives.map(([v,en,tc,a,b],i)=>['ABC'[i]+'  /  '+(i+1),v,l(en,tc),l(a,b)]),'pp. 64–66')
  }else for(const p of ['1B','2']){
   const active=list(p)
   if(!active.length)continue
   if(p==='2'){
    table(p,active.flatMap(({q})=>{
     const section=q.t[0]===13?'A  /  1':'C  /  3'
     const source=q.custom38?l('Wong Sir','原創題'):'2026'
     return electiveReview[q.id].map((a,i)=>[section+'('+'abc'[i]+')',source,a[k],a[2+k]])
    }),'')
    continue
   }
   table(p,active.map(({num,q})=>{
    const src=sources[q.id]
    const name=q.custom38?l('Wong Sir','原創題'):q.n
    const note=src?(parts1[q.id]?.[k]||written[src-1][1+k]):q.custom38?checks[Number(q.id.split('-')[1])-1][k]:Credits43[q.id].find(r=>r[2]&&r[1])?.[1].replace(/[_~]/g,'')||q.f
    const cnTopics=['食水處理','石灰石','原子結構','同位素','置換反應','金屬產率','酸的強度','滴定','不飽和化合物','燃燒','離子鍵','分子形狀','化學電池','電解','能量圖','量熱法','量度速率','碰撞理論','動態平衡','平衡常數','官能基','酯','周期性','氧化物','合成氨','比色法']
    const heading=src?l('2024 report   /   ','2024 年報告　')+descriptors[written[src-1][0]][k]:q.custom38?l(q.sub,cnTopics[Number(q.id.split('-')[1])-1]):l('Credit check','給分重點')
    return [num,name,heading,note]
   }),'')
  }
 }
 return pages
}
root.Assessment44={keyPage,report,choices,written,electives}
})(typeof module==='object'&&module.exports?module.exports:window)
