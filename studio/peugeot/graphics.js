// Original artwork laid out against the dealer's images 07, 08, 09, 13, 17, 25, 28 and 30.
// Coordinates on the passenger side are near image 07. Driver's side has a separate livery.
import * as T from 'three'
const navy='#102443',red='#cf1429',blk='#080911',white='#fcfcfb',blue='#0342c5'
function paint(w,h,draw,bg=white,scale=2){
 const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale
 const g=c.getContext('2d');g.scale(scale,scale)
 if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const oval=(x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);g.fillStyle=c;g.fill()}
 const path=(d,c,width=0)=>{let p=new Path2D(d);if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke(p)}else {g.fillStyle=c;g.fill(p)}}
 const txt=(s,x,y,w,h,col=blk,f='900 100px Arial')=>{g.save();g.font=f;g.textAlign='center';g.textBaseline='alphabetic';let m=g.measureText(s);g.translate(x,y+h/2);g.scale(w/m.width,h/(m.actualBoundingBoxAscent||74));g.fillStyle=col;g.fillText(s,0,0);g.restore()}
 const esso=(x,y,r)=>{oval(x,y,r,r*.75,navy);oval(x,y,r*.87,r*.65,white);txt('Esso',x,y,r*1.43,r*.64,red)}
 const mich=(x,y,r)=>{rect(x-r/2,y-r*.106,r,.21*r,'#192958');rect(x-r/2,y+r*.08,r,r*.014,'#f4b711');txt('MICHELIN',x,y,r*.87,r*.113,white,'italic 900 100px Arial');for(let j=0;j<6;j++){oval(x-r*.48,y+r*(-.11+j*.042),r*.055,r*.038,navy);oval(x-r*.48,y+r*(-.11+j*.042),r*.05,r*.032,white)}}
 draw({g,rect,oval,path,txt,esso,mich})
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return m
}
function side(s,window){
 return paint(1300,600,({g,rect,path,txt,esso,mich,oval})=>{
 g.translate(50,-200)
 function orient(x,y,fn){g.save();g.translate(x,y);g.scale(s,1);fn();g.restore()}
 if(s===-1){
 path('M710 240 L719 245 Q741 385 734 475 Q725 573 839 681 L831 693 Q708 585 724 474 Q725 380 710 240',blue)
 path('M900 240 L1212 230 L1220 456 L1202 514 L1121 566 L958 595 L937 507 C842 532 896 471 880 439 L911 430 Q862 515 947 478 L958 411 L921 359 Z',blue)
 path('M1086 570Q1151 554 1191 647Q1136 614 1094 645Z M1081 664 Q1130 685 1229 681L1229 695Q1122 694 1093 678Z',blue)
 }else{
 // Edges meet the bonnet at stations 0.81 m and 0.46 m, then continue onto the apron.
 path('M227 445 L242 445 C239 475 222 515 190 557 L169 555 C198 510 217 478 227 445 Z',blue)
 path('M-4 488 L124 488 C122 523 115 541 84 553 Q48 561 45 583 L31 603 L38 671 L116 651 L116 696 L-30 723Z',blue)
 esso(55,553,16)
 }
 if(window){
 // UV layer clipped to the glass
 orient(831,385,()=>{
 for(const [i,t] of ['G. PANIZZI','H. PANIZZI'].entries()){
 const y=i*18
 rect(-45,y-6,23,14,white);rect(-44,y-5,6,12,blue);rect(-29,y-5,6,12,red)
 txt(t,15,y+1,68,13,white)
 }
 txt('22',-45,43,47,35,'#ff7410')
 })
 return
 }
 path('M355 453C313 474 310 554 342 631 Q348 654 381 656 L695 656 Q730 656 738 604 Q750 505 738 470 L757 289', '#30333c',1.8)
 path('M333 597L742 597','#a9adb0',1.1)
 path('M301 649L352 649 M1065 563L1215 557 M0 564L100 570','#565b60',1.5)
 path('M24 591 L49 583 Q39 632 51 691 L28 692 Q20 654 24 591Z','#0c0f15')
 orient(456,565,()=>{
 rect(-80,-76,160,152,navy);rect(-77,-73,154,146,white);rect(-73,-70,146,33,blk)
 txt('NETWORK Q',0,-54,136,19,white);txt('22',1,16,126,91,blk)
 })
 orient(626,530,()=>{
 g.translate(s===1?0:37,0)
 rect(-67,-43,103,64,'#14afbb');esso(-16,-26,22)
 txt('Ultron',-16,4,93,22,white)
 txt('Clarion',s===1?12:-45,52,160,40,blk,'700 100px Arial')
 txt('C A R   A U D I O     &     B E Y O N D',s===1?10:-47,86,160,10,blk)
 oval(s===1?13:-44,86,7,7,red);txt('&',s===1?13:-44,86,8,8,white)
 })
 if(s===1){g.save();g.translate(901,521);g.rotate(-.31)
 txt('206',0,0,228,60,'#003394','italic 800 100px Arial');txt('www.peugeot.com',1,43,171,11,'#003394','500 100px Arial');g.restore()}
 for(const [x,w,str,c] of [[342,60,'TOTAL OVERHAUL',blk],[399,35,'NGK',red],[468,64,'O Z',blk],[543,68,'PEUGEOT',navy],[637,92,'MONDIAL',red],[759,75,'sparco',navy],[819,32,'LEVY',blk]]){
 orient(x,675,()=>{if(x===759||x===399)rect(-w/2,-12,w,19,c)
 txt(str,0,-3,w*.91,12,x===759||x===399?white:c)
 txt(({399:'SPARK PLUGS',468:'R A C I N G',543:'FINANCEMENT',637:'ASSISTANCE'})[x]||'',0,9,w*.97,6,c)})
 }
 
 orient(977,364,()=>{oval(0,0,19,17,navy);oval(0,0,17,15,white);txt('ICI',0,0,25,12,navy)})
 },window?null:white)
}
export const sideMap=s=>side(s,false)
export const names=s=>side(s,true)
export const rapide=()=>paint(380,35,({txt})=>{txt('PEUGEOT ▼ Rapide',190,18,358,23,white,'italic bold 100px Arial');txt('▼',207,18,27,22,'#ffce00')},navy)
export const banner=()=>paint(1024,72,({txt,oval})=>{txt('GEFCO',512,36,468,56,'#ffd721','italic 900 100px Arial');for(let i=0;i<3;i++)oval(66,14+22*i,14,8,'#e7ff11')},'#0149cb')
export const tag=(t,bg,fg,w=512,h=96)=>paint(w,h,({txt})=>txt(t,w/2,h/2,w*.88,h*.7,fg),bg)
export const plate=rear=>paint(520,112,({txt,oval})=>{
 txt('X400 WRC',260,55,449,79,'#0e1018')
 txt('TOTAL OVERHAUL',260,104,94,8,blk)
 oval(22,92,4,4,'#696965');oval(498,92,4,4,'#696965')
},rear?'#ffbc08':white)
export const hood=()=>paint(1024,600,({g,rect,path,txt,esso})=>{
 path('M438 -5L696 -4L705 57L768 61 C707 -1 864 7 849 61L943 74L882 95 C838 58 766 56 831 148L874 225 C897 279 912 357 986 316L1040 307 L1035 430L952 425L882 366L814 434L813 536L711 615L683 617L715 460L591 412L551 454Q552 540 494 555L488 533Q454 532 451 606L424 606 C358 392 543 455 575 365L521 235 L361 122 L510 100L618 28L517 57Z',blue)
 path('M504 -8L322 137Q279 174 326 368 L407 623','#0342c5',14)
 path('M881 -4 C935 25 1012 108 1027 119 L1027 145 C985 101 921 42 859 -4 Z',blue)
 path('M939 318 L1024 305 L1024 600 L690 600 L743 508 Q860 432 939 318Z',blue)
 path('M955 315 Q1004 332 1025 303 L1025 288 Q972 289 955 315Z',blue)
 path('M815 382L922 310L952 338L836 415Z',blue)
 path('M311 222L714 222L727 365 L300 365Z',white)
 txt('ESSO',512,296,379,107,'#cb0922')
 path('M325 117L671 117L685 170L319 170Z',white)
 txt('Sodexho',502,141,348,48,navy,'italic 600 100px Times')
 path('M322 181L678 181',navy,3)
 for (const s of [-1,1]){
 g.save();g.translate(512+s*437,193);g.rotate(s*1.19);rect(-101,-16,202,32,navy);txt('ICI AUTOCOLOR',0,0,187,23,white);rect(-98,13,195,2,'#fecc18');g.restore()
 if(s<0)esso(20,452,17)
 }
})
export const nose=()=>paint(1024,410,({g,rect,oval,path,txt,mich})=>{
 path('M689 0L1027 0L1027 392Q959 382 882 349L836 302L883 227Q843 195 792 197L749 410L628 410L685 133Q713 103 689 0 Z',blue)
 path('M392 0 L405 0 L524 180 L514 188 Z',blue)
 path('M790 206 Q815 134 848 108 Q878 82 914 109 Q944 121 988 124 Q1004 151 978 172 Q918 151 866 201 Z',white)
 txt('E U R O D A T A C A R',512,132,314,24,navy,'500 100px Arial')
 for(const s of [-1,1]){
 mich(512+s*427,127,113)
 oval(512+s*437,283,64,42,white)
 txt('MAGNETI',512+s*437,269,113,26,navy)
 txt('MARELLI',512+s*437,297,111,26,navy)
 }
 path('M158 101L208 129L215 121L232 169L188 162L193 152L147 124Z',red)
 g.save();g.translate(180,133);g.rotate(.55);txt('TOW',0,0,44,18,white);g.restore()
})
export const boot=()=>paint(1024,512,({g,path,txt,rect,mich})=>{
 path('M779 0L1024 0L1024 98L912 135L881 250L803 260L758 274L655 264Q633 192 740 177C824 144 745 130 779 0Z',blue)
 path('M516 0L537 0L594 144L581 144Z',blue)
 path('M846 405 Q924 437 1024 444 L1024 472 Q893 442 846 405Z',blue)
 rect(414,26,196,42,red);txt('ESSO',512,47,180,32,white)
 for(let s of [-1,1])mich(512+425*s,330,139)
 path('M767 293L792 293L789 352L799 353L780 386L759 349L769 349Z',red)
 g.save();g.translate(781,322);g.rotate(Math.PI/2);txt('TOW',0,0,52,17,white);g.restore()
})

export const wingEsso=()=>paint(185,130,({esso})=>esso(92,65,84),null)

export const crest=()=>paint(128,128,({path})=>{
 path('M44 20L64 11 L78 16 L86 10 L83 30 L79 42 L88 60 L97 61 L112 46 L106 22 L112 13 L120 28 L119 54 L105 68 L91 78 L87 89 L101 111 L96 119 L70 120 L66 116 L77 107 L70 93 L60 83 L46 94 L25 115 L8 117 L12 108 L24 104 L45 72 L39 61 L16 67 L11 62 L9 50 L28 51 L42 48 L49 51 L57 42 L54 37 L37 38 L35 32 L48 28 L48 24 L33 26 L30 18 Z','#c8ccd2')
 path('M41 19L62 12L75 17L65 18L55 26L53 22Z M49 56L67 41L78 57L68 51L54 63Z M35 102L53 74L63 73L47 96Z M72 83L83 74L82 90L91 106Z','#ffffff')
},null)

export const hatchCap=()=>paint(512,120,({path})=>{
 path('M0 0L127 0L105 120L0 120Z M237 0L249 0L253 120L246 120Z',blue)
})
export const carbon=()=>paint(1024,220,({g,rect})=>{
 g.translate(0,0);g.rotate(-.61)
 for(let y=0;y<835;y+=3)for(let x=-164;x<1040;x+=6)rect(x+(y%2)*3,y,3,2,'#2e2f32')
},'#17181c',1)
