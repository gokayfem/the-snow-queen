import {PI,sin,cos,smooth,mix} from './kestrel/math.mjs'
import {both,tau,at} from './carver'
const gold=[0xd99a34,5],ice=[0xd7e9f6,6],white=0xefdaba,dark=0x282035
// Offsets in drawing units. Each eye line is measured separately from the
// collar, so a high crown or wide hat never dictates the size of a skull.
// x, eyes, half cheek, crown, point of chin, complexion, hair, front depth
export const faces={
 kay:[0,78,44,24,119,0xe99e72,0xd79b49,2],
 queen:[1,105,21,75,128,0xd6dce6,0xe1ebf7,4],
 wizard:[2,126,28,99,160,0xe28c5e,0xf1dec6,8],
 robber:[1,110,41,57,150,0x93462f,0x231c27,12],
 old:[5,79,38,35,125,0xe59b79,0xaaa09b,5],
 princess:[0,94,31,54,126,0x994730,0x161826,7],
 prince:[3.9,59,27,21,95,0xe49e76,0xab4e21,5],
 lap:[0,91,42,48,141,0xe59870,0x63514a,13],
 finn:[5,61,32,20,101,0xb76d49,0xe5d8cb,4],
 pupil:[-1,130,52,75,183,0x554165,0x19142c,5],
 angel:[7,98,41,55,140,0x934535,0xe3a534,6]
}
export function head(g){
 const {key:k,part,cut,cord,spin,oval,panel,ring,surface}=g
 const [x0,e,R,top,chin,skin,hair,Z]=faces[k]
 const fac=[skin,3],mane=[hair,4],ear=[skin,7]
 const y1=top,y2=chin,e1=e-top,e2=chin-e
 const sideburn=k==='robber'||k==='pupil'
 // A single closed strip of transverse sections runs from the skull
 // through the gonial angle, under the chin, down the nape and into the coat.
 // Front and back heights are independent so the jaw runs UP towards the ears.
 // Columns are ring index, anterior height, posterior height, half-width,
 // anterior depth and posterior depth. Depth is positive toward the nose.
 const h=e2,ratio=(k==='queen'||k==='wizard'||k==='prince')?.955:1
 const base=k==='wizard'?193:k==='pupil'?206:chin+36
 const profile=[
  [0,top,top,0,Z-6,Z-6],
  [1,top+e1*.139,top+e1*.12,.62,Z+.575*R,Z-.728*R],
  [2,top+e1*.39,top+e1*.37,.895,Z+.881*R,Z-.945*R],
  [3,top+e1*.69,top+e1*.6,.993,Z+1.04*R,Z-1.046*R],
  [4,e,e-.113*h,.977,Z+1.041*R,Z-1.029*R],
  [5,e+.258*h,e+.103*h,.944,Z+1.032*R,Z-.946*R],
  [6,e+.49*h,e+.275*h,.872,Z+1.007*R,Z-.872*R],
  [7,e+.724*h,e+.456*h,.759,Z+.947*R,Z-.78*R],
  [8,e+.875*h,e+.582*h,.632,Z+.913*R,Z-.654*R],
  [9,e+.959*h,e+.695*h,.537,Z+.857*R,Z-.544*R],
  [10,chin,e+.784*h,.449,Z+.748*R,Z-.482*R],
  [11,chin+.003*h,e+.861*h,.394,Z+.582*R,Z-.411*R],
  [12,chin+.036*h,e+.932*h,.359,Z+.421*R,-.362*R],
  [13,chin+.105*h,chin,.33,.398*R,-.359*R],
  [14,chin+.22*h,chin+.21*h,.313,.329*R,-.336*R],
  [15,base-9,base-9,.378,.358*R,-.365*R],
  [16,base,base,.422,.422*R,-.437*R],
  [17,base+1,base+1,0,0,0]]
 // Painted area inside each cheek boundary at the eye, middle and lower jaw.
 const limits={
  kay:[.763,.669,.424],queen:[.828,.622,.385],wizard:[.855,.651,.422],
  robber:[.851,.726,.446],old:[.895,.79,.553],princess:[.814,.709,.468],
  prince:[.669,.561,.341],lap:[.932,.748,.531],finn:[.764,.632,.368],
  pupil:[.824,.711,.469],angel:[.868,.765,.478]
 }[k]
 const sections=t=>{
  let i=Math.min(16,Math.floor(t)),u=t-i
  return profile[i].map((v,l)=>{
   let a=profile[Math.max(i-1,0)][l],b=profile[i+1][l],d=profile[Math.min(17,i+2)][l]
   let tx=(b-a)*.42,ty=(d-v)*.42
   return mix(v,b,u*u*(3-2*u))+u*(1-u)*((1-u)*tx-u*ty)
  })
 }
 let row
 surface(fac,152,136,(a,b)=>{
   const l=(a-.5)*tau,s=sin(l),c=cos(l),i=b*17
   if(!a)row=sections(i)
   const [,yf,yb,r,zf,zb]=row
   let x=x0*(1.-.63*smooth(13,17,i))+s*r*R*ratio,y=mix(yb,yf,(1+c)*.5),z=mix(zb,zf,(1+c)*.5)
   let dx=(x-x0)/R,dy=(y-e)/h,v=Math.abs(dx)
   let nose=R*(k==='wizard'?.458:k==='queen'?.237:.166)*Math.exp(-((dx*8.75)**2+(dy-.324)**2*112))
   let bridge=R*.073*Math.exp(-((dx*11)**2+dy*dy*14))
   let orbit=R*.046*Math.exp(-(((v-.41)*3.9)**2+dy*dy*42))
   let lips=R*.031*Math.exp(-((dx*5)**2+(dy-.615)**2*213))
   let cheek=R*.042*Math.exp(-(((v-.545)*3.4)**2+(dy-.31)**2*21))
   z+=(nose+bridge-orbit+lips+cheek)*smooth(.11,.58,c)
   let limit=mix(limits[0],limits[1],smooth(.14,.52,dy))
   limit=mix(limit,limits[2],smooth(.52,.808,dy))
   limit=mix(limit,.065,smooth(.802,.997,dy))
   if(k==='prince')limit-=dx<0.?.052:.095
   if(k==='pupil')limit-=.025
   let w=smooth(.003,.194,limit-v)*smooth(.25,.61,c)*(1-smooth(.825,.982,dy))
   // Preserve crisp whites up to the outer canthus, with no hard transition
   // from the painted eye to the continuous skin wash covering the temple.
   let eyeZone=1-smooth(.102,.246,Math.abs(dy))
   w=Math.max(w,eyeZone*smooth(.15,.55,c)*smooth(.002,.076,limits[0]+.044-v-(k==='prince'&&dx>0.?.139:0.)))
   let neck=smooth(9.8,12.5,i)
   let light=(k==='angel'?1.115:.954)+.095*c-.153*neck-.068*smooth(10,13,i)*(1-smooth(13,16,i))
   let pink=cheek/(R*.043)*.725
   return [x,y,z,w,x,y,light,k==='queen'||k==='pupil'?0:pink]
 })
 // Continue the side hair over the parietal ridge, below the swept fringe.
 // Its hairline falls towards each ear and clears the cheeks.
 if(!['kay','queen','wizard','pupil','lap'].includes(k)){
   surface(mane,96,33,(a,b)=>{
    let t=tau*(a-.5),c=cos(t),s=sin(t)
    let q=b*(1.57-.68*c),f=sin(q)
    let cx=x0+1.044*R*s*f
    let cy=top-3+(1-cos(q))*e1*.981
    let cz=Z-1+1.094*R*c*f
    return [cx,cy,cz,c,cx,cy,1.+.052*sin(39*t+.89*b)]
   })
 }
 // Wrap the nape in hair. A custom forelock is added for each character.
 cut(mane,[[top-3,x0,.2,-13,.2],[top+e1*.18,x0,R*.83,-11,R*.79],[e-e1*.34,x0,1.037*R,-11,1.049*R],[e+6,x0,R*1.023,-12,R*.83],[chin-6,x0,R*.61,-7,R*.574],[chin-2,x0,R*.24,-4,R*.15]],{m:56})
 for(let s of both){
  let x=x0+s*.902*R
  if(!['lap','queen','pupil'].includes(k)){
   // Rolled helix, shallow concha and a small lobe. Both ears overlap
   // the temple and deform with the same skin weights as the cheek.
   surface([skin,2],40,28,(a,b)=>{
    let t=tau*a,l=PI*b,u=sin(l)*sin(t),v=cos(l),w=sin(l)*cos(t)
    let r=Math.sqrt((u-.04)**2+(v+.091)**2)
    let fold=Math.exp(-((r-.638)**2)*52.)
    let well=Math.exp(-((u+.03)**2*5+(v+.144)**2*4.3))
    let z=Z+R*(.211+.147*u-.027*v),dy=e2*(.164-.211*v)
    let px=x+s*R*(.169*w+.023*v+.018*fold-.066*well)
    return [px,e+dy,z,1,px,e+dy,1+.04*v+.031*fold-.211*well,.19+well*.338]
   })
  }
  if(['robber','princess','finn'].includes(k)){
   const y=e+e2*.49;ring(gold,x,y,Z+4,k==='robber'?5.43:2.41,k==='robber'?7.21:3.28,1.04)
   if(k==='princess')oval([0xf5d89f,5],x,y+3,Z+5,2.5,4,2.9)
  }
 }
 function lock(points,mat=mane){cord(mat,points,{m:23,n:27})}
 function crown(x,y,z,w,h,mat=gold){
  ring(mat,x,y,z,w,w*.78,2.55,1)
  for(let j=0;j<7;j++){
   let a=tau*j/7,s=sin(a),c=cos(a)
   let q=w*(1.265+.097*c)
   cord(mat,[[x+w*.87*s,y+1,z+w*.74*c,w*.307],[x+w*s,y-h*.369,z+w*.792*c,w*.21],[x+q*s,y-h*(1.-.28*s*s),z+q*.804*c-(k==='queen'?24:0),.214]],{m:12})
   if(k==='queen')oval(ice,x+q*s,y-h*(1-.28*s*s),z+q*.804*c-24,1.77,3.82,1.778)
  }
 }
 if(k==='kay'){
  // Cowlicks are tucked under a tilted sailor cap. Its peak extends beyond
  // the forehead, so it casts a distinct silhouette on either turn.
  for(let s of both){
    lock([[s*25,54,13,8],[s*39,60,11,9],[s*49,70,1,4],[s*(s===1?61:58),s===1?72:87,-5,.1]])
    lock([[s*32,61,-9,9],[s*39,71,-14,6],[s*49,85,-16,.1]])
    lock([[s*21,80,-25,13],[s*35,93,-14,9],[s*21,108,-14,.5]])
  }
  lock([[22,45,18,10],[0,54,36,11],[-25,62,34,8],[-45,80,18,.2]])
  lock([[20,47,13,9],[32,55,27,8],[40,67,25,.2]])
  const cap=[0x142e46,15]
  cut(cap,[[5,3,2,-9,1],[12,6,18,-13,20],[25,1,49,-9,42],[31,-5,59,-6,53],[42,-6,48,-7,48],[49,-3,46,-5,51]],{m:72,n:34,shape:(x,y,z,c,s,v)=>[x,y-.139*x-.122*z-4.6*(1-v),z,c]})
  cut([0x152333,15],[[35,-3,44,-7,47],[42,-4,47,-6,53],[54,-4,47,-4,53]],{m:76,shape:(x,y,z,c)=>[x,y-.16*x-.059*z,z,c]})
  oval(cap,-8,44,36,48,3.41,36,{angle:-.162,shape:(x,y,z,c)=>[x,y-.074*(z-33),z,c]})
  for(let j=0;j<7;j++){
   let a=(j-3)*.446
   lock([[38*sin(a),56,-38*cos(a)-2,10],[42*sin(a+.083),70,-42*cos(a)-2,11],[44*sin(a+.129),85,-46*cos(a),6],[55*sin(a+.22),105-6*Math.abs(j-3),-45*cos(a+.21)-3,.33]])
  }
  oval(gold,39,40,24,2,2.6,1.4)
 }else if(k==='queen'){
  crown(0,79,-6,26,77,ice)
  for(let s of both){
   let f=x=>s*x
   lock([[f(3),79,13,6],[f(19),86,7,9],[f(24),102,6,5],[f(16),122,0,1]])
   panel(ice,[[0,84],[f(20),73],[f(28),92],[f(17),86],[0,98]],13,8)
   cord(ice,[[0,93,20,2],[f(13),78,12,4],[f(23),74,9,1]],{m:8})
  }
  oval([0xb5ced9,6],0,76,-8,26,15,24)
 }else if(k==='wizard'){
  let h=[0x482139,6]
  cut(h,[[1,31,.4,-5,.4],[8,25,11,-5,11],[19,13,15,-6,16],[38,8,17,-5,19],[71,3,23,-6,27],[111,-2,32,-2,32],[116,0,33,-1,36]],{m:54})
  cord(h,[[29,7,-6,8],[42,21,-4,5],[54,44,-3,.4]])
  oval(h,4,115,-3,87,5.9,73,{angle:-.03,m:88,n:24})
  for(let s of both){
   lock([[s*14,127,1,5],[s*27,137,2,7],[s*47,141,-10,.22]])
   lock([[s*1,142,36,4],[s*12,147,36,4.1],[s*30,150,23,2.3],[s*39,145,17,.34]],[0xf2dbbd,6])
  }
  cord([0xe4c9b4,6],[[1,149,26,8],[1,164,31,13],[1,187,39,8],[2,211,46,1]],{m:27})
  for(let s of both)cord([0xefdcc9,6],[[0,152,31,6],[4*s,170,38,7],[4*s,193,46,4],[12*s,202,47,.5]])
  cord([0xc57458,6],[[2,126,34,3],[2,135,41,6],[3,141,44,5],[3,150,48,1.7]],{m:29})
  cord(gold,[[54,44,-3,.7],[52,60,-3,.65]])
  for(let j=0;j<6;j++){let a=j*PI/3;cord(gold,[[52,58,-2,3],[52+10*sin(a),58+10*cos(a),-2,.386]],{m:7})}
 }else if(k==='robber'){
  let bun=[0x251a23,4]
  oval(bun,10,43,-43,46,39,43,{m:52,n:36})
  for(let j=0;j<9;j++){
   let a=tau*j/9
   oval(bun,9+37*sin(a),44+29*cos(a),-39+10*sin(2*a),14+3*sin(j),13,23,{angle:a})
  }
  ring([0xe2a133,5],5,61,-24,37,32,5.7,1,-.14)
  // A bias-cut band passes in front of the coiled locks, then ties at the nape.
  for(let j of [0,1])cord([0xd5942d,12],[[-29,53-j*7,23,1],[-5,48-j*8,39,3],[18,53-j*7,47,4],[35,66-j*6,36,4.7],[43,85,17,3],[47,91,-13,8],[22,108,-43,7],[0,111,-53,6]],{flat:.538,m:20})
  for(let s of both)cord([0xd6922a,11],[[0,110,-51,6],[s*16,119,-44,7],[s*31,132,-42,5],[s*43,139,-38,.4]])
  for(let i=0;i<6;i++){
    let a=tau*i/6
    lock([[6+38*sin(a),38+25*cos(a),-29,4],[10+51*sin(a+.16),35+31*cos(a+.16),-30,2],[8+55*sin(a+.45),39+37*cos(a+.45),-31,1.75],[10+39*sin(a+.8),40+32*cos(a+.8),-37,.1]])
  }
  lock([[8,59,24,14],[-18,68,43,12],[-41,84,25,13],[-49,120,1,1.1]])
  lock([[8,53,30,11],[28,66,36,11],[45,93,18,9],[54,97,7,.8]])
  lock([[0,62,42,8],[-6,83,49,3],[-4,94,46,.3]])
  lock([[-44,76,3,6],[-58,95,6,7],[-47,120,6,3],[-58,126,1,1.6],[-50,143,2,.1]])
  lock([[36,81,9,7],[52,105,4,5],[46,119,2,2],[52,129,1,.7]])
 }else if(k==='old'){
  for(let s of both){
   oval(mane,6+s*35,87,-7,19,34,23,{angle:-s*.36})
   lock([[12,41,21,9],[s*21+6,59,31,10],[6+s*42,79,17,2.4]])
  }
  const straw=[0xbb7d32,6]
  oval(straw,-1,56,-9,115,9,96,{angle:-.329,m:98,n:22,shape:(x,y,z,c,s,v)=>[x,y-.22*z+6*s*s,z,c]})
  cut(straw,[[6,-21,7,-20,9],[15,-18,34,-18,38],[34,-12,52,-17,48],[49,-8,54,-12,52]],{shape:(x,y,z,c)=>[x,y-.27*x-z*.23,z,c]})
  oval([0xa13c28,6],-47,44,41,17,11,13,{angle:-.448})
  oval([0x40624c,6],-62,50,42,13,5,7,{angle:.544})
 }else if(k==='princess'){
  oval(mane,0,83,-19,44,29,34)
  for(let s of both){
   lock([[s*9,56,8,7],[s*20,60,14,9],[s*28,67,18,9],[s*35,78,13,6],[s*38,86,9,.35]])
  }
  oval(mane,3,99,-43,24,22,24)
  for(let s of both){
   lock([[0,63,25,7],[s*16,71,33,9],[s*34,80,16,8],[s*40,100,3,1.8]])
   lock([[s*28,79,-7,10],[s*37,94,-4,9],[s*28,112,-9,1.2]])
  }
  crown(0,55,-2,17,53)
 }else if(k==='prince'){
  for(let j=0;j<9;j++){
   let a=PI*(.56+j*.111)
   oval(mane,sin(a)*29,52+cos(a)*26,-7,11.8,14,24,{angle:a})
  }
  lock([[-18,37,20,8],[-7,29,25,11],[19,32,28,10],[24,49,21,1.6]])
  lock([[6,34,22,5],[-7,43,34,5],[-9,32,34,.9]])
  crown(1,24,-1,19,23)
 }else if(k==='lap'){
  const hood=[0x99451f,6],fur=[0xf4dfb6,1]
  cut(hood,[[0,1,1,-41,1],[19,1,35,-32,21],[40,0,58,-21,32],[84,0,66,-23,43],[123,0,55,-22,42],[152,0,31,-20,26]],{power:.75})
  ring(fur,0,81,7,54,57,11)
  for(let j=0;j<37;j++){
   let a=tau*j/37
   oval(fur,55*sin(a),81+58*cos(a),12,7,11+3*sin(7*a),8,{angle:-a,m:12,n:10})
  }
  for(let s of both){
   lock([[0,55,43,5],[s*28,69,37,8],[s*40,81,23,.3]])
   for(let j=0;j<6;j++)oval(mane,s*(38-j*1.2),119+j*9,17+j*6,6,10,5,{angle:j%2?.46:-.46})
   cord(mane,[[s*34,164,53,4],[s*33,178,61,6],[s*31,182,61,1]])
  }
 }else if(k==='finn'){
  oval(mane,4,28,-36,23,28,22)
  for(let s of both){
   lock([[s*6,20,4,9],[5+s*18,24,11,12],[5+s*27,35,15,8],[5+s*36,50,12,5],[5+s*39,59,5,.35]])
  }
  cord([0x61312a,1],[[-37,19,-35,1],[50,14,-33,2]])
  for(let s of both){
   lock([[7,19,14,9],[5+s*24,29,21,12],[5+s*38,58,7,7],[5+s*34,80,0,1]])
   lock([[5+s*17,34,17,6],[5+s*35,42,12,9],[5+s*46,63,-8,4],[5+s*29,81,-13,1]])
  }
 }else if(k==='pupil'){
  const felt=[0x4e183d,6]
  cut(felt,[[0,37,1,-9,.1],[14,21,19,-14,18],[40,17,33,-13,31],[70,6,48,-11,45],[97,-6,54,-11,56]])
  cord(felt,[[39,9,-7,11],[59,34,-7,8],[91,65,-7,.4]])
  oval(gold,91,66,-6,10,10,10)
  for(let s of both){
   cord([0x53365e,1],[[s*46,136,3,17],[s*68,124,3,14],[s*102,94,-3,1]])
   lock([[0,81,43,16],[s*42,91,36,17],[s*62,98,14,6],[s*75,92,5,.4]])
   lock([[s*29,88,25,13],[s*52,125,2,14],[s*51,148,-8,9],[s*72,164,-17,.3]])
  }
  lock([[-11,87,42,10],[-2,102,53,7],[16,112,47,.4]])
 }else if(k==='angel'){
  for(let j=0;j<12;j++){
   let a=tau*j/12
   oval(mane,6+53*sin(a),84+40*cos(a),-6,16,16,22)
  }
  lock([[-42,77,11,13],[-21,50,25,17],[12,56,43,14],[31,70,34,9],[34,61,32,1]])
  surface(gold,85,11,(a,b)=>{
   let r=45+2.84*sin(tau*b)
   return [6+r*sin(tau*a),12+2.56*cos(tau*b)-8.87*cos(tau*a),r*cos(tau*a),cos(tau*a)]
  })
 }
}
