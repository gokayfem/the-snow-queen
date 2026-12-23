import {Matrix4,Vector3,Quaternion} from 'three'
import {V,Q,rx,ry,rz,rot,sub,add,curve,wrap,sin,cos,PI,smooth,clamp,mix,bell} from './kestrel/math.mjs'
import {localize} from './kestrel/rig/skeleton.mjs'
import {chain} from './kestrel/rig/chain.mjs'
import {weights} from './pose'
import {designs} from './tailoring'

// All arm endpoints are palms. The wrist, cuff and fingers ride the solved
// forearm, so a handheld object follows the actual grip after reach limiting.
const unit=V(1,1,1),sides=[1,-1],doll=(x,y,z)=>V(x/500,1-y/500,z/500)
const red=(x,y,z)=>V((x-289)/1090,(1145-y)/1090,z/1090)
const aim=(a,b)=>Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
const names=['chest','head','arm_r','fore_r','arm_l','fore_l','thigh_r','knee_r','shoe_r','thigh_l','knee_l','shoe_l']
const parent=[-1,0,0,2,0,4,-1,6,7,-1,9,10]
const order=names.map((k,i)=>[k,names[parent[i]]])
const cache={}
function bind(id){
 if(cache[id])return cache[id]
 const g=id==='gerda',m=weights(id),arms=designs[id]
 const anchors=g?[red(289,533,0),red(289,364,0)]:[V(0,.451,0),V(0,m[0],0)]
 const palm=[],feet={kay:[26,316,397,461],prince:[21,247,360,469],robber:[26,303,407,470],guard:[45,249,382,460],angel:[22,339,420,471],princess:[14,338,426,475]}[id]||[20,325,416,472]
 for(let s of sides){
  if(g){
   anchors.push(red(s>0?384:190,463,20),red(s>0?431:145,579,35))
   palm.push(red(s>0?465:109,689,60))
  }else if(arms){
   const [,,path,r,fan]=arms,[x,y,z]=path[0],[u,v,w]=path.at(-1)
   let j=path.reduce((a,b)=>Math.abs(b[1]-(y+v)*.5)<Math.abs(a[1]-(y+v)*.5)?b:a)
   anchors.push(doll(x*s,y,z),doll(j[0]*s,j[1],j[2]))
   palm.push(doll((u+fan*.48)*s,v+.87*r,w+2))
  }else{
   anchors.push(V(s*m[1],m[2],0),V(s*m[3],m[4],0))
   palm.push(V(s*m[5],m[6],0))
  }
 }
 for(let s of sides){
   const [x,a,b,c]=feet
   for(let j=0;j<3;j++)anchors.push(g?red(s>0?338:237,[558,873,1041][j],0):doll(s*x,[a,b,c][j],0))
 }
 return cache[id]={anchors,palm,order,g,id}
}
function pose(rig,d,t){
 const {anchors:B,palm,id,g}=rig
 const seed=d.seed||0
 const breath=sin((2.26+.3*cos(seed))*t+seed+.23*sin(1.64*t+seed)),w=d.stride||0,run=d.run||0
 const sway=sin(PI*w),stride=d.length||0
 const bend=d.bend||0,hip=d.sit||0
 const q=ry((d.twist||0)+6.6*sway+.77*sin(1.18*t+seed)).multiply(rx(bend+run*8+1.15*breath+1.21*(d.accent||0))).multiply(rz((d.bank||0)+1.7*sway+.32*breath))
 const chest=add(B[0],V(.006*sway,.0038*breath,0))
 const body=v=>add(chest,rot(sub(v,B[0]),q))
 const world={chest:{p:chest,q},head:{p:body(B[1]),q:q.clone().multiply(ry((d.look||0)+2.18*sin(t*1.31+seed)-2.95*sway)).multiply(rx((d.nod||0)-bend*.29-1.27*breath-1.6*(d.weight||0)*sin(2*PI*w-.38))).multiply(rz(d.cant||0))}}
 const grips=[]
 for(let [i,s] of sides.entries()){
  const k=2+i*2,base=B[k],el=B[k+1],p=palm[i],a=body(base)
  const u=sub(el,base),v=sub(p,el),dir=(s>0?d.R:d.L)
  const swing=-s*(d.swing??1)*sway
  let dest=body(add(p,V(s*.014,run*.081+Math.abs(swing)*.029,.018+swing*(.075+.083*run))))
  if(dir)dest.lerp(V(...dir),dir[3]??1)
  // Slightly bias the elbow outwards. A stable pole prevents a straight
  // elbow from flipping during a cross-body reach.
  const delta=sub(dest,a)
  const D=delta.length(),reach=u.length()+v.length()
  const length=Math.min(reach-.000015,Math.max(D,Math.abs(u.length()-v.length())+.001))
  dest=add(a,delta.setLength(length))
  const pole=V(s*.64,-1,-.52)
  let {b}=chain(a,dest,pole,u.length(),v.length(),true)
  const upper=aim(u,sub(b,a)),lower=aim(v,sub(dest,b))
  world[names[k]]={p:a,q:upper}
  world[names[k+1]]={p:b,q:lower}
  grips.push(dest)
  const leg=6+3*i,thigh=B[leg],knee=B[leg+1],heel=B[leg+2]
  let upperLeg=sub(knee,thigh),lowerLeg=sub(heel,knee)
  // Swing feet traverse a pair of step lengths. Stance feet remain in
  // place relative to the ground. Shorten the first and last strides.
  let j=Math.floor((w-i)/2)*2+i
  const u0=clamp(w-j,0,1),progress=smooth(0,1,u0)
  const count=d.steps||0,from=j>=count?count:Math.max(0,j-.5),to=j<0?0:j+2>=count?count:j+1.5
  const front=stride*(mix(from,to,progress)-w)
  const lift=Math.pow(Math.max(0,sin(u0*PI)),1.46)
  let goal=add(heel,V(0,lift*(.056+.074*run)-(d.rise||0)/(d.h||1),front))
  if(hip)goal.lerp(add(thigh,V(s*(d.saddle?.121:.018),d.saddle?-.145:g?-.222:-.161,d.saddle?.085:g?.267:.184)),hip)
  const offset=sub(goal,thigh)
  const end=add(thigh,offset.clampLength(Math.abs(upperLeg.length()-lowerLeg.length())+.001,upperLeg.length()+lowerLeg.length()-.00001))
  const joint=chain(thigh,end,V(s*(d.saddle?1.31:.071),0,1),upperLeg.length(),lowerLeg.length())
  const step=!!(stride||hip)
  world[names[leg]]={p:thigh,q:step?aim(upperLeg,sub(joint.b,thigh)):Q()}
  world[names[leg+1]]={p:step?joint.b:knee,q:step?aim(lowerLeg,sub(end,joint.b)):Q()}
  world[names[leg+2]]={p:step?end:heel,q:rx(lift*(13+run*28)*(1.25-u0)+hip*12)}
 }
 return {local:localize(rig,world),grips}
}

function face(d,t,seed){
 let phase=wrap(t+seed*1.71,5.74+.51*sin(seed))
 const b=Math.max(bell(phase-1.158,.074),bell(phase-4.649,.081))
 return [Math.max(d.shut||0,b),d.smile||0,d.open||0,d.brow||0]
}

export function director(id,node){
 const rig=bind(id),{anchors:B,g}=rig
 const U=g?node.facial:node.uniforms
 const links=g?names.map(n=>node.rig.getObjectByName(n)):null
 const matrices=names.map(()=>new Matrix4())
 const inv=B.map(a=>new Matrix4().makeTranslation(-a.x,-a.y,-a.z))
 const keys=names.map((name,j)=>({name,j}))
 const hand=[V(),V()]

 const rigP=V(),rigQ=Q()
 return (t,a,b,f)=>{
  // Two 120 Hz samples are evaluated on demand. A scrub has the same
  // result as playback and requires no per-page clip cache.
  const k=Math.floor(t*120+.0000001)
  const l=pose(rig,a,k/120),r=pose(rig,b,(k+1)/120)
  const t0=t+(a.seed||0)
  const [blink,smile,open,brow]=face(a,t,a.seed||0)
  if(g){
   node.update(t0,.36)
   node.skirt.rotation.set(-.108*(a.run||0)-.745*(a.sit||0),.045*sin(PI*(a.stride||0)),.066*sin(PI*(a.stride||0))+.014*sin(3*t)+.031*(a.weight||0)*sin(PI*(a.stride||0)-.76))
   U.blink.value=blink
   U.breeze.value=.081+.15*(a.wind||0)+.5*(a.run||0)
   U.ride.value=a.sit||0
  }else{
   U.clockT.value=t0;U.motion.value=.31
   U.acting.value=1
   U.cue.value.set(mix(a.beat||0,b.beat||0,f),t,0,a.wind||0)
   U.knee.value.set(B[7].y,B[8].y,a.sit||0,a.stride||0)
   U.elbowY.value=B[3].y
  }
  U.expression.value.set(blink,smile,open,brow)
  for(let {name,j} of keys){
   const A=l.local[name],C=r.local[name]
   const p=rigP.lerpVectors(A.p,C.p,f),q=rigQ.slerpQuaternions(A.q,C.q,f)
   if(g){
    const o=links[j]
    o.quaternion.set(-q.x,q.y,-q.z,q.w)
    if(j===0)o.position.set(289+p.x*1090,1145-p.y*1090,p.z*1090)
   }else{
    matrices[j].compose(p,q,unit)
    if(parent[j]>=0)matrices[j].premultiply(matrices[parent[j]])
    U.skin.value[j].multiplyMatrices(matrices[j],inv[j])
   }
  }
  for(let i=0;i<2;i++)hand[i].lerpVectors(l.grips[i],r.grips[i],f)
  return hand
 }
}
