const TASKS={
 "2026-17": {
  "n": 5,
  "tri": "VHD",
  "target": "VH",
  "error": "VE",
  "prompt": [
   "連出 VD 在地面上的投影。",
   "Draw the ground projection of VD."
  ],
  "reason": [
   "V 已在地面。E 在摺線上，H 才在 D 正下方，所以把 V 接到 H。",
   "V stays fixed. E lies on the hinge, while H is directly below D. Join V to H."
  ],
  "ans": ""
 },
 "2023-17": {
  "n": 4,
  "tri": "PMZ",
  "target": "^PMZ",
  "error": "^PWZ",
  "prompt": [
   "沿 XY 切開，標出兩面的夾角。",
   "Mark the dihedral angle along XY."
  ],
  "reason": [
   "W 處量到的是斜稜的仰角。在 XY 中點，兩條截線都垂直 XY。",
   "At W you measure the rise of an edge. At the midpoint both section lines are perpendicular to XY."
  ],
  "ans": ""
 },
 "2024-40": {
  "n": 3,
  "tri": "PRS",
  "target": "PS",
  "error": "QS",
  "prompt": [
   "選出 ∠PRS 的對邊。",
   "Select the side opposite ∠PRS."
  ],
  "reason": [
   "QS 是高度，卻不在斜面 PRS 上。找出不經過角頂 R 的那一邊。",
   "QS is the height, outside face PRS. Take the side of PRS that misses R."
  ],
  "ans": "C"
 },
 "2024-41": {
  "n": 5,
  "tri": "PQR",
  "target": "H",
  "error": "G",
  "prompt": [
   "選出鈍角三角形的垂心。",
   "Pick the orthocentre of this obtuse triangle."
  ],
  "reason": [
   "重心在內部。延長兩條高，會在鈍角頂點外側相交。",
   "The centroid is inside. Extend the altitudes past the obtuse vertex to find their intersection."
  ],
  "ans": "A"
 },
 "2025-41": {
  "n": 1,
  "tri": "OUV",
  "target": "I",
  "error": "O",
  "prompt": [
   "選出與兩坐標軸及 UV 等距的點。",
   "Choose the point equidistant from both axes and UV inside the triangle."
  ],
  "reason": [
   "原點到兩軸的距離都是零，卻不在 UV 上。內心到三邊的距離均為半徑。",
   "The origin has zero distance to each axis but lies off UV. The incentre is one radius from every side."
  ],
  "ans": "C"
 },
 "2026-19": {
  "n": 4,
  "tri": "AMC",
  "target": "IJ",
  "error": "MJ",
  "prompt": [
   "連出題目要求的兩個圓心之間的距離。",
   "Join the two circle centres whose distance is required."
  ],
  "reason": [
   "M 是 AB 中點。兩圓心在 CM 上同一側，兩個離 M 的距離要相減。",
   "M bisects AB. Both centres are on the same side of M along CM, so subtract their distances from M."
  ],
  "ans": ""
 },
 "2024-18": {
  "n": 4,
  "tri": "PUF",
  "target": "PF",
  "error": "PU",
  "prompt": [
   "從 P 畫出到平面 QRS 的最短線段。",
   "Draw the shortest segment from P to plane QRS."
  ],
  "reason": [
   "PU 只垂直摺線。沿摺線看，垂直落在另一面上的線段才是最短距離。",
   "PU is normal to the hinge only. Look along the hinge and drop a normal to the other face."
  ],
  "ans": ""
 },
 "2022-18": {
  "n": 4,
  "tri": "PMN",
  "target": "PN",
  "error": "PD",
  "prompt": [
   "找出中線 PM 的水平投影。",
   "Construct the horizontal projection of median PM."
  ],
  "reason": [
   "D 在 R 正下方。中點 M 的投影是 QD 的中點，P 留在地面。",
   "D is directly below R. M projects to the midpoint of QD, while P stays on the ground."
  ],
  "ans": ""
 },
 "2020-38": {
  "n": 3,
  "tri": "BDP",
  "target": "BDP",
  "error": "ABP",
  "prompt": [
   "選出用海倫公式求面積的截面三角形。",
   "Select the section whose area is found by Heron’s formula."
  ],
  "reason": [
   "ABP 用來求斜邊。所求截面的三邊長是 15、13 和 2k。",
   "ABP gives one sloping length. The section itself has sides 15, 13 and 2k."
  ],
  "ans": "A"
 },
 "2019-40": {
  "n": 3,
  "tri": "PRS",
  "target": "^RPS",
  "error": "^RQS",
  "prompt": [
   "在空間中標出所求頂角。",
   "Mark the required angle at the top of the solid."
  ],
  "reason": [
   "底面上的 120° 只用來求 RS。兩條視線在高處相交。",
   "The 120° base angle helps find RS. The two sight lines meet above the base."
  ],
  "ans": "C"
 },
 "2022-41": {
  "n": 1,
  "tri": "OAB",
  "target": "J",
  "error": "O",
  "prompt": [
   "選出應代入直線方程的外心。",
   "Pick the circumcentre to substitute into the line equation."
  ],
  "reason": [
   "直角頂點是垂心。斜邊中點到三個頂點等距，兩個截距都要除以二。",
   "The right vertex is the orthocentre. The midpoint of the hypotenuse is equidistant from all vertices. Halve both intercepts."
  ],
  "ans": "A"
 },
 "2021-41": {
  "n": 1,
  "tri": "OPQ",
  "target": "OQ",
  "error": "PQ",
  "prompt": [
   "連出垂直於 PH 的三角形邊。",
   "Join the endpoints of the side perpendicular to PH."
  ],
  "reason": [
   "H 是垂心。從 P 引出的高垂直於 P 的對邊，其斜率互為負倒數。",
   "H is the orthocentre. The altitude from P meets its opposite side at right angles. Their slopes are negative reciprocals."
  ],
  "ans": "C"
 },
 "2020-40": {
  "n": 3,
  "tri": "VAB",
  "target": "AB",
  "error": "VA",
  "prompt": [
   "哪條邊對應方程 x = a？",
   "Which side has equation x = a?"
  ],
  "reason": [
   "斜線的 x 坐標會改變。垂直邊的兩端有相同的 x 坐標，並在內心右方。",
   "The sloping line has varying x. Both ends of the vertical side have the same x and lie to the right of the incentre."
  ],
  "ans": "D"
 },
 "2019-41": {
  "n": 1,
  "tri": "ABC",
  "target": "B",
  "error": "J",
  "prompt": [
   "選出這個直角三角形的垂心所在的頂點。",
   "Which vertex is the orthocentre of this right triangle?"
  ],
  "reason": [
   "斜邊中點是外心。兩條互相垂直的直角邊本身就是兩條高。",
   "The hypotenuse midpoint is the circumcentre. The two perpendicular legs are themselves altitudes."
  ],
  "ans": "B"
 },
 "2012-18": {
  "n": 2,
  "tri": "PTX",
  "target": "^PTX",
  "error": "^PBX",
  "prompt": [
   "標出截面與底面的面角 α。",
   "Mark α, the angle between the cut face and the base."
  ],
  "reason": [
   "從 B 量到的是斜線 PB 的仰角。面角需要在 BC 上取同一點作兩條垂線。",
   "At B you measure the elevation of PB. The two lines for a dihedral angle must be normal to BC at one point."
  ],
  "ans": ""
 },
 "2013-18": {
  "n": 3,
  "tri": "MNY",
  "target": "^MNY",
  "error": "^MNA",
  "prompt": [
   "標出面 BCM 與地面的夾角。",
   "Mark the angle between face BCM and the ground."
  ],
  "reason": [
   "A 的垂足 X 與 N 不重合，故 AN 不垂直 BC。把 M 投影到地面，連接投影與 N。",
   "A projects to X on BC, slightly away from N. AN is oblique to BC. Project M onto the ground and join its image to N."
  ],
  "ans": ""
 },
 "2014-17": {
  "n": 2,
  "tri": "PMT",
  "target": "MT",
  "error": "MP",
  "prompt": [
   "在梯形截面內畫出梯形的高。",
   "Construct the height of the trapezium in its plane."
  ],
  "reason": [
   "MP 是斜腰。面積公式需要兩條平行邊之間的垂直距離。",
   "MP is a sloping leg. The area formula uses the perpendicular distance between the parallel sides."
  ],
  "ans": ""
 },
 "2015-19": {
  "n": 3,
  "tri": "BHM",
  "target": "BH",
  "error": "BM",
  "prompt": [
   "摺合後，畫出以 ACD 為底的錐高。",
   "After folding, draw the pyramid height above ACD."
  ],
  "reason": [
   "BM 只垂直 CD。體積公式要用 B 到整個底面的垂直距離。",
   "BM is perpendicular to CD alone. Volume uses the perpendicular distance from B to the entire base."
  ],
  "ans": ""
 },
 "2016-19": {
  "n": 2,
  "tri": "ABH",
  "target": "BH",
  "error": "BC",
  "prompt": [
   "找出 AB 在平面 BCD 上的投影。",
   "Find the projection of AB on plane BCD."
  ],
  "reason": [
   "AC 垂直 BC 仍不足夠。AC 並不垂直 CD，所以要另找 A 到平面的垂足。",
   "AC is normal to BC but not CD. Drop a perpendicular from A to the plane itself."
  ],
  "ans": ""
 },
 "2017-19": {
  "n": 2,
  "tri": "APD",
  "target": "^APD",
  "error": "^AFP",
  "prompt": [
   "標出金屬片與地面的面角。",
   "Mark the angle between the sheet and the ground."
  ],
  "reason": [
   "沿 BF 看，AP 及 DP 都垂直 BF。F 處的角沿着交線量度。",
   "Look along BF. AP and DP both meet BF at right angles. The angle at F uses the hinge itself."
  ],
  "ans": ""
 },
 "2018-17": {
  "n": 3,
  "tri": "APX",
  "target": "^APX",
  "error": "^APC",
  "prompt": [
   "摺紙後，在 P 標出兩面的夾角。",
   "Mark the dihedral angle at P after the fold."
  ],
  "reason": [
   "C 及 A 在 BD 上的垂足不同。把 QC 平移到 P，保持方向不變。",
   "C and A have different feet on BD. Translate QC to start at P without changing its direction."
  ],
  "ans": ""
 },
 "2019-18": {
  "n": 2,
  "tri": "BPX",
  "target": "^BPX",
  "error": "^BPC",
  "prompt": [
   "在 P 選出真正的面角。",
   "Construct the true dihedral angle at P."
  ],
  "reason": [
   "C 在 AD 上的垂足是 M。由於 M 和 P 不重合，要先把 MC 平移到 P。",
   "C projects to M on AD. Since M and P differ, translate MC to start at P."
  ],
  "ans": ""
 },
 "2020-19": {
  "n": 3,
  "tri": "SRK",
  "target": "SK",
  "error": "PG",
  "prompt": [
   "求 RS 的仰角時，應使用哪一條鉛垂高度？",
   "Which vertical height gives the elevation of RS?"
  ],
  "reason": [
   "P、S 離地高度不同。R 在地面，沿斜線到另一端 S，再向下作垂線。",
   "P and S have different heights. R is on the ground. Follow RS to S and drop a vertical."
  ],
  "ans": ""
 },
 "2021-18": {
  "n": 3,
  "tri": "AQE",
  "target": "^AQE",
  "error": "^CAD",
  "prompt": [
   "標出平面 ACD 與 BCDE 的夾角。",
   "Mark the angle between planes ACD and BCDE."
  ],
  "reason": [
   "∠CAD 在單一斜面內。沿 CD 作截面，在 Q 找出兩條垂直 CD 的線。",
   "∠CAD lies within one face. Cut across CD at Q and find two lines perpendicular to CD."
  ],
  "ans": ""
 },
 "2012-40": {
  "n": 2,
  "tri": "AMD",
  "target": "^AMD",
  "error": "^ABD",
  "prompt": [
   "取 BC 中點 M，標出兩個面的夾角。",
   "Use midpoint M of BC to mark the dihedral angle."
  ],
  "reason": [
   "AB 和 DB 沒有垂直 BC。兩個等邊三角形從頂點到共同底邊中點的中線也是高。",
   "AB and DB are oblique to BC. In both equilateral faces the median to the common edge is also an altitude."
  ],
  "ans": "D"
 },
 "2013-40": {
  "n": 1,
  "tri": "ADO",
  "target": "AO",
  "error": "AD",
  "prompt": [
   "連出已知長 2 cm 的錐高。",
   "Draw the given 2 cm height of the tetrahedron."
  ],
  "reason": [
   "AD 是斜稜。從 A 到底面中心的垂線才是體積公式中的高。",
   "AD is an edge. Volume uses the normal from A to the centre of the opposite face."
  ],
  "ans": "B"
 },
 "2014-40": {
  "n": 2,
  "tri": "ABH",
  "target": "BH",
  "error": "BD",
  "prompt": [
   "找出 tan θ 所用的水平鄰邊。",
   "Find the horizontal adjacent side for tan θ."
  ],
  "reason": [
   "BD 沿着底面的邊。要求面角，應從柱底 B 向交線 CD 作垂線。",
   "BD follows a base edge. For the dihedral angle, drop a perpendicular from B to the common line CD."
  ],
  "ans": "D"
 },
 "2016-39": {
  "n": 2,
  "tri": "PFQ",
  "target": "PQ",
  "error": "FP",
  "prompt": [
   "用餘弦公式時，哪一邊正對 ∠PFQ？",
   "Which side is opposite ∠PFQ in the cosine rule?"
  ],
  "reason": [
   "FP 經過角頂。餘弦公式分子中要減去對邊長的平方。",
   "FP touches the vertex. Subtract the square of the opposite side in the cosine rule."
  ],
  "ans": "A"
 },
 "2017-39": {
  "n": 2,
  "tri": "BAD",
  "target": "AD",
  "error": "AC",
  "prompt": [
   "畫出 AB 在平面 ACD 上的投影。",
   "Draw the projection of AB on plane ACD."
  ],
  "reason": [
   "BD 同時垂直 AD 和 CD，故 B 投影到 D。A 本身就在平面上。",
   "BD is perpendicular to both AD and CD. B projects to D and A is already in the plane."
  ],
  "ans": "A"
 },
 "2018-41": {
  "n": 2,
  "tri": "BXY",
  "target": "BY",
  "error": "BA",
  "prompt": [
   "將 BX 正投影到 ABGF。",
   "Project BX orthogonally onto ABGF."
  ],
  "reason": [
   "投影保留 X 的高度。沿垂直於該直立面的方向移動，B 維持不變。",
   "The projection preserves the height of X. Move normal to the vertical face and leave B fixed."
  ],
  "ans": "D"
 },
 "2022-40": {
  "n": 1,
  "tri": "GFH",
  "target": "^GFH",
  "error": "^GAF",
  "prompt": [
   "標出繞共同稜 AF 量度的 α。",
   "Mark α about the shared edge AF."
  ],
  "reason": [
   "從 A 量會沿斜邊。從 F 在兩面內各引一線垂直 AF，便可讀角。",
   "The lines from A are oblique to AF. At F take one perpendicular to AF in each face."
  ],
  "ans": "A"
 },
 "2023-40": {
  "n": 2,
  "tri": "AMC",
  "target": "^AMC",
  "error": "^ABC",
  "prompt": [
   "標出相鄰斜面在 BV 處的內二面角。",
   "Mark the interior dihedral angle along BV."
  ],
  "reason": [
   "底面上的直角與斜面無關。從 A、C 向 BV 作垂線，在共同垂足量角，保留鈍角的負餘弦。",
   "The base angle is a right angle. Drop normals from A and C to BV. Measure at their common foot and keep the negative cosine."
  ],
  "ans": "A"
 },
 "2025-40": {
  "n": 2,
  "tri": "PQO",
  "target": "QO",
  "error": "QM",
  "prompt": [
   "連出 PQ 在底面 QRS 上的投影。",
   "Draw the projection of PQ on base QRS."
  ],
  "reason": [
   "M 是底邊中點。頂點 P 投影到底面中心，投影長只有整條中線的三分之二。",
   "M bisects a side. P projects to the centre of the base, two thirds of the way down the median."
  ],
  "ans": "B"
 },
 "2026-40": {
  "n": 1,
  "tri": "AME",
  "target": "^AME",
  "error": "^ABE",
  "prompt": [
   "在 BC 上標出兩個平面的夾角。",
   "Mark the angle between the planes along BC."
  ],
  "reason": [
   "AB 不垂直 BC。從 A、E 向 BC 作垂線，兩者在 BC 中點相遇。",
   "AB is not normal to BC. The perpendiculars from A and E to BC meet at its midpoint."
  ],
  "ans": "D"
 },
 "2013-43": {
  "n": 1,
  "tri": "OAB",
  "target": "OB",
  "error": "AB",
  "prompt": [
   "選出以外心為中點的斜邊。",
   "Pick the hypotenuse whose midpoint is the circumcentre."
  ],
  "reason": [
   "直角在 A。通過直角頂點的兩邊都是直角邊，餘下的一邊是外接圓直徑。",
   "The right angle is at A. The two edges through A are legs. The remaining side is the diameter."
  ],
  "ans": "A"
 },
 "2015-42": {
  "n": 1,
  "tri": "OPQ",
  "target": "PN",
  "error": "PO",
  "prompt": [
   "畫出從 P 到 OQ 的高。",
   "Draw the altitude from P to OQ."
  ],
  "reason": [
   "PO 鉛直，卻不垂直斜線 OQ。用 OQ 的負倒數斜率找垂足。",
   "PO is vertical, but OQ slopes. Use the negative reciprocal of the slope of OQ to find the foot."
  ],
  "ans": "A"
 },
 "2017-41": {
  "n": 1,
  "tri": "OPQ",
  "target": "I",
  "error": "O",
  "prompt": [
   "選出兩個坐標均等於內切圓半徑的點。",
   "Which point has both coordinates equal to the inradius?"
  ],
  "reason": [
   "原點是直角頂點。圓心到兩條坐標軸的垂直距離都是 r。",
   "The origin is the right vertex. The circle centre lies one radius from each coordinate axis."
  ],
  "ans": "D"
 },
 "2015-18": {
  "n": 2,
  "tri": "OST",
  "target": "M",
  "error": "J",
  "prompt": [
   "選出 ST 中點，讓你畫出垂直平分線。",
   "Pick the midpoint of ST to construct its perpendicular bisector."
  ],
  "reason": [
   "外心在垂直平分線上。先取兩端縱坐標的平均值，確定中點的高度。",
   "The circumcentre lies on the bisector. Average the two endpoint ordinates to locate its midpoint first."
  ],
  "ans": ""
 },
 "2016-20": {
  "n": 0,
  "tri": "OPQ",
  "target": "PM",
  "error": "PJ",
  "prompt": [
   "由 P 連到 OQ 的中點。",
   "Join P to the midpoint of OQ."
  ],
  "reason": [
   "兩心共線有助判斷對稱軸。外心在軸上，求中點時仍要平均 O 和 Q 的坐標。",
   "The centres help locate the symmetry axis. The circumcentre is on it. Average the coordinates of O and Q for the midpoint."
  ],
  "ans": ""
 },
 "2018-18": {
  "n": 2,
  "tri": "QRS",
  "target": "QR",
  "error": "QS",
  "prompt": [
   "找出以 P 為中點的直徑。",
   "Identify the diameter bisected by P."
  ],
  "reason": [
   "兩條斜率之積為 −1 的線在 S 相交。與該直角相對的弦穿過圓心。",
   "The lines with slopes multiplying to −1 meet at S. The chord opposite that right angle passes through the centre."
  ],
  "ans": ""
 },
 "2018-19": {
  "n": 1,
  "tri": "DGT",
  "target": "GT",
  "error": "GD",
  "prompt": [
   "從圓心畫出垂直於切線 DE 的半徑。",
   "Draw the radius normal to tangent DE."
  ],
  "reason": [
   "D 是圓外的頂點。圓心到切點的線段與切線成直角，才能用半角的正弦。",
   "D is an external vertex. A radius meets the tangent at right angles at the point of contact, giving a half-angle sine."
  ],
  "ans": ""
 },
 "2019-17": {
  "n": 2,
  "tri": "OHK",
  "target": "HI",
  "error": "HO",
  "prompt": [
   "連出 ∠OHK 的內角平分線在三角形內的一段。",
   "Draw part of the internal bisector of ∠OHK."
  ],
  "reason": [
   "OH 是一條邊。內心到兩邊等距，連角頂與內心便得到內角平分線。",
   "OH is one side. The incentre is equally far from the two sides. Join it to the vertex to bisect the angle."
  ],
  "ans": ""
 },
 "2019-19": {
  "n": 1,
  "tri": "OFU",
  "target": "OF",
  "error": "OU",
  "prompt": [
   "選出通過兩個固定點的最小圓的直徑。",
   "Pick the diameter of the smallest circle through the two fixed points."
  ],
  "reason": [
   "U 隨參數移動。圓的最長弦是直徑，固定的弦在所對的圓周角為直角時成為直徑。",
   "U moves with the parameter. The fixed chord is a diameter when it subtends a right angle at U."
  ],
  "ans": ""
 },
 "2020-17": {
  "n": 1,
  "tri": "JDE",
  "target": "JE",
  "error": "DE",
  "prompt": [
   "要驗證 J 是外心，應將 JD 與哪一段比較？",
   "To test J as circumcentre, which segment must equal JD?"
  ],
  "reason": [
   "DE 是弦。選取從同一個候選圓心出發、通向另一個頂點的線段。",
   "DE would be a chord. Compare lengths from the same proposed centre to different vertices."
  ],
  "ans": ""
 },
 "2021-19": {
  "n": 1,
  "tri": "QRS",
  "target": "UT",
  "error": "US",
  "prompt": [
   "畫出內切圓與 QS 相切處的半徑。",
   "Draw the radius to the point of contact on QS."
  ],
  "reason": [
   "S 是頂點。圓心與切點的連線垂直 QS，這也給出長方形的一個直角。",
   "S is a vertex. The radius to the contact point is normal to QS, giving one right angle of the rectangle."
  ],
  "ans": ""
 },
 "2022-19": {
  "n": 3,
  "tri": "AGP",
  "target": "AG",
  "error": "AP",
  "prompt": [
   "選出可用來找外接圓半徑的直徑。",
   "Find the diameter used to obtain the circumradius."
  ],
  "reason": [
   "AP 是直角邊。直角頂點的對邊長為 2R，比較圓面積時還須平方。",
   "AP is a leg. The side opposite the right angle has length 2R. Square the radii to compare areas."
  ],
  "ans": ""
 },
 "2023-19": {
  "n": 4,
  "tri": "GHR",
  "target": "HR",
  "error": "GR",
  "prompt": [
   "求 △GHR 面積時，選出鉛直的底邊。",
   "Choose the vertical base for the area of GHR."
  ],
  "reason": [
   "GR 是斜邊。兩端橫坐標相同的底邊才可配合 G 到該直線的水平距離。",
   "GR slopes. A side with equal endpoint x-coordinates pairs with the horizontal distance from G."
  ],
  "ans": ""
 },
 "2024-17": {
  "n": 2,
  "tri": "UGV",
  "target": "UG",
  "error": "GV",
  "prompt": [
   "找出 △UVW 外接圓的直徑。",
   "Pick the diameter of the circumcircle of UVW."
  ],
  "reason": [
   "GV 是原圓半徑。兩個切點處各有直角，因此兩個直角共用的對邊才是新圓直徑。",
   "GV is a radius of the original circle. The right angles at both contacts subtend the same diameter of the new circle."
  ],
  "ans": ""
 },
 "2025-18": {
  "n": 2,
  "tri": "STV",
  "target": "ST",
  "error": "SV",
  "prompt": [
   "選出 S、T、U、V 共圓時的直徑。",
   "Find the diameter of the circle through S, T, U and V."
  ],
  "reason": [
   "V 是垂足，所以 ∠SVT 為直角。它所對的弦也在 U 處張開直角。",
   "V is the foot, so ∠SVT is a right angle. Its opposite chord subtends a right angle at U too."
  ],
  "ans": ""
 },
 "2025-19": {
  "n": 2,
  "tri": "PQR",
  "target": "PQ",
  "error": "PI",
  "prompt": [
   "利用擴展正弦公式，選出 ∠PRQ 的對邊。",
   "Pick the side opposite ∠PRQ for the extended sine rule."
  ],
  "reason": [
   "I 是內心。要找外接圓半徑，選取兩個三角形頂點之間、不經 R 的弦。",
   "I is the incentre. For the circumradius use the chord between two vertices that avoids R."
  ],
  "ans": ""
 },
 "2026-16": {
  "n": 2,
  "tri": "HPR",
  "target": "PR",
  "error": "PH",
  "prompt": [
   "選出由兩個切點組成的弦。",
   "Join the two points of contact to make the chord."
  ],
  "reason": [
   "H 是圓外兩切線的交點。等長的兩條切線段終止於圓周上，連接它們的終點。",
   "H is the external intersection. The two equal tangents end on the circle. Connect those endpoints."
  ],
  "ans": ""
 }
};
