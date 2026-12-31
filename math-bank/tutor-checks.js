'use strict'
// Short prerequisite checks indexed by the Paper 2 method. These are independent of the exam answers.
const TutorChecks=`
101₂ = ?|5|3|1 × 2² + 0 × 2 + 1 = 5
Im(3 − 4i) = ?|−4|−4i|3 − 4i = 3 + (−4)i
8.7 ± ?   (最接近 0.1 的捨入誤差上限)~8.7 ± ?   (error bound, nearest 0.1)|0.05|0.1|0.1 ÷ 2 = 0.05
(2 + 3i)(2 − 3i) = ?|13|−5|2² − (3i)² = 4 + 9
i⁷ = ?|−i|i|i⁷ = i⁴i³ = 1 × (−i)
(½)² □ (½)³|>|<|1/4 > 1/8
y = 10²ˣ ⇒ log₁₀ y = ?|2x|x + 2|log₁₀(10²ˣ) = 2x
log₂ 8 + log₂ 4 = ?|5|6|log₂(8 × 4) = log₂ 32
(x²)³ = ?|x⁶|x⁵|2 × 3 = 6
下調 20% 後的乘數？~Multiplier after a 20% decrease?|0.8|0.2|1 − 0.2 = 0.8
年複息 10%，兩年後的乘數？~Two years at 10% compounded annually?|1.21|1.20|1.1 × 1.1 = 1.21
1/x + 1/y = ?   (xy ≠ 0)|(x + y)/(xy)|2/(x + y)|y/(xy) + x/(xy)
(x + 3)² = ?|x² + 6x + 9|x² + 9|2 × x × 3 = 6x
p = ax + bx ⇒ x = ?   (a + b ≠ 0)|p/(a + b)|p/a + p/b|p = (a + b)x
x² − 9 = ?|(x − 3)(x + 3)|(x − 3)²|x² − 3² = (x − 3)(x + 3)
HCF(12,18) = ?|6|36|12 = 2² × 3, 18 = 2 × 3²
除以 x + 2 的餘式？~Remainder on division by x + 2?|P(−2)|P(2)|x + 2 = 0 ⇒ x = −2
x + y = 7, x − y = 1 ⇒ x = ?|4|3|2x = 7 + 1
x² − 3x + 2 = 0，兩根之和？~Sum of the roots of x² − 3x + 2 = 0?|3|−3|−b/a = −(−3)/1
y = (x − 4)² + 2 的對稱軸？~Axis of symmetry of y = (x − 4)² + 2?|x = 4|x = −4|x − 4 = 0
f(x) = x² + 1 ⇒ f(−3) = ?|10|−8|(−3)² + 1 = 9 + 1
y = f(x − 2) 把原圖怎樣平移？~How does y = f(x − 2) shift the graph?|向右 2~Right 2|向左 2~Left 2|x − 2 = 0 ⇒ x = 2
Y = 3X − 1，斜率？~Slope of Y = 3X − 1?|3|−1|ΔY = 3ΔX
相似圖形長度比 2 : 3，面積比？~Similar figures have length ratio 2 : 3. Area ratio?|4 : 9|8 : 27|2² : 3²
120 km，3 h。平均速率？~120 km in 3 h. Average speed?|40 km/h|360 km/h|120 ÷ 3 = 40
y = kx²，x 加倍，y 變為多少倍？~For y = kx², what factor multiplies y when x doubles?|4|2|k(2x)² = 4kx²
a : b = 2 : 3, a + b = 20 ⇒ a = ?|8|12|20 × 2/5 = 8
y = a + bx ⇒ y(0) = ?|a|b|a + b × 0 = a
x² + c ≥ 0 對一切實數成立的條件？~When is x² + c ≥ 0 for every real x?|c ≥ 0|c ≤ 0|min(x² + c) = c
−2x < 6 ⇒ ?|x > −3|x < −3|−2 × 0 < 6, 0 > −3
(0,0) 符合 x + y ≤ 3 嗎？~Does (0,0) satisfy x + y ≤ 3?|符合~Yes|不符合~No|0 + 0 ≤ 3
等差數列 3, 7, 11, … 的第五項？~Fifth term of the arithmetic sequence 3, 7, 11, …?|19|23|3 + (5 − 1) × 4
等比數列 2, 6, 18, … 的公比？~Common ratio of 2, 6, 18, …?|3|4|6 ÷ 2 = 18 ÷ 6 = 3
S₃ = 15, S₂ = 8 ⇒ T₃ = ?|7|15|T₃ = S₃ − S₂
相似立體長度加倍，體積變成幾倍？~Double every length of a solid. Volume factor?|8|4|2³ = 8
直徑 10 的圓，面積是多少？~Area of a circle of diameter 10?|25π|100π|π(10/2)² = 25π
90° 扇形佔全圓的幾分之幾？~What fraction of a circle is a 90° sector?|1/4|1/2|90°/360° = 1/4
底面積 8、高 3 的直柱體，體積？~Volume of a right prism of base area 8 and height 3?|24|8|V = Ah = 8 × 3
sin(2x) 的最小正週期？~Fundamental period of sin(2x) in degrees?|180°|360°|360° ÷ 2
sin²θ + cos²θ = ?|1|0|sin²θ = 1 − cos²θ
三條中線的交點？~Intersection of the three medians?|重心~Centroid|內心~Incentre|內心是三條內角平分線的交點。~The incentre is where the internal angle bisectors meet.
平行四邊形的對角線必定怎樣？~What must parallelogram diagonals do?|互相平分~Bisect each other|互相垂直~Meet at right angles|一般長方形是反例，對角線互相平分但未必垂直。~A non-square rectangle has diagonals that bisect each other but are not perpendicular.
兩三角形等高，底比 3 : 5，面積比？~Equal heights and bases in ratio 3 : 5. Area ratio?|3 : 5|9 : 25|½(3)h : ½(5)h = 3 : 5
正六邊形的一個外角？~One exterior angle of a regular hexagon?|60°|120°|360° ÷ 6 = 60°
直角邊長 3 和 4，斜邊長？~Right triangle with legs 3 and 4. Hypotenuse?|5|7|√(3² + 4²) = 5
△ABC ∼ △DEF，AB 對應哪條邊？~If △ABC ∼ △DEF, which side corresponds to AB?|DE|EF|A ↔ D, B ↔ E
切線與通往切點的半徑夾角？~Angle between a tangent and the radius to the contact point?|90°|45°|半徑垂直於切線。~The radius is perpendicular to the tangent.
由 P 引兩條切線 PA、PB，PA = 6，PB = ?~PA and PB are tangents from P. If PA = 6, what is PB?|6|12|PA = PB
同弧圓心角 80°，圓周角？~Central angle 80°. Inscribed angle on the same arc?|40°|160°|80° ÷ 2 = 40°
斜線與平面的夾角要比較斜線和甚麼？~For the angle of a line to a plane, compare the line with what?|在平面上的正投影~Its orthogonal projection|平面的法線~The plane normal|與法線的銳角是所求角的餘角。~The acute angle to the normal is complementary to the angle to the plane.
已知兩邊及夾角，直接求第三邊用甚麼？~Two sides and their included angle are known. Which rule gives the third side directly?|餘弦公式~Cosine rule|正弦公式~Sine rule|c² = a² + b² − 2ab cos C
(1, 2) 和 (5, 8) 的中點？~Midpoint of (1, 2) and (5, 8)?|(3, 5)|(4, 6)|((1 + 5)/2, (2 + 8)/2)
2x + y = 3 的斜率？~Slope of 2x + y = 3?|−2|2|y = −2x + 3
繞原點逆時針轉 90°，(2, 1) 變成甚麼？~Rotate (2, 1) anticlockwise 90° about the origin.|(−1, 2)|(1, −2)|(x, y) ↦ (−y, x)
半徑為 2 和 5 的兩圓外切，圓心距？~Two externally tangent circles have radii 2 and 5. Distance between centres?|7|3|2 + 5 = 7
(x + 2)² + (y − 1)² = 9 的圓心？~Centre of (x + 2)² + (y − 1)² = 9?|(−2, 1)|(2, −1)|x + 2 = x − (−2)
圓心到直線的距離小於半徑，有多少個交點？~Distance from centre to line is less than the radius. How many intersections?|2|1|d < r，直線穿過圓內。~For d < r the line passes through the interior.
到兩相異定點等距的軌跡？~Locus equidistant from two distinct points?|垂直平分線~Perpendicular bisector|兩點的連線~Line through them|兩點連線通常只有中點符合等距條件。~Only the midpoint on the joining line is equidistant.
有 3 紅 2 藍球，取走 1 紅球後，再抽紅球的概率？~Remove a red ball from 3 red and 2 blue. Probability of red next?|2/4|3/5|2/(2 + 2)
P(A) = 0.3 ⇒ P(Aᶜ) = ?|0.7|0.3|1 − 0.3 = 0.7
選出 3 人組成無職位之小組，次序重要嗎？~Does order matter when choosing a team of three with no roles?|不重要~No|重要~Yes|同一組人只有一種組合。~The same team counts once.
等可能得到 2 元或 8 元，期望值？~Equally likely to receive $2 or $8. Expected value?|$5|$10|2 × ½ + 8 × ½ = 5
四個數平均為 7，總和是多少？~Four values have mean 7. What is the sum?|28|11|4 × 7 = 28
累積頻數由 6 增至 10，新增頻數？~Cumulative count rises from 6 to 10. New frequency?|4|16|10 − 6 = 4
Y = 3X + 2 ⇒ σ(Y) = ?|3σ(X)|3σ(X) + 2|σ(aX + b) = abs(a)σ(X)
x = 70, μ = 60, σ = 5 ⇒ z = ?|2|−2|(70 − 60)/5 = 2
方差是 16，標準差是多少？~Variance is 16. Standard deviation?|4|256|√16 = 4
`.trim().split('\n').map(row=>[0,1].map(l=>row.split('|').map(s=>s.split('~')[l]||s.split('~')[0])))
