import {sin,cos,PI,mix} from './kestrel/math.mjs'
import {lily} from './lily'
import {both,tau} from './carver'
const gold=[0xc78938,5],bronze=[0x916033,6],timber=[0x6a3224,6],silver=[0xc3d6e0,6],crimson=[0xa6191a,6],leaf=[0x1c4936,6],blue=[0x173155,6],dark=[0x271c1c,6]
function floret(g,x,y,z,s,b=0){
 const {oval}=g
 for(let j=0;j<9;j++){
  let a=b+j*2.4,r=s*(.67-.072*j)
  oval([j%3?0x9b1817:0xc7311e,6],x+r*sin(a),y+r*cos(a),z+s*.064*j,s*.46,s*.325,s*.247,{angle:-a,m:12,n:9})
 }
}
function evergreen(g,winter){
 const {cord,cut,panel}=g
 cut(timber,[[23,0,1,0,1],[315,0,16,0,16],[489,0,22,0,21],[499,0,23,0,22]])
 let L=winter?8:9
 for(let j=0;j<L;j++){
  let h=22+j*(winter?50:46),w=(winter?38:27)+j*(winter?20.24:18.87)
  let count=8+j
  for(let i=0;i<count;i++){
   let angle=(i+.26*j)*tau/count
   let ss=sin(angle),cc=cos(angle),q=w*(.958+.045*sin(j*12+i*27)),b=h+36+j*3+4*sin(i*5)
   const surf=(paint,offset,f)=>{
    g.surface(paint,16,10,(u,v)=>{
     let theta=angle+(u-.5)*8.17/count,tip=(1+.056*cos(u*6*PI)+.022*cos(21*u))
     let r=q*v*(tip-offset),a=sin(theta),c=cos(theta)
     let y=mix(h-19,b+12*sin(u*PI),v)+14*sin(v*PI)-f+6*sin(7*u)*v+8*sin(u*9*PI)*v
     return [r*a,y,r*c,c]
    })
   }
   surf([j%2?0x163c37:0x193d39,8],0,0)
   if(winter)surf([0xc7d8e6,6],.069,6)
   if(i%2===0)cord(leaf,[[0,h,0,5],[.71*q*ss,b,.71*q*cc,6],[q*ss,b,q*cc,.316]],{m:6,n:8})
  }
 }
 if(winter)cut(silver,[[0,0,.2,0,.2],[24,0,9,0,10],[47,0,17,0,16]])
}
function window(g,x,y,z,w,h,col,tone){
 const {solid,cord}=g
 solid(col,x,y,z,w,h,10)
 for(let s of [-1,0,1]){
   solid(tone,x+w*.48*s,y,z+5.6,2.8,h+2,2.9)
   solid(tone,x,y+h*.48*s,z+5.6,w+3,2.7,3)
 }
 solid(tone,x,y+h*.53,z+6,w+9,4,8)
}
function architecture(g,k){
 const {panel,solid,cut,spin,cord,oval,ring}=g
 const snow=k==='snow',cottage=k==='house',palace=k==='palace'
 const tile=[0x934029,6],teal=[0x287166,6],frame=[0x334641,6],mortar=[0xcaa67d,6],glow=[0xf6ba4d,6]
 if(palace){
  solid(0xd8a471,0,409,0,407,180,133)
  cut(teal,[[221,0,92,0,12],[259,0,119,0,43],[327,0,155,0,87]],{power:.16})
  for(let n of [-1,0,1]){
   let x=n*182-8,h=n===0?0:132
   cut(0xe2ba8c,[[293,x,34,29,39],[314,x,32,33,39],[499,x,32,33,39]],{power:.28})
   cut(teal,[[h+57,x,1,29,1],[h+92,x,14,29,13],[h+116,x,13,29,14],[h+123,x,22,29,22],[h+163,x,22,29,24],[h+176,x,36,29,36],[h+185,x,37,29,37]],{power:.68})
   if(!n){
    cut(teal,[[130,x,20,0,20],[225,x,30,0,32],[269,x,56,0,52],[313,x,57,0,56]],{power:.34})
    solid(mortar,x,409,68,100,179,47)
    panel(mortar,[[-59,312],[-10,235],[50,312]],71,24)
   }
   cord(gold,[[x,h+(n?51:8),29,1.5],[x,h+68,29,1.7]])
   panel([0xb82720,6],[[x,h+(n?51:11)],[x+56,h+(n?52:16)],[x+47,h+(n?65:28)],[x+58,h+(n?71:45)],[x,h+(n?68:37)]],29,1.3)
  }
  for(let i=-6;i<=6;i++)for(let j=0;j<3;j++){
   window(g,i*30-7,343+51*j,Math.abs(i)<2?94:73,12,j===1?29:24,dark,mortar)
  }
  oval(dark,-12,465,92,15,26,9)
  return
 }
 const w=snow?156:cottage?185:106,c=snow?0x1a3652:cottage?0xf0dbac:0x6a3020
 const x=snow?-11:cottage?12:1,ledge=cottage?288:snow?241:179,wall=96
 solid(c,x,(495+ledge)*.5,0,w*2,495-ledge,202)
 const peak=cottage?60:snow?6:3,rim=snow?silver:cottage?tile:blue
 // Flat gable, pitched eaves and a closed attic. The edge of each roof
 // is cut perpendicular to the wall, with a short overhang.
 for(let s of both)g.surface(c,24,36,(a,t)=>[x+(a-.5)*2*w*t,peak+(ledge+3-peak)*t,101*s,s])
 for(let s of both){
  let end=x+(w+26)*s
  g.surface(rim,18,31,(a,b)=>[mix(x,end,b),mix(peak,ledge,b),mix(-112,112,a),a-.5])
  g.surface(c,12,16,(a,b)=>[mix(x,x+w*s,b),mix(peak,ledge,b),mix(-101,101,a),a-.5])
  g.surface(rim,18,4,(a,b)=>[end,ledge+11*b,mix(-112,112,a),a-.5])
  cord(rim,[[x,peak+4,98,10],[end,ledge+7,99,12]],{m:16,n:31})
 }
 let cx=cottage?-89:snow?101:66,cy=cottage?24:snow?11:28
 solid(cottage?tile:blue,cx,107+cy,-35,45,206,46)
 solid(rim,cx,cy,-35,57,16,55)
 if(snow)solid(silver,cx,cy-5,-35,57,15,59)
 if(cottage){
  let step=[[-74,289],[-74,219],[-40,219],[-40,160],[-15,160],[-15,93],[17,93],[17,39],[40,39],[40,0],[87,0],[87,49],[116,49],[116,101],[142,101],[142,163],[172,163],[172,228],[191,228],[191,290]]
  panel([0xf4ddb1,1],step,107,11,{at:[62,241]})
  for(let s of both){
   let x=s*94+58
   cord(leaf,[[x,489,109,3],[x+18*s,363,114,3],[x-9*s,331,117,4],[x-49*s,305,136,1]])
   for(let i=0;i<7;i++){
    let q=x+sin(i*2.1)*16,y=316+20*i
    cord(leaf,[[x,y+3,96,3],[q+4,y+4,109,3],[q,y,127,2]],{m:8})
    floret(g,q,y,127,8+i%3,i)
   }
  }
  for(let x of [-122,-22,131])window(g,x,380,104,37,53,blue,frame)
  window(g,56,192,118,64,63,blue,frame)
 }else if(snow){
  for(let y of [247,363,452])solid(silver,x,y,99,w*2.06,11,27)
  for(let i of [149,294])window(g,-17,i,109,42,59,glow,blue)
  for(let s of both)window(g,-23+s*77,408,109,27,47,glow,blue)
  for(let j=-3;j<=3;j++)oval(silver,j*50-10,490,93,47,9+4*sin(j),23)
 }else{
  for(let y of [148,251,349,436]){
   solid(timber,0,y,105,w*2.125,9,16)
   for(let x of [-63,-8,54])window(g,x,y+38,103,19,39,glow,timber)
  }
 }
 let door=cottage?58:snow?-25:-3
 solid(cottage?teal:blue,door,449,107,cottage?72:50,87,14)
 oval(cottage?teal:blue,door,410,106,cottage?35:24,28,10)
 oval(gold,door-14,454,117,3,3,3)
}
export function object(g){
 const {key:k,W,H,cut,spin,ring,panel,solid,oval,cord,surface}=g
 const line=(c,a,b,w)=>cord(c,[[...a,w],[...b,w]],{m:12,n:8})
 const jewel=(x,y,z,w,c=gold)=>oval(c,x,y,z,w,w*1.5,w,{m:6,n:4})
 if(['palace','snow','village','house'].includes(k))architecture(g,k)
 else if(['pine','fir'].includes(k))evergreen(g,k==='fir')
 else if(k==='glass'||k==='lens'){
  let m=k==='glass',y=m?277:146,r=m?144:134,h=m?191:134
  oval(0x275872,0,y,0,r,h,13,{m:106,n:64})
  for(let j of [-1,1])ring([0x9a6931,8],0,y,j*8,r+2,h+2,m?8:5)
  if(m){
   ring(bronze,0,y,0,163,207,7)
   for(let j=0;j<24;j++){
    let pts=[]
    for(let i=0;i<3;i++){
     const a=tau*(j+i*.5)/24,u=i%2===1?0:1
     pts.push([sin(a)*(150+18*u),y+cos(a)*(196+18*u),8,2.3])
    }
    cord([0xa2733c,8],pts)
    if(j>3&&j<21){let a=tau*(j+.3)/24;cord([0x856133,8],[[151*sin(a),y+195*cos(a),3,4],[176*sin(a-.053),y+207*cos(a-.053),3,.38]],{m:7})}
    if(j%3===0)jewel(...pts[0].slice(0,3),10)
   }
   for(let s of both){
    cord(gold,[[s*11,40,0,6],[s*26,65,0,5],[s*59,86,0,6]])
    panel(gold,[[s*10,54],[s*37,13],[s*57,14],[s*118,54],[s*81,46],[s*66,59],[s*47,46]],1,8)
    cord(bronze,[[s*11,35,8,8],[s*17,2,5,1]])
   }
   oval(bronze,0,46,6,23,38,20)
  }else{
   spin(bronze,[[267,16],[278,32],[293,23],[300,17],[363,24],[427,19],[478,11],[490,16],[500,3]])
   for(let [y,r] of [[287,24],[310,14],[458,14],[487,13]])ring(gold,0,y,0,r,r,4,1)
  }
 }else if(k==='bloom'){
  for(let s of both)panel(leaf,[[45,209],[106,66],[157,27],[249,4],[225,104],[163,182]].map(([x,y])=>[x,s===1?y:H-y]),-50,17)
  for(let j=0;j<28;j++){
   const t=j*2.39996,k=1-j/31,r=k*168
   surface([0xb82520,8],28,20,(u,v)=>{
    let a=t+(u-.5)*(1.58+.38*k),d=r*(.37+.885*v)+11*sin(u*PI)
    let h=-14+j*4.2+50*sin(PI*v*.784)*sin(u*PI)+10*cos(a*4.5)
    return [-14+d*sin(a),235+d*cos(a),h,1]
   })
  }
  oval([0x7e161a,6],-14,237,-36,173,178,52)
 }else if(k==='coach'){
  cut(0xe49b25,[[66,1,38,0,39],[80,0,83,2,80],[117,0,128,2,110],[165,1,154,1,123],[224,1,160,0,125],[285,0,133,1,115],[334,3,89,0,68],[361,1,25,0,23]],{flute:.042,pleats:10,m:112})
  spin(gold,[[0,3],[16,10],[37,24],[48,29],[53,19],[72,31],[79,55]])
  for(let j=0;j<8;j++)cord(gold,[[28*sin(j),54,27*cos(j),4],[32*sin(j),29,33*cos(j),2]])
  for(let s of both){
   cord(gold,[[s*84,85,21,3],[s*138,132,54,6],[s*144,237,44,6],[s*83,330,42,5]])
   cord(bronze,[[s*12,372,6,5],[s*122,356,13,7],[s*165,309,16,5],[s*212,252,12,4],[s*233,262,6,6]])
   const x=s*168
   line(gold,[x,124,0],[x,216,0],4)
   oval(gold,x,168,1,14,22,14,{m:8,n:6})
   for(let side of both){
    const rr=side<0?77:54,u=side<0?-165:169,v=side<0?345:367,z=s*129
    ring(gold,u,v,z,rr,rr,6)
    ring(timber,u,v,z-2,rr+5,rr+5,3)
    for(let j=0;j<12;j++)line(bronze,[u,v,z],[u+sin(tau*j/12)*rr,v+cos(tau*j/12)*rr,z],3)
    oval(gold,u,v,z,14,14,13)
   }
  }
  for(let side of both)line(dark,[side*167,356,-128],[side*167,356,128],6)
  // Cross-springs, footboard brackets and wheel hubs tie the carriage to the axles.
  for(let s of both){
   cord(bronze,[[s*162,356,0,8],[s*118,363,0,7],[s*67,327,0,10]])
   line(bronze,[s*120,352,0],[s*149,332,118],5)
   line(gold,[s*144,165,0],[s*168,166,0],3)
   line(bronze,[s*23,328,48],[s*24,382,116],4)
   for(let i of both)line(bronze,[s*160,356,i*112],[s*(s>0?169:165),s>0?367:345,i*129],8)
  }
  solid(gold,0,383,124,61,6,32)

 }else if(k==='sleigh'||k==='sled'){
  const cold=k==='sleigh',base=cold?silver:crimson,frame=cold?gold:timber
  for(let s of both){
   const z=s*(cold?88:71),offset=s>0?0:-31
   if(cold){
    panel(0x798da9,[[-245,19],[-151,15],[-85,41],[4,77],[23,142],[78,178],[123,139],[65,226],[-161,193],[-199,101]],z,9,{at:[-68,131]})
    cord(silver,[[-238,26,z,9],[-155,50,z,12],[-60,88,z,11],[-25,107,z,9],[-49,113,z,3],[-4,168,z,6],[54,181,z,5],[81,131,z,4],[53,50,z,8],[71,12,z,6],[99,35,z,4],[93,54,z,1]])
    cord(gold,[[-239,238+offset,z,7],[-115,251+offset,z,6],[72,270+offset,z,6],[126,258+offset,z,7],[135,183+offset,z,6],[83,133+offset,z,1]])
    for(let x of [-134,46]){
     cord(gold,[[x,183,z,6],[x+17,204,z,4],[x,213,z,5],[x-15,241+offset*.4,z,5],[x+9,258+offset,z,4]])
    }
   }else{
    let red=[0x9e2421,6]
    panel(red,[[57,147],[94,69],[141,41],[228,28],[198,144],[59,182]],z,7)
    panel(red,[[-152,97],[-53,115],[-46,193],[-135,180]],z,6)
    cord(red,[[-105,195,z,9],[12,166,z,8],[210,141,z,10]])
    cord(red,[[-107,203+offset,z,6],[-112,182+offset,z,9],[-139,198+offset,z,12],[-149,259+offset,z,10],[-102,306+offset,z,10],[-24,308+offset,z,9],[223,243+offset,z,10],[244,218+offset,z,7]])
    for(let x of [0,157])line(timber,[x-21,165,z],[x+1,300-x*.23+offset,z],10)
   }
  }
  if(cold){
   solid(blue,-22,166,0,261,24,181)
   solid(silver,4,214,0,22,25,179)
   solid(silver,87,201,0,7,19,176)
   cord(silver,[[79,119,85,3],[99,91,50,6],[105,92,-81,5]])
   panel(silver,[[91,90],[143,87],[182,169],[151,204],[66,213]],79,7)
   panel(blue,[[-186,26],[-101,23],[-12,71],[69,101],[42,146],[-150,109]],-71,12)
   solid(silver,112,155,0,27,105,159)
   cord([0x78442c,8],[[-181,211,-85,5],[0,227,-85,6],[153,250,-85,7],[199,232,-85,7],[214,188,-85,7],[175,108,-85,6],[152,73,-85,3]])
   cord([0xe4eaf1,8],[[150,145,-75,8],[125,77,-69,8],[131,27,-62,7],[151,11,-60,6],[161,36,-54,2]])
   panel([0x809dbb,8],[[115,106],[170,83],[207,139],[176,182],[86,189]],-79,9)
   line(silver,[163,151,-78],[159,158,80],8)
   cord(gold,[[107,87,-91,5],[122,38,-84,4],[151,15,-79,5],[159,35,-76,2]])
  }else{
   for(let i=0;i<6;i++)solid(timber,54,166,-72+i*25,294,14,22)
   panel(crimson,[[-45,128],[-33,71],[52,29],[163,20],[142,109],[64,143]],-65,9)
   cord([0x861915,8],[[-65,140,-65,6],[-109,152,-65,12],[-143,221,-65,8],[-186,226,-65,8],[-227,198,-65,9],[-237,156,-65,10],[-219,113,-65,9],[-204,112,-65,7],[-211,128,-65,2]])
   for(let s of both)line(crimson,[-129,133,s*67],[-128,159,0],11)
   line(crimson,[-138,128,-65],[-129,129,71],8)
   solid(crimson,198,91,0,18,117,139)
  }
 }else if(k==='lamp'){
  const x=-37
  cut(0xc88c32,[[72,x,15,0,15],[98,x,33,0,33],[189,x,122,0,117],[221,x,111,0,105],[411,x,95,0,93],[469,x,114,0,109],[493,x,88,0,82]],{m:8,n:77})
  for(let i=0;i<6;i++){
   let a=tau*i/6+.51
   let u=sin(a),v=cos(a)
   line(bronze,[x+112*u,193,111*v],[x+89*u,441,91*v],6)
   line(gold,[x+32*u,111,33*v],[x+121*u,193,118*v],3)
  }
  for(let [y,w] of [[102,38],[195,115],[420,95],[468,108]])ring(bronze,x,y,0,w,w,6,1)
  cord(bronze,[[-148,162,1,4],[-139,72,0,4],[-87,16,0,5],[-36,5,0,5],[24,22,0,5],[68,78,0,5],[73,165,0,4]])
  for(let s of both){
   cord(bronze,[[x+s*86,170,0,5],[x+s*101,165,0,5],[x+s*108,150,0,4]])
   ring(gold,x+s*108,150,0,8,9,3)
  }
  for(let j=0;j<8;j++)cord(crimson,[[61,414,59,3],[95,448,69,7],[121+5*j,492-j*4,66,2]])
 }else if(k==='flake'){
  for(let i=0;i<6;i++){
   let a=i*PI/3
   const xy=(r,a1=a)=>[r*sin(a1),250-r*cos(a1)]
   panel([0x82bdd4,8],[xy(0),xy(83,a-.39),xy(197,a-.172),xy(249),xy(197,a+.172),xy(83,a+.39)],0,22)
   for(let s of both){
    for(let [r,l,b] of [[90,66,.54],[147,68,.37]]){
     let p=xy(r),t=xy(r+l,a+s*b)
     cord(silver,[[...p,0,10],[...xy(r+l*.66,a+s*b*.628),0,15],[...t,0,.4]],{m:6})
    }
   }
  }
  for(let j=0;j<6;j++){
   const angle=tau*(j+.5)/6
   cord(silver,[[0,250,0,30],[65*sin(angle),250-65*cos(angle),0,19],[122*sin(angle),250-122*cos(angle),0,1]],{m:6})
  }
  jewel(0,250,12,22,blue)
 }else if(k==='crystal'){
  const point=(x,h,w,z,c=0x75acd4)=>cut(c,[[h,x,1,z,1],[h+w*1.8,x,w,z,w],[476,x*.876,w*1.4,z,w*1.512]],{m:6,n:28})
  point(0,0,65,-67)
  for(let s of both){
   point(71*s,71,24,-54)
   point(124*s,164,22,-34)
   point(137*s,314,16,42)
   point(166*s,409,25,9)
   solid(0x709dc7,74*s,371,28,39,116,134)
  }
  solid(blue,0,392,15,141,89,151)
  for(let i=0;i<3;i++)solid(0x8abbd6,0,438+i*23,52+i*28,203+i*22,26,176)
  for(let j of both)cord(silver,[[0,106,-11,5],[j*38,164,-23,6],[j*59,244,-43,5],[j*51,332,-32,6]])
 }else if(k==='shoe'){
  cut(0xac2417,[[26,-94,145,1,92],[111,-94,130,2,94],[152,-94,120,1,86],[274,-88,104,0,91],[343,-96,110,0,91],[422,-125,74,0,91]],{power:.673,shape:(x,y,z,c,s,b)=>[x,y-(x+98)*.118*(1-b),z,c]})
  oval(timber,-89,33,2,148,11,88,{angle:-.118})
  cord([0xb5281c,1],[[-136,343,1,16,23],[-114,326,0,92,87],[-30,326,1,96,83],[54,373,1,63,91],[127,391,0,47,83],[196,376,0,34,58],[242,332,0,.436,2]],{m:64,n:74})
  solid(timber,-138,427,0,119,48,168)
  cut([0x932812,8],[[28,-94,139,1,94],[106,-94,131,1,96],[145,-94,109,1,94],[274,-94,109,1,92],[378,-94,112,1,95],[416,-111,86,1,85]],{power:.684,shape:(x,y,z,c,s,b)=>[x,y-.127*(x+94)*(1-b),z,c]})
  cord([0x713621,8],[[-141,411,1,9,83],[1,431,0,9,88],[100,438,0,11,76],[191,408,0,10,53],[238,338,0,1.6,7]])
  for(let s of both)cord(timber,[[-204,410,68*s,9],[-113,415,84*s,11],[103,445,s*77,8],[191,411,s*42,7],[240,335,7*s,2]])
 }else if(k==='boat'){
  for(let s of both){
   const z=s*74
   cord([0x693323,1],[[-245,52,0,5],[-197,133,z*.73,13],[-115,170,z,13],[83,167,z,14],[194,136,z*.67,12],[229,51,0,3]])
   cord(gold,[[-243,57,0,5],[-139,98,z*.88,5],[34,108,z,5],[158,95,z*.72,5],[225,53,0,5]])
   surface([0x643321,8],68,21,(a,b)=>{
    let x=-240+471*a,d=Math.pow(sin(PI*a),.535)
    return [x,51+(60+72*b)*d,z*d*(1-.245*b),1]
   })
  }
  surface([0x623421,8],68,18,(a,b)=>{
   const x=-240+471*a,d=Math.pow(sin(PI*a),.535)
   return [x,51+(132+9*sin(PI*b))*d,(b-.5)*112*d,1]
  })
  for(let s of both)surface([0x693224,8],78,16,(a,b)=>{
   let x=-240+471*a,d=Math.pow(sin(PI*a),.535)
   return [x,51+(60+72*b)*d,74*s*d*(1.-.98*b),1]
  })
  oval(timber,-5,162,0,166,20,62)
  for(let x of [-118,-38,69,134])solid(timber,x,124,0,19,12,129)
  cord(gold,[[221,68,0,7],[205,28,0,6],[228,7,0,6],[242,28,0,5],[226,27,0,1]])
 }else if(k==='gate'){
  g.part(-6)
  const green=[0x11474a,6]
  for(let j=-3;j<4;j++){
   let x=j*39,h=58+j*j*6
   solid(green,x,(481+h)/2,0,34,481-h,28)
   panel(green,[[x-17,h],[x,h-8],[x+16,h]],0,14)
  }
  for(let s of both){
   g.part(-1)
   let x=176*s
   solid(0x9e8e7f,x,279,0,68,432,64)
   solid(0xa99c85,x,437,0,77,116,83)
   solid(0xe4c898,x,82,0,74,27,75)
   oval(gold,x,37,0,21,31,22)
   solid(green,s*139,284,0,31,416,43)
   cord(leaf,[[s*105,401,37,4],[s*151,367,48,3],[s*212,308,46,4],[s*180,244,46,4],[s*109,188,31,2]])
  }
  g.part(-6)
  for(let y of [153,401])solid(green,0,y,24,262,22,17)
  cord(green,[[-141,131,0,14],[-95,57,0,14],[0,27,1,13],[108,62,0,13],[140,122,0,14]])
  for(let s of both){
    g.part(-6)
    cord(gold,[[65,306,39,3],[65+21*s,286,39,4],[65+19*s,270,39,4],[65+s*10,269,39,4],[65,277,39,3]])
    g.part(-1)
    for(let j=0;j<8;j++){
      const a=s*(122+77*sin(PI*j/8)),b=389-j*27
      oval([0xcd872e,8],a,b,49,6,14,3,{angle:s*(.78+.793*(j%2))})
      cord(leaf,[[s*147,b+9,21,2],[a,b,49,1.7]],{m:7})
    }
  }
 }else if(k==='stove'){
  cut(0xd8c09f,[[0,0,20,0,20],[29,0,22,0,22],[51,0,69,0,65],[112,0,73,0,74],[116,0,117,0,101],[131,0,146,0,123],[149,0,124,0,104],[377,0,129,0,107],[393,0,148,0,117],[474,0,155,0,123],[484,0,148,0,124]],{m:12,n:100})
  for(let [y,w] of [[46,57],[93,76],[127,137],[378,141],[462,154]])ring(blue,0,y,0,w,w*.82,7,1)
  solid([0x742a13,1],0,301,106,141,149,32)
  for(let s of both)solid(bronze,s*124,488,53,28,24,32)
 }else if(k==='comb'){
  for(let i=0;i<10;i++){
   let x=(i-4.5)*43
   cord([0xb98338,8],[[x,175+27*(x/197)**2,0,19],[x*.99,239,0,16],[x*.91,386,0,6],[x*.908,400,0,2]],{m:20})
  }
  cord([0xb98338,8],[[-211,230,-3,19],[-150,160,-3,30],[0,134,-3,49],[150,160,-3,30],[211,230,-3,19]])
  for(let i of [-1,0,1]){
   oval([0xb98338,8],i*147,82+44*Math.abs(i),-3,78,74,22)
   floret(g,i*147,73+47*Math.abs(i),25,i===0?57:48)
  }
  cord([0xb98338,8],[[-207,243,0,18],[-116,207,0,18],[0,193,0,18],[116,207,0,18],[207,243,0,18]])
  for(let s of both)for(let j=0;j<3;j++)oval(leaf,s*(79+62*j),116+24*j,25,12,38,7,{angle:-.8*s})

 }else if(k==='fish'){
  cord([0x755341,8],[[-249,91,0,5],[-184,99,0,39,24],[-89,102,1,59,41],[-12,102,0,51,40],[109,102,0,32,20],[177,100,0,12]],{m:52,n:55})
  panel([0x604233,8],[[153,92],[246,48],[227,93],[248,137],[157,113]],0,7)
  for(let s of both)oval([0x362417,8],-194,86,s*25,13,13,7)
  panel([0x845636,8],[[-130,59],[-92,3],[-44,11],[61,54],[9,86]],0,6)
  panel([0x73533c,8],[[-156,115],[-124,181],[-96,209],[-111,141]],2,5)
  panel([0x6d442f,8],[[-53,149],[13,186],[69,142]],-5,4)
  for(let s of both)panel([0x91623d,8],[[-144,128],[-78,86],[-64,94],[-74,125],[-115,136]],s*37,4)
 }else if(k==='pot'){
  spin(0x26232a,[[193,187],[221,189],[234,170],[324,217],[368,208],[423,178],[468,112],[491,105]],{m:105,n:77})
  ring(gold,0,210,0,186,186,9,1)
  oval([0xe79629,8],0,198,0,165,18,165)
  for(let s of both)ring(bronze,184*s,193,0,21,21,6)
  cord(gold,[[-178,189,0,6],[-154,96,0,7],[-83,25,0,7],[0,7,0,7],[83,25,0,7],[154,96,0,7],[178,189,0,6]],{m:15,n:73})
 }else if(k==='bed'){
  lily(g)
 }else if(k==='knife'){
  spin(0x98a7b0,[[192,45,13],[233,51,15],[341,44,13],[419,27,9],[500,.2,.15]],{m:8,n:46})
  spin([0x9a4720,6],[[7,20],[41,29],[106,39],[147,24],[188,32]],{m:10})
  cord(silver,[[-88,212,0,8],[-51,203,0,10],[0,217,0,16],[51,203,0,10],[88,212,0,8]])
  for(let s of both)for(let i of [0,1])jewel(s*32,105+i*26,6,19,bronze)
  ring(gold,0,32,0,38,38,4,1)
 }else if(k==='bell'){
  spin(0x865027,[[76,59],[108,102],[142,113],[176,112],[266,126],[336,147],[373,174],[422,194],[446,170]],{m:107,n:73})
  oval(dark,0,431,0,176,25,171)
  cord(bronze,[[-40,85,0,11],[-48,44,0,11],[0,22,0,11],[48,44,0,11],[40,85,0,11]])
  line(bronze,[0,0,0],[0,96,0],17)
  for(let [y,w] of [[132,112],[151,111],[164,112],[283,132],[313,142],[364,171],[418,191]])ring(gold,0,y,0,w,w,3.7,1)
  oval(bronze,0,456,0,25,23,25);line(dark,[0,429,0],[0,496,0],14)
 }else if(k==='bridge'){
  cut(0x1d4747,[[134,0,203,0,81],[154,0,198,0,79],[249,0,187,0,72],[263,0,185,0,69]],{power:.124})
  for(let y of [153,247])solid([0x285658,6],0,y,0,392,16,162)
  for(let s of both)solid([0x1d3b3c,6],156*s,267,0,44,24,129)
  for(let i=0;i<25;i++){
   let x=sin(2.399*i)*176,y=25+Math.abs(x)*.215+46*(1+sin(4.81*i))*.5,z=59*cos(2.399*i)
   cord(leaf,[[x*.819,149,0,3],[x*.85,127,z*.7,3],[x,y,z,2]])
   for(let j of both)oval(leaf,x+13*j,y+28,z+14,9,21,4,{angle:j*.751,m:12,n:8})
  }
  for(let [x,y,r,z] of [[-160,82,21,9],[-111,93,25,69],[-75,40,19,3],[-39,79,22,30],[29,115,20,71],[74,43,22,5],[101,95,26,58],[164,69,18,3],[-232,162,14,17],[229,158,15,18]])floret(g,x,y,z,r,1.57*x)
  for(let s of both){
   cord(leaf,[[s*118,121,50,2],[s*195,130,55,3],[s*220,158,39,2],[s*221,195,52,2],[s*206,246,42,1]])
   for(let j=0;j<8;j++)oval(leaf,s*(105+20*j),112+8*j,66,8,18,4,{angle:s*(j%2?1:-1)})
  }
  for(let j=0;j<12;j++){
   let t=j/11,x=-211+t*173,y=205+117*sin(t*2.57)
   oval([0x36572b,8],x+(j%2?8:-8),y,33,7,16,4.5,{angle:.88*sin(j*2.41)})
   cord(leaf,[[x,y,33,1.4],[-219+194*t,207+116*sin(t*2.57),37,1.6]],{m:7})
  }
  cord(leaf,[[-219,207,44,2],[-167,301,44,2],[-112,327,29,1.9],[-51,308,29,1.69],[-25,268,42,.52]])
 }else return false
 return true
}
