const lessons=(()=>{
const q=[
 [0,"PQ","PQ · △QRS","先找斜線 PQ 和底面 QRS。","Look at edge PQ and the base QRS."],
 [0,"PO","PO ⊥ △QRS","由 P 向底面作垂線，垂足是 O。","Drop a perpendicular from P to the base at O."],
 [0,"QO","PQ → QO","Q 已在底面上，所以 PQ 的投影是 QO。","Q stays on the base, so the projection is QO."],
 [1,"PQO","△PQO · ∠POQ = 90°","抽出直角三角形 PQO。","Now lift out right triangle PQO."],
 [1,"Q","θ = ∠PQO","斜線和投影交於 Q，所以要找 Q 點的角。","The edge meets its projection at Q. That’s the angle we need."],
 [2,"O","OQ = OR = OS","三條側稜等長，三個直角三角形共用 PO，所以 O 到三個底面頂點等距。","The right triangles share PO and have equal hypotenuses, so O is equally far from Q, R and S."],
 [2,"QRS","OQ = OR = OS","底面是等邊三角形，外心 O 亦是重心。","The base is equilateral. Its circumcentre O is also its centroid."],
 [2,"QM","QO = ⅔ QM","M 是 RS 的中點。QO 佔整條中線的三分之二。","M is the midpoint. QO is two thirds of the median QM."],
 [3,"QM","QM² = a² − (a/2)²","設稜長為 a。由畢氏定理，底面的高 QM = (√3/2)a。","Let each edge have length a. By Pythagoras, QM is (√3/2)a."],
 [3,"QO","QO = ⅔ × (√3/2)a = a/√3","再乘三分之二，得出 QO = a/√3。","Multiply by two thirds. QO is a divided by √3."],
 [4,"Q","cos θ = QO / PQ","回到 Q 點。鄰邊是 QO，斜邊是 PQ。","Back at Q, the adjacent side is QO. The hypotenuse is PQ."],
 [4,"QO","(a/√3) ÷ a = 1/√3","鄰邊除以斜邊，約去稜長，得到 1/√3。","Divide the adjacent side by the hypotenuse. The edge length cancels, leaving 1/√3."],
 [4,"PQ","θ = cos⁻¹(1/√3)","使用度數模式，按反餘弦，計出約 54.74°。","Use inverse cosine in degree mode. You get about 54.74°."],
 [4,"Q","θ ≈ 54.7356° ≈ 55°","最後才四捨五入，答案是 55°，選 B。","Round only at the end. That’s 55 degrees, option B."]
]
const texts={
 "q": [
  [
   3.5,
   "睇住斜線 P Q，同埋底面 Q R S。",
   "Look at edge P Q and the base, Q R S."
  ],
  [
   4.1,
   "由 P 向底面畫垂線，垂足就係 O。",
   "Drop a perpendicular from P to the base at O."
  ],
  [
   4.2,
   "Q 本身喺底面，所以投影係 Q O。",
   "Q stays on the base, so the projection is Q O."
  ],
  [
   3.8,
   "抽出直角三角形 P Q O 睇下。",
   "Now lift out the right triangle, P Q O."
  ],
  [
   4.7,
   "斜線同投影喺 Q 相交，所以要搵 Q 點呢隻角。",
   "The edge meets its projection at Q. That’s the angle we need."
  ],
  [
   7.2,
   "三條側稜一樣長，三個直角三角形又有共同邊 P O，所以 O 到三個底面頂點都一樣遠。",
   "The three right triangles share P O and have equal hypotenuses. So O is equally far from Q, R and S."
  ],
  [
   5,
   "底面係等邊三角形。外心 O 亦都係重心。",
   "The base is equilateral. Its circumcentre, O, is also its centroid."
  ],
  [
   4.5,
   "M 係對邊中點。由 Q 去到 O，佔成條中線嘅三分之二。",
   "M is the midpoint. Q O is two thirds of the median Q M."
  ],
  [
   5.6,
   "設稜長係 a。用畢氏定理，計出底面嘅高係二分之根號三乘 a。",
   "Let each edge have length A. By Pythagoras, Q M is root three over two, times A."
  ],
  [
   4.3,
   "再乘三分之二，得出 Q O 係 a 除以根號三。",
   "Multiply by two thirds. Q O is A divided by root three."
  ],
  [
   4.8,
   "睇返 Q 點。鄰邊係 Q O，斜邊係 P Q。",
   "Back at Q, the adjacent side is Q O. The hypotenuse is P Q."
  ],
  [
   5.2,
   "用鄰邊除以斜邊，約走稜長，得到根號三分之一。",
   "Divide the adjacent side by the hypotenuse. The edge length cancels, leaving one over root three."
  ],
  [
   5.2,
   "用度數模式，撳反餘弦，計出大約五十四點七四度。",
   "Use inverse cosine in degree mode. You get about fifty four point seven four degrees."
  ],
  [
   3.8,
   "最後先四捨五入，答案係五十五度，揀 B。",
   "Round only at the end. That’s fifty five degrees, option B."
  ]
 ],
 "O": [
  [
   3.5,
   "搵出 B C 嘅中點，再畫垂直平分線。",
   "Draw the perpendicular bisector of B C."
  ],
  [
   3.8,
   "用同一個方法，垂直平分 C A。兩條線交喺 O。",
   "Now bisect C A at right angles. The lines meet at O."
  ],
  [
   3.7,
   "第三條垂直平分線，都會經過 O。",
   "The third perpendicular bisector also goes through O."
  ],
  [
   3.7,
   "O 到三個頂點一樣遠，所以可以畫外接圓。",
   "All three vertices are equally far from O. Draw the circumcircle."
  ]
 ],
 "I": [
  [
   3.7,
   "將 A 角分成兩個相等嘅角。",
   "Split angle A into two equal angles."
  ],
  [
   3.6,
   "再平分 B 角。兩條線相交喺 I。",
   "Now bisect angle B. The lines meet at I."
  ],
  [
   3.6,
   "C 角嘅角平分線，都會經過 I。",
   "The bisector of angle C also passes through I."
  ],
  [
   4.3,
   "I 到三條邊嘅垂直距離相等，所以個圓同三邊都相切。",
   "The distances from I to the three sides are equal. The incircle touches all three sides."
  ]
 ],
 "G": [
  [
   3.7,
   "M 係 B C 嘅中點。連接 A 同 M。",
   "M is the midpoint of B C. Join A to M."
  ],
  [
   3.7,
   "由 B 連去對邊嘅中點，畫第二條中線。",
   "Draw a second median from B to the midpoint of the opposite side."
  ],
  [
   3.7,
   "再由 C 畫中線。三條中線交喺 G。",
   "Draw the third median from C. All three meet at G."
  ],
  [
   4.6,
   "由頂點開始量，A G 係 G M 嘅兩倍。記住係二比一。",
   "Measure from the vertex. A G is twice G M, so the ratio is two to one."
  ]
 ],
 "H": [
  [
   3.5,
   "由 A 向直線 B C 畫一條垂線。",
   "Draw the perpendicular from A to the line B C."
  ],
  [
   3.5,
   "由 B 向直線 C A 畫第二條高線。",
   "Draw the second altitude from B to line C A."
  ],
  [
   3.8,
   "再由 C 向直線 A B 畫第三條高線。",
   "Draw the third altitude from C to line A B."
  ],
  [
   4.7,
   "三條高線交喺 H。如果係鈍角三角形，就要延長高線。",
   "The altitudes meet at H. For an obtuse triangle, extend them beyond the triangle."
  ]
 ]
}
const cc={
 O:[['垂直平分 BC。','Draw the perpendicular bisector of BC.'],['垂直平分 CA，兩線交於 O。','Bisect CA at right angles. The two lines meet at O.'],['第三條垂直平分線也經過 O。','The third perpendicular bisector also passes through O.'],['O 到三個頂點等距，畫出外接圓。','All three vertices are equally far from O. Draw the circumcircle.']],
 I:[['把 ∠A 平分為兩個相等的角。','Split angle A into two equal angles.'],['平分 ∠B，兩條線交於 I。','Bisect angle B. The two lines meet at I.'],['∠C 的角平分線也經過 I。','The bisector of angle C also passes through I.'],['I 到三邊等距，內切圓與三邊相切。','I is equidistant from the sides. The incircle touches all three.']],
 G:[['M 是 BC 的中點，連接 A 和 M。','M is the midpoint of BC. Join A to M.'],['由 B 連到對邊中點，畫第二條中線。','Draw a second median from B to the midpoint of the opposite side.'],['由 C 畫第三條中線，三線交於 G。','Draw the third median from C. All three meet at G.'],['由頂點開始量，AG 是 GM 的兩倍。','Measure from the vertex. AG is twice GM, so the ratio is 2 to 1.']],
 H:[['由 A 向直線 BC 作垂線。','Draw a perpendicular from A to line BC.'],['由 B 向直線 CA 作第二條高線。','Draw the second altitude from B to line CA.'],['由 C 向直線 AB 作第三條高線。','Draw the third altitude from C to line AB.'],['高線交於 H。鈍角三角形的高線要延長才會相交。','The altitudes meet at H. In an obtuse triangle, extend them beyond the triangle.']]
}
const formulas={O:['BC','CA','AB','OA = OB = OC'],I:['∠BAI = ∠IAC','∠CBI = ∠IBA','∠ACI = ∠ICB','ID = IE = IF'],G:['BM = MC','CA','AB','AG ∶ GM = 2 ∶ 1'],H:['AH ⊥ BC','BH ⊥ CA','CH ⊥ AB','H']}
const result={}
for(const [id,src] of Object.entries(texts))result[id]=src.map(([seconds,zh,en],i)=>{
 const [step,key,eq,z,e]=id==='q'?q[i]:[i,id,formulas[id][i],...cc[id][i]]
 return {step,key,eq,zh:z,en:e,say:{zh,en},seconds}
})
return result
})()
