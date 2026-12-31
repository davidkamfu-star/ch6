'use strict'
const Concepts=(()=>{
 const fmt=(v,d=2)=>String(+v.toFixed(d)).replace('-','−')
 const signed=v=>v<0?' − '+fmt(-v):' + '+fmt(v)
 const sup=n=>[...String(n)].map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')
 const val=x=>x<0?'('+fmt(x)+')':fmt(x)
 const model=(key,v,en=0)=>{
 const t=(z,e)=>en?e:z,F=fmt
 const [a,b,c]=v,[A,B,C]=v.map(x=>fmt(x))
 const m=(title,formula,params,result,summary,steps,quiz)=>({title,formula,params,result,summary,steps,quiz})
 const k=(label,min,max,initial,unit='')=>[label,min,max,initial,unit]
 switch(key){
 case 'vertex':{
 const f=(a===1?'':a===-1?'−':A)+(b?'(x'+signed(-b)+')²':'x²')+(c?signed(c):'')
 return m(t('二次函數的頂點','Quadratic vertex'),'y = a(x − h)² + k',
 [k(t('開口係數 a','Coefficient a'),-3,3,1),k(t('水平平移 h','Horizontal shift h'),-4,4,2),k(t('垂直平移 k','Vertical shift k'),-4,4,-2)],
 'y = '+f,t('頂點','Vertex')+' ('+B+', '+C+')  ·  '+(a>0?t('最小值','Minimum'):t('最大值','Maximum'))+' '+C,
 [t('基準曲線是 y = x²。平方項永遠不小於 0。','The reference curve is y = x². A square is never negative.'),
 t('乘以 '+A+'，再水平移動 '+B+' 單位。括號內為 0 時，x = '+B+'。','Multiply by '+A+' and shift horizontally by '+B+'. The bracket is zero at x = '+B+'.'),
 t('最後垂直平移 '+C+' 單位。對稱軸是 x = '+B+'，頂點為 ('+B+', '+C+')。','Shift vertically by '+C+'. The axis is x = '+B+' and the vertex is ('+B+', '+C+').')],
 [[t('y = −2(x + 3)² + 4 的頂點在哪裏？','Where is the vertex of y = −2(x + 3)² + 4?'),['(3, 4)','(−3, 4)','(−3, −4)'],1,t('令 x + 3 = 0，得 x = −3，代入得 y = 4。','Set x + 3 = 0. Then x = −3 and y = 4.')],
 [t('若只把 a 由 1 改為 −2，哪一項保持不變？','Only a changes from 1 to −2. What stays fixed?'),[t('開口方向','Opening'),t('闊度','Width'),t('頂點','Vertex')],2,t('h 和 k 不變。負號改變開口方向，|a| 增大令圖像變窄。','h and k stay fixed. The sign flips the curve and the larger |a| makes it narrower.')]])}
 case 'line':
 return m(t('斜率與截距','Slope & intercept'),'y = mx + b',[k(t('斜率 m','Slope m'),-3,3,2),k(t('截距 b','Intercept b'),-3,3,-1)],
 'y = '+(!a?B:(a===1?'':a===-1?'−':A)+'x'+(b?signed(b):'')),t('斜率','Slope')+' '+A+'  ·  '+t('截距','Intercept')+' '+B,
 [t('令 x = 0，得縱截距 '+B+'。','Set x = 0 to find the y-intercept '+B+'.'),t('向右移 1 單位，垂直變化為 '+A+'。','Move 1 unit right. The rise is '+A+'.'),t('斜率 = 垂直變化 ÷ 水平變化 = '+A+' ÷ 1 = '+A+'。','Slope = rise ÷ run = '+A+' ÷ 1 = '+A+'.')],
 [[t('直線經 (1, 5) 及 (3, 1)。斜率是多少？','A line joins (1, 5) and (3, 1). Find its slope.'),['−2','2','−½'],0,t('用相同次序相減，(1 − 5) ÷ (3 − 1) = −2。','Keep the order consistent. (1 − 5) ÷ (3 − 1) = −2.')],[t('哪條直線與 y = 2x + 3 平行？','Which line is parallel to y = 2x + 3?'),['y = −2x','y = 2x − 1','y = 3x + 2'],1,t('兩條不同的平行直線斜率相同。','Distinct nonvertical parallel lines have equal slopes.')]])
 case 'roots':{
 const d=a*a-4*b
 return m(t('判別式與實根','Discriminant'),'Δ = b² − 4ac',[k(t('一次項係數 b','Coefficient b'),-4,4,-2),k(t('常數項 c','Constant c'),-5,5,-3)],
 'Δ = '+val(a)+'² − 4 × 1 × '+val(b)+' = '+F(d),d<0?t('沒有實根','No real roots'):d===0?t('重根','Double root')+'  x = '+F(-a/2):t('兩實根','Two roots')+'  x ≈ '+F((-a-Math.sqrt(d))/2)+', '+F((-a+Math.sqrt(d))/2),
 ['y = x²'+(a?signed(a)+'x':'')+(b?signed(b):'')+t('。這裏 a 固定為 1。','. Here a is fixed at 1.'),t('配方後，(x + b/2)² = Δ/4。左方不可能是負數。','Completing the square at y = 0 gives (x + b/2)² = Δ/4. A square cannot be negative.'),t('Δ 大於、等於或小於 0，分別對應兩個、一個或零個 x 軸交點。','Positive, zero or negative Δ gives two, one or no x-axis intersections, respectively.')],
 [[t('x² − 6x + c = 0 有重根，c 是多少？','x² − 6x + c = 0 has a double root. Find c.'),['3','6','9'],2,'Δ = 36 − 4c = 0'],[t('哪個方程沒有實根？','Which equation has no real roots?'),['x² + x + 1 = 0','x² − 4 = 0','x² = 0'],0,'Δ = 1 − 4 = −3 < 0']])}
 case 'growth':{
 let total=1000*(1+a/100)**b
 return m(t('複利增長','Compound interest'),'A = P(1 + r)ⁿ',[k(t('年利率','Annual rate'),1,15,8,'%'),k(t('年期 n','Years n'),1,10,6)],
 'A = 1000 × '+F(1+a/100)+sup(b),t('本利和','Balance')+' ≈ $'+total.toFixed(2),
 [t('本金 $1,000，每年結息一次，利率固定。','Start with $1,000 at a fixed rate compounded annually.'),t('每年把上一年的本利和乘以 '+F(1+a/100)+'。','Multiply the previous balance by '+F(1+a/100)+' each year.'),t('第 '+B+' 年的利息總額約為 $'+(total-1000).toFixed(2)+'。金色虛線表示單利。','Total interest after '+B+' year(s) is about $'+(total-1000).toFixed(2)+'. The gold dashed line shows simple interest.')],
 [[t('$1,000 以年利率 10% 複利兩年，本利和是多少？','$1,000 earns 10% compounded annually for two years. Final balance?'),['$1,200','$1,210','$210'],1,'1000 × 1.1² = 1210'],[t('每年貶值 8%，每年要乘哪一個數？','Which multiplier represents 8% annual depreciation?'),['0.08','1.08','0.92'],2,'1 − 8/100 = 0.92']])}
 case 'series':
 return m(t('等比數列','Geometric sequence'),'Tₙ = arⁿ⁻¹',[k(t('首項 a','First term a'),1,5,3),k(t('公比 r','Ratio r'),1,3,2),k(t('項數 n','Terms n'),2,8,5)],
 'T'+sub(c)+' = '+A+' × '+B+sup(c-1)+' = '+F(a*b**(c-1)),t('首 '+C+' 項和','Sum of '+C+' terms')+' = '+F(b===1?a*c:a*(b**c-1)/(b-1)),
 [t('第一項是 '+A+'。第 n 項只需乘公比 n − 1 次。','The first term is '+A+'. Reaching term n takes n − 1 multiplications.'),t('將 Sₙ 乘 r，再減去 Sₙ，中間各項抵消。','Multiply Sₙ by r and subtract Sₙ. The middle terms cancel.'),b===1?t('r = 1 時不能除以 r − 1。直接用 Sₙ = na。','For r = 1 do not divide by r − 1. Use Sₙ = na.'):t('因此 (r − 1)Sₙ = a(rⁿ − 1)，再除以 r − 1。','This gives (r − 1)Sₙ = a(rⁿ − 1). Divide by r − 1.')],
 [[t('2、6、18、… 的第 5 項是甚麼？','Find term 5 of 2, 6, 18, …'),['162','486','54'],0,'T₅ = 2 × 3⁴ = 162'],[t('首項 5，公比 1。首 6 項和是多少？','First term 5, ratio 1. Sum the first 6 terms.'),['5','30','0'],1,'S₆ = 6 × 5 = 30']])
 case 'pythagoras':
 return m(t('畢氏定理','Pythagoras'),'a² + b² = c²',[k(t('直角邊 a','Leg a'),1,8,3),k(t('直角邊 b','Leg b'),1,8,4)],A+'² + '+B+'² = '+F(a*a+b*b),t('斜邊','Hypotenuse')+'  c ≈ '+F(Math.hypot(a,b)),
 [t('把四個全等直角三角形排成邊長 a + b 的正方形。','Arrange four identical right triangles in a square of side a + b.'),t('中間四邊長都是 c。兩銳角互餘，所以中間四角都是直角。','All four inner sides are c. The acute angles add to 90°, so each inner angle is a right angle.'),t('扣去四個三角形的面積，c² = (a + b)² − 4(ab/2) = a² + b²。','Subtract the four triangles. c² = (a + b)² − 4(ab/2) = a² + b².')],
 [[t('直角邊為 5 和 12，斜邊是甚麼？','Legs are 5 and 12. Find the hypotenuse.'),['17','13','√119'],1,'c = √(25 + 144) = 13'],[t('斜邊是 10，直角邊是 6，另一邊是多少？','The hypotenuse is 10 and one leg is 6. Find the other leg.'),['√136','4','8'],2,'√(10² − 6²) = 8']])
 case 'trig':{
 const r=a*Math.PI/180
 return m(t('直角三角比','Right triangle ratios'),'sin θ = '+t('對邊 / 斜邊','opposite / hypotenuse'),[k(t('角度 θ','Angle θ'),15,75,35,'°'),k(t('斜邊 c','Hypotenuse c'),3,10,8)],
 'sin '+A+'° ≈ '+F(Math.sin(r),3),t('對邊','Opposite')+' ≈ '+F(b*Math.sin(r))+'  ·  '+t('鄰邊','Adjacent')+' ≈ '+F(b*Math.cos(r)),
 [t('選定 θ。先找直角所對的斜邊 c。','Choose θ. The side opposite the right angle is c.'),t('對邊 = c sin θ，鄰邊 = c cos θ。計算機使用 DEG 模式。','Opposite = c sin θ and adjacent = c cos θ. Use degree mode.'),t('固定 θ，改變斜邊。兩直角邊同步縮放，所以 tan θ = 對邊 ÷ 鄰邊 ≈ ','Fix θ and vary c. Both legs scale together, so tan θ = opposite ÷ adjacent ≈ ')+F(Math.tan(r),3)],
 [[t('斜邊是 10，θ = 30°。對邊是多少？','c = 10 and θ = 30°. Find the opposite side.'),['5','5√3','10'],0,'10 sin 30° = 5'],[t('已知對邊和鄰邊，應用哪個比？','Which ratio relates opposite to adjacent?'),['sin θ','cos θ','tan θ'],2,t('tan θ = 對邊 ÷ 鄰邊。','tan θ = opposite ÷ adjacent.')]])}
 case 'circle':
 return m(t('圓心角與圓周角','Angles in a circle'),'∠AOB = 2∠APB',[k(t('圓心角','Central angle'),40,180,110,'°'),k(t('圓周點位置','Position of P'),-55,55,20,'°')],
 '∠APB = '+A+'° ÷ 2 = '+F(a/2)+'°',t('所對弧 AB 不變，移動 P 試試。','Move P while keeping arc AB fixed.'),
 [t('A、B 是弧的端點，O 是圓心。P 位於另一段弧上。','A and B bound the marked arc. O is the centre. Place P on the other arc.'),t('延長 PO 至直徑另一端 D。由等腰三角形的外角性質，∠AOD = 2∠APD，B 側同理。','Extend PO to diameter endpoint D. Equal radii and the exterior angle theorem give ∠AOD = 2∠APD. The same holds for B.'),t('若 D 在弧 AB 內，把兩角相加，否則取差。D 與端點重合時只需另一角。','Add the angles if D lies inside arc AB. Otherwise subtract. If D coincides with an endpoint, use just the other angle.')],
 [[t('同弧圓心角是 124°，圓周角是多少？','The central angle on the same arc is 124°. Find the inscribed angle.'),['248°','62°','56°'],1,'124° ÷ 2 = 62°'],[t('AB 為直徑時，∠APB 是多少？','If AB is a diameter, what is ∠APB?'),['45°','180°','90°'],2,'180° ÷ 2 = 90°']])
 case 'sector':
 return m(t('扇形與弧長','Sectors & arcs'),'A = (θ / 360°)πr²',[k(t('圓心角 θ','Angle θ'),20,340,120,'°'),k(t('半徑 r','Radius r'),2,10,6)],'A = ('+A+'/360)π × '+B+'² ≈ '+F(a/360*Math.PI*b*b),t('弧長','Arc')+' ≈ '+F(a/180*Math.PI*b)+'  ·  '+t('周界','Perimeter')+' ≈ '+F(2*b+a/180*Math.PI*b),
 [t('扇形佔全圓的 '+A+'/360。','This sector covers '+A+'/360 of the circle.'),t('弧長 = (θ/360°) × 2πr。面積則用同一比例乘 πr²。','Arc length = (θ/360°) × 2πr. Use the same fraction of πr² for the area.'),t('周界還包括兩條半徑。半徑加倍時，弧長加倍，面積變為四倍。','Include both radii in the perimeter. Doubling r doubles the arc length and quadruples the area.')],
 [[t('半徑 6、圓心角 60°，面積是多少？','Radius 6 and angle 60°. Find the area.'),['6π','2π','12π'],0,'π × 6² ÷ 6 = 6π'],[t('半圓半徑為 5，周界是多少？','Find the perimeter of a semicircle of radius 5.'),['5π','10π','5π + 10'],2,t('半圓弧加直徑。','Add the diameter to the semicircular arc.')]])
 case 'scale':
 return m(t('相似立體','Similar solids'),t('長度、面積、體積倍率','Length, area, volume')+'  k, k², k³',[k(t('長度倍率 k','Length factor k'),1,4,2),k(t('原邊長 s','Original edge s'),1,3,2)],
 t('面積 × ','Area × ')+F(a*a)+'  ·  '+t('體積 × ','Volume × ')+F(a**3),t('新邊長','New edge')+' = '+F(a*b)+'  ·  '+t('新體積','New volume')+' = '+F((a*b)**3),
 [t('比較兩個正方體。每條對應邊長乘 k。','Compare two cubes. Multiply each edge by k.'),t('面積有兩個長度因子，故表面面積由 6s² 變為 6k²s²。','Area has two length factors. Surface area changes from 6s² to 6k²s².'),t('逐層數小正方體。每層 k² 個，共 k 層，所以體積乘 k³。','Count cubes by layers. There are k² per layer and k layers, so volume scales by k³.')],
 [[t('長度比為 2 ∶ 3，體積比是多少？','Lengths are in the ratio 2 ∶ 3. Find the volume ratio.'),['4 ∶ 9','8 ∶ 27','2 ∶ 3'],1,'2³ ∶ 3³ = 8 ∶ 27'],[t('相似立體的面積變為 9 倍，長度變為多少倍？','Area increases by a factor of 9. What is the length factor?'),['3','9','81'],0,'√9 = 3']])
 case 'mean':{
 let sum=11+a+2*b
 return m(t('平均數與中位數','Mean & median'),'x̄ = Σx / n',[k(t('最大值 M','Maximum M'),6,30,14),k(t('中間值 m','Middle value m'),3,5,4)],'x̄ = '+F(sum)+' / 7 ≈ '+F(sum/7),t('中位數','Median')+' = '+B+'  ·  '+t('分佈域','Range')+' = '+F(a-1),
 [t('排列七個數據，找出第 4 個數。','Order the seven observations. Locate the fourth.'),t('中位數只取中間位置的數值。平均數需要計入每一個數。','The median uses the middle position. Every observation contributes to the mean.'),t('固定 m，將最大值增加 7，平均數就增加 1，中位數維持不變。','Keep m fixed and raise the maximum by 7. The mean rises by 1 and the median stays fixed.')],
 [[t('有七個數據，最大值增加 14，平均數增加多少？','Increase the largest of seven values by 14. How much does the mean rise?'),['14','7','2'],2,'14 ÷ 7 = 2'],[t('1, 2, 3, 4, 4, 5, 30 的中位數是多少？','Find the median of 1, 2, 3, 4, 4, 5, 30.'),['4','7','5'],0,t('第 4 個數是 4。','The fourth value is 4.')]])}
 case 'chance':{
 const n=a+b
 return m(t('不放回抽樣','Without replacement'),'P(BB) = P(B₁) × P(B₂ | B₁)',[k(t('藍球數 B','Blue balls B'),1,6,3),k(t('橙球數 O','Orange balls O'),1,6,2)],
 A+'/'+n+' × '+(a-1)+'/'+(n-1)+' = '+a*(a-1)+'/'+(n*(n-1)),t('連取兩個藍球的概率','Chance of two blues')+' ≈ '+F(100*a*(a-1)/n/(n-1),1)+'%',
 [t('隨機抽一球。共 '+n+' 球，抽到藍球的概率為 '+A+'/'+n+'。','Draw one ball at random. The chance of blue is '+A+'/'+n+'.'),t('若第一球是藍色，不放回。剩下 '+(n-1)+' 球，其中 '+(a-1)+' 球是藍色。','After one blue is removed, '+(a-1)+' of the '+(n-1)+' remaining balls are blue.'),t('沿藍、藍的分支相乘。若只得一個藍球，第二次抽到藍球的概率就是 0。','Multiply along the blue–blue branch. With one blue initially, a second blue is impossible.')],
 [[t('3 藍 2 橙，不放回連取兩個藍球的概率是多少？','3 blue and 2 orange. Draw twice without replacement. P(two blues)?'),['9/25','3/10','3/5'],1,'3/5 × 2/4 = 3/10'],[t('若把第一球放回再抽，3 藍 2 橙，兩次藍球的概率呢？','Now replace the first ball. With 3 blue and 2 orange, find P(two blues).'),['9/25','3/10','1/5'],0,'3/5 × 3/5 = 9/25']])}
 default:throw Error('Invalid experiment')
 }
 }
 const sub=n=>'₀₁₂₃₄₅₆₇₈₉'[n]
 const data=(key,en=0)=>model(key,[1,2,3],en).params
 const initial=key=>data(key).map(p=>p[3])
 const clamp=(key,i,v,old)=>{const [,min,max]=data(key)[i];return key==='vertex'&&!i&&Math.round(v)===0?(old>0?-1:1):Math.max(min,Math.min(max,Math.round(v)))}
 return {model,initial,clamp,fmt}
})()
