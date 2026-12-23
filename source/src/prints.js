import {T,TAU,PI,rng,sin,cos} from './engine'
import {roman,chapters,story} from './story'
let c
const gold='#a77734',red='#8b232d',ink='#222031',mid=600
function surface(d=1.5,bg='#fff'){
 if(!location.search.includes('render')&&matchMedia('(max-width:760px)').matches)d=Math.min(d,.86)
 let a=document.createElement('canvas');a.width=1200*d;a.height=1600*d;c=a.getContext('2d');c.scale(d,d);c.fillStyle=bg;c.fillRect(0,0,1200,1600);c.lineCap=c.lineJoin='round'
}
function finish(){
 const t=new T.CanvasTexture(c.canvas);t.anisotropy=8;return t
}
function pen(s,w=2){c.fillStyle=c.strokeStyle=s;c.lineWidth=w}
function place(x,y,a=0,sx=1,sy=sx){c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy)}
function path(s,f=false){if(f)c.fill(new Path2D(s));else c.stroke(new Path2D(s))}
function line(...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
function circle(x,y,r,f=false){c.beginPath();c.arc(x,y,r,0,TAU);if(f)c.fill();else c.stroke()}
function letter(s,x,y,size,font='Story',spacing=0,max=1060){
 c.font=size+'px '+font;c.letterSpacing=spacing+'px';c.textAlign='center';c.fillText(s,x+spacing*.5,y,max);c.letterSpacing='0px'
}
function flare(x,y,a){
 place(x,y,0,a);path('M0 -1 Q.08 -.07 .78 0 Q.06 .07 0 1 Q-.06 .07 -.78 0 Q-.08 -.07 0 -1',true);c.restore()
}
function snow(x,y,r,w=3){
 place(x,y,0,r/100);c.lineWidth=w
 for(let i=0;i<6;i++){
 c.rotate(PI/3);line(0,0,0,-96);line(-16,-71,0,-56,16,-71);line(-21,-52,0,-34,21,-52)
 line(-8,-92,0,-84,8,-92);line(-13,-21,0,-32,13,-21);circle(0,-97,3.2,true)
 }c.restore()
}
function leaf(x,y,a,s){
 place(x,y,a,s/40);path('M0 0 Q-19 -18 0 -42 Q18 -15 0 0',true);c.restore()
}
function vine(x,y,a,n,s){
 place(x,y,a,s)
 for(let i=0;i<n;i++){
 path('M0 0 C-28 -32 28 -68 0 -100')
 leaf(-7,-32,-.94,37);leaf(7,-66,.96,37)
 line(0,-50,24,-69);circle(26,-71,5,true);line(0,-50,-24,-70);circle(-25,-72,4,true)
 c.translate(0,-100)
 }c.restore()
}
function border(col,heavy=false){
 pen(col,heavy?5:2);c.strokeRect(55,54,1090,1492);c.lineWidth=2;c.strokeRect(68,67,1064,1466)
 for(let y of [0,1])for(let x of [0,1]){
 place(x?1200:0,y?1600:0,0,x?-1:1,y?-1:1)
 c.lineWidth=heavy?4:2
 path('M205 68 Q205 112 151 115 Q111 115 111 154 Q111 197 68 199 M252 68 Q170 72 149 149 Q75 172 68 242')
 snow(102,103,26,6);flare(157,154,21)
 if(heavy){vine(107,250,PI,5,1.09);vine(252,104,PI/2,3,1.18);flare(105,800,30)}
 c.restore()
 }
}
function deer(){
 // copperplate silhouette with bifurcated antlers
 path('M-162 15 Q-173 3 -196 -3 Q-189 15 -171 28 Q-185 56 -157 77 L-186 125 L-166 198 L-145 200 L-154 185 L-159 133 L-108 91 Q-55 106 4 79 L12 122 L-16 193 L3 193 L9 184 L34 129 L49 85 L92 105 L131 158 L147 154 L106 88 L74 59 Q95 31 99 -34 L107 -88 Q117 -103 129 -94 L163 -101 L165 -116 L125 -128 L105 -141 L81 -137 Q57 -160 44 -158 Q48 -130 70 -119 Q39 -51 5 -27 L12 -41 Q-10 -34 -25 -6 Q-90 1 -119 0 Q-141 -2 -162 15 Z',true)
 path('M-116 75 L-104 118 L-55 165 L-41 165 L-45 153 L-77 109 L-72 79Z',true)
 for(const side of [-1,1]){
 place(93,-127,0,side*.93,1)
 path('M0 0 Q3 -37 54 -54 Q101 -77 126 -164 M53 -53 Q105 -55 146 -113 M28 -43 Q68 -69 58 -130 M79 -73 Q75 -124 94 -158 M111 -127 L111 -185 M11 -30 Q29 -61 14 -90')
 c.restore()
 }
 pen('#000',3);circle(116,-118,4,true)
 for(let i=0;i<11;i++)line(87-i*3,-86+i*11,77-i*4,-70+i*11)
 for(let i=0;i<9;i++)circle(-135+i*14,29+sin(i*2)*10,3,true)
}
function fir(x,y,size){
 place(x,y,0,size)
 line(0,0,0,-92)
 for(let j=1;j<=6;j++){
 let w=5+j*3,b=-94+12*j
 path('M0 '+(b-23)+' Q'+(w*.55)+' '+b+' '+w+' '+(b+6)+' Q0 '+b+' '+(-w)+' '+(b+6)+' Q'+(-w*.6)+' '+b+' 0 '+(b-23),true)
 }c.restore()
}
export function cover(){
 surface(1.75,'#000');border('#fff',true);let r=rng(35)
 pen('#fff');snow(mid,191,70,4)
 for(let i of [-1,1]){place(600,191,0,i,1);line(93,0,312,0);flare(325,0,13);c.restore()}
 letter('T H E',mid,320,68,'Cover',8)
 letter('Snow',mid,490,191,'Cover',5,882)
 letter('Queen',mid,641,176,'Cover',5,878)
 pen('#fff',3);circle(mid,1033,282);circle(mid,1033,295)
 for(let i=0;i<144;i++){let a=TAU*i/144;circle(600+cos(a)*312,1033+sin(a)*312,i%6?1.8:4.6,true)}
 place(600,1033);c.beginPath();c.arc(0,0,278,0,TAU);c.clip()
 pen('#fff',2)
 for(let i=0;i<120;i++){
 let x=r()*548-274,y=r()*464-268
 if(y<0||Math.abs(x)>154)flare(x,y,2+r()**5*13)
 }
 for(let i=0;i<26;i++){
 let x=r()*529-275,y=160+r()*70
 if(Math.abs(x)>137)fir(x,y,.75+r()*2.42)
 }
 for(let i=0;i<32;i++){let y=171+i*4;path('M-280 '+(y-17)+' Q-15 '+(y+14)+' 291 '+(y-32))}
 place(-11,31,0,.743);pen('#fff',9);deer();c.restore();c.restore()
 pen('#fff',2);snow(214,1032,52,5);snow(986,1032,52,5)
 for(let i=0;i<48;i++){
 let x=170+r()*860,y=719+r()*623
 if(Math.hypot(x-600,y-1033)>346&&Math.abs(y-1032)>77)flare(x,y,4+r()*16)
 }
 letter('HANS CHRISTIAN ANDERSEN',600,1441,47,'Story',5,830)
 return finish()
}
function vignette(ch){
 let r=rng(31+ch)
 place(600,1253)
 pen('#425568',2)
 const pos=x=>55-25*cos(x/76)-.00054*x*x
 for(let j=0;j<8;j++){c.beginPath();for(let i=-272+j*25;i<273-j*25;i++)c.lineTo(i,pos(i)+j*6);c.stroke()}
 for(let i=0;i<24;i++){let x=(r()-.5)*480;if(Math.abs(x)>89)fir(x,pos(x),.37+1.11*r())}
 pen(red,2);snow(0,-51,55,4);circle(0,-51,72)
 for(let i=0;i<16;i++)flare((r()-.5)*400,-r()*130-42,2+r()*7)
 c.restore()
}
export function page(i){
 surface(1.5)
 const {chapter,title,text}=story[i]
 border(gold);pen(red);letter('PART  '+roman[chapter],600,198,38,'Story',8)
 pen(ink);letter(title,600,334,94,'Story',-1,930)
 pen(gold);line(355,407,546,407);line(654,407,845,407);snow(600,407,29,6)
 let fs=58,lines=[]
 do{
 lines=[];let line='';c.font=fs+'px Story'
 for(let w of text.slice(1).split(' ')){
 let s=line?line+' '+w:w
 if(c.measureText(s).width>(lines.length<2?775:915)){lines.push(line);line=w}
 else line=s
 }lines.push(line)
 if(lines.length<=8)break;fs--
 }while(fs>43)
 let y=543
 pen(red);letter(text[0],214,y+fs*1.22,fs*2.82,'Story',0,140)
 pen(ink);c.font=fs+'px Story';c.textAlign='left'
 lines.forEach((s,j)=>{let x=j<2?289:145;c.fillText(s,x,y+j*(fs*1.30))})
 vignette(chapter);pen(gold);line(413,1442,524,1442);line(676,1442,787,1442)
 pen(ink);letter(String(i+1),600,1457,54)
 return finish()
}
export function plate(){
 surface();border('#b1824d')
 pen('#c9a371',2);circle(mid,831,480);circle(mid,831,467)
 for(let i=0;i<48;i++){place(mid,831,i*TAU/48);flare(0,499,i%4?9:23);c.restore()}
 pen('#956f45',2);snow(600,224,67);letter('T H E   S N O W   Q U E E N',mid,1461,34,'Story',3)
 return finish()
}
export function eternity(){
 surface(1,'#173b58');pen('#fff');place(600,800,0,1,3.8);letter('ETERNITY',0,66,175,'Story',12,1130);c.restore();return finish()
}
