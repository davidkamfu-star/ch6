(()=>{
'use strict';
let seq=0;
function draw(view,content,colors){
 const prefix='ws'+(++seq);
 const defs={...colors,metal:'#27538b',skin:'#ffbe83',hair:'#d94912',trim:'#ffb514',glass:'#75edff',cloth:'#3055be'};
 const gradients=Object.entries(defs).map(([k,v])=>'<linearGradient id="'+prefix+k+'" x2=".32" y2="1"><stop stop-color="white"/><stop offset=".25" stop-color="'+v+'"/><stop offset=".68" stop-color="'+v+'"/><stop offset="1" stop-color="color-mix(in srgb,'+v+' 65%,#0d174d)"/></linearGradient>').join('');
 return '<svg viewBox="'+view+'" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>'+gradients+'</defs><g stroke="#152950" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+content.replace(/@([a-z]+)/g,'url(#'+prefix+'$1)')+'</g></svg>';
}
const mirror=shape=>shape+'<g transform="translate(240 0) scale(-1 1)">'+shape+'</g>';
const boots=mirror(`<path fill="@metal" d="M84 195h29v39H84z"/>
 <path fill="@boot" d="M80 217l32 2 2 24q-1 7-13 7H71q-11-3-6-14l16-8z"/>
 <path fill="#fcfcff" d="M66 242q18 4 48-1v8q-20 6-47 1z"/>
 <path fill="@trim" d="M77 215l36 2-1 8-35-3z"/><path d="M80 230l13 3" stroke="white"/> `);
const coat=mirror(`<path d="M92 140Q66 143 52 184l26 10 19-38" fill="@coat"/>
 <path d="M51 181l25 8-3 11-26-9z" fill="@trim"/>
 <path fill="@metal" d="M50 192q-15 17 2 22 12 5 14-7 10 0 6-7z"/>
 <path fill="@coat" d="M120 146l-29-6-14 75 37 6 6-18"/>
 <path fill="white" d="M92 141l-6 18 13 1-4 8 25 24v-39z"/>
 <path fill="@trim" d="M80 186l40 5v10l-42-5z"/>`)+`<path d="M120 153v38"/><path fill="@glass" d="M106 193l14-11 14 11-14 13z"/>`;
const goggles=`<path fill="@metal" d="M44 85h152v25H44z"/>`+mirror(`<circle cx="86" cy="99" r="35" fill="@eye"/>
 <circle cx="86" cy="99" r="27" fill="#e8fbff"/><path fill="#96eaff" d="M60 95q9-30 44-15l-29 16z" stroke="none"/>
 <path d="M61 80q9-13 25-12" stroke="#fff" stroke-width="4" fill="none"/>
 <ellipse cx="89" cy="100" rx="9" ry="15" fill="#183361"/><circle cx="92" cy="94" r="4" fill="white" stroke="none"/>
 <path stroke="#fff" stroke-width="5" d="M69 98l12-15" opacity=".9"/>`)+`<path stroke-width="7" stroke="#233354" d="M117 97q3-3 6 0"/>`;
function hero(s){
 const [eye,coatColor,boot]=Forge.stats(s).colors;
 const extras=(s.wear[2]!==6?mirror('<path fill="@boot" d="M78 222l-25-11 8 14-8-1 18 11z"/>'):'')+
 (s.wear[1]!==3?'<path d="M93 143l27 20 27-20-3 17-24 13-24-13z" fill="@trim"/>':'')+
 (s.wear[0]!==0?mirror('<path fill="@eye" d="M52 97L28 74l8 30 16 8z"/><circle cx="46" cy="98" r="5" fill="white"/>'):'');
 return draw('0 0 240 264',`<ellipse cx="120" cy="246" rx="82" ry="11" fill="#142c70" stroke="none" opacity=".27"/>
 <path d="M92 141Q78 187 45 207L83 223l71-3 43-12-43-65z" fill="@cloth"/>
 ${boots}${coat}
 <path d="M42 91Q26 19 103 20Q171 2 195 68l-7 60-34 15H78l-31-19z" fill="#772a2e"/>
 ${mirror('<ellipse cx="52" cy="109" rx="12" ry="15" fill="@skin"/>')}
 <path fill="@skin" d="M53 92q-5-57 65-57t68 59q9 51-66 59-74-5-67-61z"/>
 <path d="M110 133q10 9 20 0" stroke="#922c28" stroke-width="4" fill="none"/>
 <path d="M48 95Q20 68 43 41L28 38Q42 23 79 26L69 9Q103 3 126 21Q147 2 169 8l-10 13q40 6 50 43l-14-3 2 33-27-31-6 11-25-24q-10 23-48 27l9-18q-28 1-52 36z" fill="@hair"/>
 <path d="M47 40q18-10 38-7m7-13 19 7m39 3q17 0 24 12" stroke="#ffac53" stroke-width="6" fill="none"/>
 ${goggles}${extras}`,{eye,coat:coatColor,boot});
}
function item(i){
 const group=Math.floor(i/3),c=Forge.gear[i][1];
 return draw(['25 41 190 116','26 120 188 116','26 172 188 116'][group],[goggles,coat,boots][group],{eye:c,coat:c,boot:c});
}
function tower(i,l){
 const c=Forge.towers[i][1];
 return draw('0 0 240 264',`<ellipse cx="120" cy="240" rx="99" ry="13" fill="#122857" stroke="none" opacity=".24"/>
 <path fill="@metal" d="M56 208h128l18 28-16 10H54l-16-10z"/>
 <path fill="@trim" d="M38 227l82 5 82-5v11l-82 5-82-5z"/>
 <path fill="@tower" d="M78 137h84l13 79-55 9-55-9z"/>
 ${mirror('<path d="M69 137l24 3-4 80-24-5z" fill="#eaf8ff"/><path d="M65 159l28 2-2 11-26-3z" fill="@trim"/>')}
 <path fill="@metal" d="M49 111h142l-5 35-66 11-66-11z"/>
 <path fill="@trim" d="M47 120l73 12 73-12v15l-73 12-73-12z"/>
 <path fill="@tower" d="M120 8l41 51-41 64-41-64z"/><path fill="white" opacity=".6" stroke="none" d="M120 12v51l-37-5z"/>
 <path fill="#0e46af" opacity=".35" stroke="none" d="M120 118V64l37-6z"/>
 ${Array.from({length:l+1},(_,k)=>'<ellipse cx="120" cy="'+(100-k*24)+'" rx="'+(58+k*8)+'" ry="13" fill="none" stroke="@trim" stroke-width="6"/>').join('')}
 ${Array.from({length:l+1},(_,k)=>'<path d="M106 '+(165+k*16)+'l14 5 14-5" fill="none" stroke="white" stroke-width="6"/>').join('')}`,{tower:c});
}
const coin='<svg viewBox="0 0 32 32" aria-hidden="true" class="coin"><circle cx="16" cy="16" r="14" fill="#ffbd19" stroke="#b06308" stroke-width="2"/><circle cx="16" cy="16" r="10.5" fill="#ff9614" stroke="#fff291" stroke-width="2"/><path fill="#fff59f" d="m16 6 8 10-8 10-8-10z"/></svg>';
window.ShopArt={hero,item,tower,coin};
})();
