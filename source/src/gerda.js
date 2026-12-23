import * as T from 'three'
import vert from './silk.glsl'
import frag from './paint.glsl'
import {curve,PI,cos,sin,wrap,V,Q} from './kestrel/math.mjs'
import {bind} from './gesture'
const TAU=PI*2,mix=(a,b,t)=>a+(b-a)*t
const group=(p,name,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.name=name;a.position.set(x,y,z);return a}
const tints=[0x8b4222,0xf9a671,0xa82419,0xa7221d,0x921812,0x153b49,0xecd3a2,0xffb57d,0x7b1412,0x964124,0xdd9f32,0x9caa9b,0xbe241b,0x391516,0xb04328,0x9b2419,0xd06d4f,0x8b191d]
const ellipse=x=>Math.sqrt(Math.max(0,1-x*x))
function lr(x,rows){
 let i=0
 while(i<rows.length-2&&rows[i+1][0]<x)i++
 let a=rows[i],b=rows[i+1],t=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))
 return a.slice(1).map((v,i)=>mix(v,b[i+1],t))
}
export function create(root,atlas){
 const time={value:0},breeze={value:0},clay={value:0},blink={value:0},lean={value:0}
 const expression={value:new T.Vector4()},ride={value:0}
 const mats=tints.map((color,i)=>{
   let base=new T.Color(color).convertLinearToSRGB()
   return new T.ShaderMaterial({vertexShader:vert,fragmentShader:frag,side:T.DoubleSide,
    uniforms:{clockT:time,sheet:{value:atlas},piece:{value:i},base:{value:base},breeze,clay,blink,lean,expression,ride}})
 })
 // X,Y follow the front sheet in pixels. Z is depth towards the viewer.
 let rig=group(root,'Gerda',-289, -600,0)
 rig.position.y=600
 rig.scale.y=-1
 const chest=group(rig,'chest',289,533,0),head=group(chest,'head',0,-169,0)
 const pivots=new Map([[rig,[0,0,0]],[chest,[289,533,0]],[head,[289,364,0]]])
 function hinge(p,name,x,y,z){
   const [a,b,c]=pivots.get(p)
   let r=group(p,name,x-a,y-b,z-c)
   pivots.set(r,[x,y,z]);return r
 }
 let count=0
 function skin(p,k,cols,rows,fn){
   let geo=new T.PlaneGeometry(1,1,cols,rows)
   let a=geo.attributes.position,uv=geo.attributes.uv
   const [x0,y0,z0]=pivots.get(p)
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     let ix=i+j*(cols+1),[x,y,z,u=x,v=y]=fn(i/cols,j/rows)
     a.setXYZ(ix,x,y,z);uv.setXY(ix,u,v)
   }
   geo.computeVertexNormals();geo.computeBoundingSphere()
   let o=new T.Mesh(geo,mats[k]);p.add(o);o.position.set(-x0,-y0,-z0);count+=cols*rows*2
   return o
 }
 function solid(p,k,profile,cols=36,spacing=3,paint=null){
   let y0=profile[0][0],y1=profile.at(-1)[0]
   return skin(p,k,cols,Math.max(6,Math.ceil((y1-y0)/spacing)),(a,b)=>{
    let y=mix(y0,y1,b),[l,r,mid,h]=lr(y,profile),x=mix(l,r,.5+.5*sin(a*TAU)),z=mid+h*cos(a*TAU)
    return [x,y,z,...(paint?paint(x,y,z,a):[x,y])]
   })
 }
 // Hood cross sections, measured at folds. The opening is a separate rim
 // in front of a rounded skull, with an extended rear fold towards -Z.
 const hood=[
 [55,289,290,289,290,-148,-148,-148],[84,247,329,288,290,-32,-122,-145],
 [118,207,365,288,290,96,-99,-144],[132,193,380,285,291,92,-78,-142],
 [145,183,390,242,331,83,-66,-139],[162,175,397,218,358,70,-51,-137],
 [185,166,406,199,377,55,-37,-135],[212,157,417,186,387,39,-38,-134],
 [244,145,430,180,395,25,-39,-133],[256,141,435,173,398,24,-41,-132],
 [268,137,423,172,399,25,-46,-132],[290,160,402,183,388,33,-46,-130],
 [307,182,384,207,369,39,-46,-79],[331,210,357,238,334,52,-28,-21],
 [346,230,339,266,314,61,-20,12],[363,262,307,282,296,69,15,39],
 [373,282,296,288,290,63,43,50]]
 for(let s of [-1,1]){
  skin(head,2,20,139,(a,b)=>{
   let y=mix(55,373,b),[l,r,left,right,c,z]=lr(y,hood),x=mix(s<0?left:right,s<0?l:r,a)
   let ed=y<132?1:0
   let dep=mix(c,z,a)+12*sin(PI*a)*sin(PI*b)
   return [x,y,dep,x+(s<0?.71:-.71),y+.75]
  })
  skin(head,2,28,139,(a,b)=>{
   let y=mix(55,373,b),[l,r,,,c,z,d]=lr(y,hood)
   let x=mix(s<0?l:r,287,a),k=(y-55)/318
   let off=(1*Math.exp(-.019*(y-55))-18*Math.exp(-.02*(373-y)))*a
   let bz=mix(z,d,a)+(-15*sin(a*PI)*sin(k*PI))
   return [x,y,bz,1293-(x-287)*1.017,52+k*294]
  })
 }
 // Asymmetric cheeks, a formed nose bridge, chin and ears inside the cowl.
 const face=[[130,286,289,86,2],[137,250,318,77,20],[147,231,342,68,45],[165,208,361,51,74],[185,195,375,36,89],[214,185,387,22,99],[243,180,394,16,102],[265,179,394,18,100],[294,201,373,26,104],[308,212,362,28,95],[327,231,345,36,83],[338,251,328,43,67],[346,274,306,46,52],[348,286,293,80,10]]
 skin(head,1,108,105,(a,b)=>{
   let y=mix(130,348,b),[l,r,mid,d]=lr(y,face),x=mix(l,r,a)
   let f=2*a-1,dx=x-290
   let nose=19*Math.exp(-((dx/12)**2)-((y-280)/10)**2)+6*Math.exp(-((dx/8)**2)-((y-267)/23)**2)
   let hollow=4*Math.exp(-(((Math.abs(dx)-44)/36)**2)-((y-250)/17)**2)
   let z=mid+d*Math.pow(Math.max(0,1-f*f),.431)+nose-hollow
   // Do not let red pixels outside the illustrated cheek wrap under her chin.
   let lip=ease((y-259)/33),jaw=ease((y-290)/35)
   let inset=(6+lip*6)*(1.-ease((348-y)<9?1-(348-y)/9:0))
   return [x,y,z,mix(x,Math.max(l+inset,Math.min(r-inset,x)),lip),Math.min(y,343)]
 })
 // Complete the skull behind the painted front. The edges share the exact
 // contour and rest coordinates of the cheek. Ear cartilage has its own UV island.
 skin(head,16,108,105,(a,b)=>{
   let y=mix(130,348,b),[l,r,mid,d]=lr(y,face),x=mix(l,r,a)
   let z=mid-.74*d*Math.sqrt(Math.max(0,4*a*(1-a)))
   return [x,y,z,280+.33*(x-286),315+(y-290)*.22]
 })
 for(let s of [-1,1]){
  let m=s<0?196:378
  skin(head,14,52,36,(a,b)=>{
    const v=cos(b*PI),u=sin(b*PI)*cos(a*TAU),w=sin(b*PI)*sin(a*TAU)
    return [m+s*(15.5*u-2.6*v),271+22*v,45+16*w-5*v, (s>0?385:191)+s*6*u,273+12*v]
  })
 }
 solid(head,0,[[133,282,295,35,15],[157,236,337,21,55],[234,186,390,9,66],[287,203,372,7,64],[330,241,336,8,44],[353,273,303,18,28]],36,3,(x,y)=>[219+x*.108,162+y*.044])
 // Return the opening to the lining behind the cheek and plait roots.
 for(let s of [-1,1]){
   skin(head,15,32,139,(a,b)=>{
    let y=mix(55,373,b),[l,r,left,right,c,z,d]=lr(y,hood)
    let x=mix(s<0?left:right,287,a)
    return [x,y,mix(c,d,a)-24*sin(a*PI)*sin(b*PI),168+(x-230)*.066,241+.04*(y-230)]
   })
 }
 solid(head,15,[[277,222,353,-48,37],[297,207,365,-62,43],[312,206,369,-49,53],[331,227,347,-19,66],[343,249,329,10,42],[354,281,298,19,13]],60,2,(x,y)=>[171,242])
 solid(chest,17,[[324,282,296,0,5],[340,250,325,-1,36],[354,243,330,5,61],[376,229,343,6,82],[389,223,355,-9,72]],68,1,(x,y)=>[262+(x-263)*.15,357+(y-356)*.15])
 // Nascent relief under the forelock, contour following the hairline.
 const fringe=[[130,281,294],[147,230,342],[166,208,363],[190,193,379],[211,187,387],[231,181,391],[245,180,395]]
 skin(head,0,85,42,(a,b)=>{
   let x=181+210*a
   let [y0,y1]=lr(x,[[181,239,257],[187,209,246],[202,177,230],[226,150,222],[257,136,182],[262,133,218],[311,133,210],[322,137,174],[348,149,215],[372,178,233],[391,232,244]])
   let y=mix(y0,y1,b),[l,r,c,d]=lr(y,face)
   let h=1-((x-l)/(r-l)*2-1)**2
   return [x,y,c+d*Math.pow(Math.max(0,h),.431)+4+3.6*b+1.9*sin(x*.24),x,y]
 })
 // A volumetric plait is built from alternating tapered segments. Binding the
 // original pigment into every lock keeps the individual brush marks registered.
 function cord(p,k,way,depth=1,paint=null,cap=16){
    const path=new T.CatmullRomCurve3(way.map(w=>V(w[0],w[1],w[2])))
    const widths=new T.CatmullRomCurve3(way.map((w,i)=>V(i,w[3],w[4]??w[3]*depth)),false,'catmullrom',.33)
    skin(p,k,cap,Math.max(9,way.length*5),(a,t)=>{
      const pt=path.getPoint(t),tan=path.getTangent(t),w=widths.getPoint(t)
      const perp=V(tan.y,-tan.x,0).normalize(),bin=perp.clone().cross(tan).normalize()
      pt.addScaledVector(perp,cos(TAU*a)*w.y).addScaledVector(bin,sin(TAU*a)*w.z)
      return [...pt.toArray(),...(paint?paint(pt.x,pt.y,pt.z,a,t):[pt.x,pt.y])]
    })
 }
 const plaits=[]
 for(let s of [-1,1]){
  let a=s<0?211:364,z=-67,p=hinge(head,s<0?'plait_l':'plait_r',a,316,z)
  plaits.push(p)
  let X=x=>s<0?x:572-x
  let pattern=(x,y,z)=>[x,y]
  for(let [xa,ya,xb,yb,xc,yc,r] of [[239,273,212,323,184,352,26],[213,305,198,337,171,368,31],[184,349,171,374,140,385,18],[155,368,145,390,122,406,12],[141,386,128,401,107,406,11]]){
    cord(p,9,[[X(xa),ya-6,z,6],[X(xb),yb,z+4,r*.93],[X(xc),yc,z+8,2]],.93)
  }
  cord(p,10,[[X(102),376,z+16,9],[X(106),396,z+16,2],[X(111),412,z+16,7]],.77)
  for(let j=0;j<5;j++){
   let q=395+14.1*j,ext=[50,46,49,61,85][j]
   cord(p,9,[[X(109),406,z,3],[X(92),406+j*6,z,5],[X(ext),q,z+5,j?4:1]],.78)
  }
 }
 // Neck and blouse. The mantle obscures the shoulder pivots.
 solid(chest,7,[[294,283,297,20,9],[321,264,316,27,39],[341,264,316,34,44],[369,271,309,41,34],[385,258,321,21,44]],32,2,(x,y)=>[289+.23*(x-289),355+.11*(y-355)])
 solid(chest,12,[[340,249,331,-13,55],[350,246,336,-35,48],[364,233,345,-27,56],[375,222,355,-14,68],[397,226,358,-1,79]],44,2,(x,y)=>[307+.45*(x-260),365+.32*(y-350)])
 solid(chest,6,[[379,256,320,6,41],[401,207,367,14,91],[479,211,363,16,92],[510,215,363,14,93],[549,213,369,8,82]])
 solid(chest,12,[[509,215,362,13,92],[513,212,364,12,99],[543,209,370,6,100],[551,210,370,6,94]])
 // Pleated, fluted skirt, irregular elliptical hem and a batiste lining.
 const smoothTH=q=>ease((q-.78)/.22);const skirt=hinge(rig,'skirt',289,541,0)
 skin(skirt,5,198,92,(a,b)=>{
   let th=(a-.5)*TAU,s=sin(th),c=cos(th),q=Math.abs(s)
   let r=(78+161*b-18*b*b)*(1-.023*sin(th*10+.41)*b)
   let frontHem=967-41*q*q-(q>.581?24:0)
   let hem=mix((c>0?frontHem:972-35*q*q-(q>.7?17:0)),920,smoothTH(q))
   let y=mix(541+8*(1-q),hem,b)
   let x=289+r*s-7*b,z=(90+127*b)*(1-.054*sin(th*10+.41))*c-6*b
   let fx=289-8*b+mix(77,219,b)*s
   let u=c>0?fx:1295-s*mix(76,224,b)
   let vv=mix(541.,c>0?frontHem-1:968.-35*q*q-(q>.7?17:0),b)
   if(c<0&&y<850-52*q*q){u=289+mix(69,180,b)*s;vv=y}
   return [x,y,z,u,vv]
 })
 skin(skirt,5,110,3,(a,b)=>[282+212*b*sin(a*TAU),899+6*b,206*b*cos(a*TAU),265+17*b,676+12*b])
 // The armholes, back of the lower cape and embroidered shoulder capelet
 // are different sewn surfaces, each with its own measured UVs.
 skin(chest,3,126,75,(a,b)=>{
   let th=mix(-1.516,1.516,a),s=sin(th),c=cos(th)
   let r=112+154*b
   let x=289+s*r-7*b,z=-c*(89+137*b)-6-67*b*Math.pow(Math.abs(s),5)
   let y=mix(433+39*Math.abs(s),848-65*s*s,b)
   let u=1292-s*(105+138*b),v=mix(435+48*Math.abs(s),846-76*s*s,b)
   return [x,y,z,u,v]
 })
 for(let side of [-1,1]){
   skin(chest,4,68,38,(a,b)=>{
    let th=mix(.189,PI,a),s=side*sin(th),c=cos(th)
    let y0=366+5*cos(th),y1=mix(539-72*s*s,471-4*s*s,ease(c*2.12+.423))
    let y=mix(y0,y1,b),w=59+94*b
    let x=290+s*w,z=c*(85+57*b)+6
    let u=c>=0?x:1293-s*(49+110*b)
    let v=c>=0?y:mix(363,546-75*s*s,b)
    return [x,y,z,u,v]
   })
 }
 function emboss(p,k,x,y,z,rx,ry,d){
   return skin(p,k,32,18,(a,b)=>[x+rx*cos(a*TAU)*sin(PI*b),y+ry*cos(PI*b),z+d*sin(a*TAU)*sin(PI*b)])
 }
 emboss(chest,10,291,383,102,16,17,4)
 emboss(chest,10,291,537,108,26,22,4)
 // Rear rosette attached to the outer mantle.
 // The gold knot is painted directly on the back so it moves with every fold.


 const limbs=[]
 for(let s of [-1,1]){
  const l=s<0,name=l?'l':'r'
  const shoulder=l?190:384,elbow=l?145:431,wrist=l?118:451
  let arm=hinge(chest,'arm_'+name,shoulder,463,20),fore=hinge(arm,'fore_'+name,elbow,579,35),hand=hinge(fore,'hand_'+name,wrist,650,54)
  solid(arm,6,l?[[438,187,203,9,13],[474,151,213,11,37],[516,131,214,17,43],[563,93,196,27,55],[591,92,180,36,48],[610,121,175,37,29],[616,144,145,40,1]]:[[439,376,391,10,15],[470,366,417,15,36],[517,367,446,17,44],[564,390,482,27,53],[593,406,476,36,44],[610,411,456,37,29],[620,430,432,40,1]])
  solid(fore,6,l?[[540,145,146,22,1],[550,121,170,33,24],[565,99,181,36,47],[589,92,180,43,58],[617,102,171,47,41],[635,111,154,52,21],[642,110,139,52,14],[653,104,134,54,14],[659,127,131,55,6]]:[[540,428,429,24,1],[550,407,448,31,22],[568,398,479,36,47],[591,400,479,43,58],[618,406,467,47,41],[636,431,462,52,19],[648,440,468,54,16],[656,444,456,54,7]])
  solid(hand,7,l?[[647,116,125,55,8],[654,107,127,54,11],[681,97,128,55,17],[695,93,118,54,13],[702,93,113,54,11]]:[[645,441,456,55,7],[656,441,469,54,10],[681,443,476,55,15],[695,453,478,54,14],[703,457,477,54,11]])
  const fingers=l?[[99,699,98,717,108,732],[103,699,105,718,114,730],[108,697,110,714,116,725],[113,693,114,705,116,717],[122,681,125,697,126,709]]:[[473,699,469,714,459,727],[469,699,465,714,456,725],[463,699,461,713,456,721],[458,696,460,709,456,714],[448,680,446,695,445,702]]
  fingers.forEach(([a,b,d,e,f,g],j)=>cord(hand,7,[[a,b-5,54+j*3,j===4?6:5],[d,e,55+j*3,4],[f,g,56+j*3,1]],1))
  const fixedLeg=l?237:338
  const hip=hinge(rig,'thigh_'+name,fixedLeg,558,0),knee=hinge(hip,'knee_'+name,fixedLeg,873,0),shoe=hinge(knee,'shoe_'+name,fixedLeg,1041,0)
  solid(hip,5,[[549,fixedLeg-17,fixedLeg+17,0,8],[857,fixedLeg-34,fixedLeg+34,1,34]])
  solid(knee,11,l?[[840,199,263,0,34],[964,207,267,1,35],[1024,221,265,0,26],[1053,226,264,1,22]]:[[840,306,371,0,34],[960,306,364,1,35],[1024,312,353,0,26],[1052,314,351,0,23]])
  solid(shoe,8,l?[[1025,232,270,0,30],[1032,207,270,0,38],[1084,221,268,6,32],[1110,195,268,22,47],[1124,184,242,49,40],[1141,169,206,81,19],[1145,179,197,96,9]]:[[1024,305,336,0,28],[1033,305,369,0,37],[1085,309,355,6,33],[1110,310,376,22,47],[1124,333,389,49,40],[1142,373,404,81,19],[1145,381,399,96,9]],44,1.75)
  limbs.push({arm,fore,hand,hip,knee,shoe})
 }
 const animate=bind(rig,pivots)
 return {count,rig,head,clay,skirt,facial:{expression,blink,breeze,ride},update(t,w=1){
  t=wrap(t,8);let a=t*PI/4
  const power=animate(t,w)
  time.value=t;breeze.value=w*(.123+.48*power)
  blink.value=w*.992*Math.max(...[.637,3.719,6.353].map(x=>Math.exp(-((wrap(t,8)-x)**2)*175)))
  plaits.forEach((b,i)=>{
   b.rotation.z=(i?1:-1)*w*(.055*sin(3*a+.45)-.203*power)
   b.rotation.y=w*(.091*cos(3*a+.345)+power*.225)
  })
  skirt.rotation.z=w*(.013*sin(a*2.0)+power*.026)
  skirt.rotation.y=w*(.03*cos(a*2)+.103*power)
 }}
}
function ease(x){x=Math.max(0,Math.min(1,x));return x*x*(3.-2.*x)}

