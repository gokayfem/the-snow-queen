import {Matrix4,Vector3,Quaternion} from 'three'
import {V,Q,rx,ry,rz,rot,sub,add,curve,wrap,sin,PI,smooth,validateTrack} from './kestrel/math.mjs'
import {localize} from './kestrel/rig/skeleton.mjs'
import {chain} from './kestrel/rig/chain.mjs'
import {animationClip} from './kestrel/rig/tracks.mjs'
// neck, deltoid XY, elbow XY, wrist XY, head turn, inclination and reach.
// All anchors are expressed in units of standing height, relative to the sole.
const marks={
 kay:[.748,.081,.699,.138,.565,.188,.454,13,-8,.087],
 queen:[.732,.071,.685,.121,.56,.192,.413,-10,-4,.036],
 wizard:[.642,.083,.6,.153,.498,.201,.431,10,6,.083],
 robber:[.686,.088,.633,.117,.507,.145,.407,-15,5,.069],
 old:[.742,.087,.684,.166,.565,.205,.456,9,6,.035],
 princess:[.734,.073,.684,.139,.577,.186,.506,11,-6,.067],
 prince:[.801,.111,.742,.164,.602,.212,.496,-14,8,.089],
 lap:[.708,.135,.64,.202,.512,.207,.364,12,4,.009],
 finn:[.78,.093,.718,.176,.596,.201,.471,-13,7,.066],
 pupil:[.666,.06,.613,.097,.521,.12,.366,13,-7,.029],
 angel:[.701,.07,.646,.121,.535,.161,.448,-9,-8,.043],
 guard:[.643,.055,.605,.133,.505,.203,.462,-9,5,.045]
}
const lift=[[0,0],[.61,.025],[1.42,.358],[2.79,.965],[3.47,.912],[4.04,1],[5.62,.382],[6.83,.035],[7.52,0],[8,0]]
validateTrack(lift,'An invitation')
const N=960,library={},unit=V(1,1,1),I=new Matrix4()
const phase=t=>curve(lift,wrap(t,8))[0]
function bake(id){
 const [neck,sx,sy,ex,ey,hx,hy,turn,pitch,stretch]=marks[id]
 const anchors=[V(0,.437,0),V(0,neck,0),V(sx,sy,0),V(ex,ey,0),V(-sx,sy,0),V(-ex,ey,0)]
 const names=['body','gaze','right','rightElbow','left','leftElbow'],par=[-1,0,0,2,0,4]
 const order=names.map((n,i)=>[n,names[par[i]]])
 const rig={order,rate:120,bind:{},tracks:order.map(()=>new Float32Array((N+1)*8)),move:{name:id,id,duration:8,hits:[]}}
 const rest=anchors.map((v,i)=>par[i]<0?v:sub(v,anchors[par[i]]))
 rest.forEach((p,j)=>rig.bind[names[j]]={p,q:Q()})
 const aim=(a,b)=>Q().setFromUnitVectors(a.clone().normalize(),b.clone().normalize())
 let prev=[]
 for(let k=0;k<=N;k++){
  let t=(k%N)/120,f=t*PI/4,a=phase(t),q=ry(turn*.39*a).multiply(rz(-turn*.17*a+.6*sin(2*f)))
  const chest=anchors[0].clone();chest.y+=.004*sin(2*f)
  const toBody=p=>add(chest,rot(sub(p,anchors[0]),q))
  let out={body:{p:chest,q},gaze:{p:toBody(anchors[1]),q:q.clone().multiply(ry(turn*phase(t+.34))).multiply(rx(pitch*phase(t+.17)+1.27*sin(3*f))).multiply(rz(-turn*.28*phase(t-.21)))}}
  for(let s of [1,-1]){
   let j=s>0?2:4,side=names[j],elbow=names[j+1]
   const shoulder=toBody(anchors[j]),mid=anchors[j+1],hand=V(hx*s,hy,0),u=sub(mid,anchors[j]),v=sub(hand,mid)
   let w=phase(t-(s<0?.3:0))*(s<0?.361:1)*stretch
   const target=toBody(add(hand,V(s*w,w*.857,w*.98)))
   let dest=add(shoulder,sub(target,shoulder).clampLength(.001,u.length()+v.length()-.000001))
   let result=chain(shoulder,dest,rot(V(-.36*s,-.32,-1),q),u.length(),v.length(),true)
   let b=toBody(mid).lerp(result.b,Math.min(1,w*11))
   out[side]={p:shoulder,q:aim(u,sub(b,shoulder))}
   out[elbow]={p:b,q:aim(v,sub(dest,b))}
  }
  const pose=localize(rig,out)
  for(let i=0;i<6;i++){
   const {p,q}=pose[names[i]],arr=rig.tracks[i],off=k*8
   if(prev[i]&&q.dot(prev[i])<0)q.set(-q.x,-q.y,-q.z,-q.w)
   p.toArray(arr,off);q.toArray(arr,off+3);arr[off+7]=1;prev[i]=q
  }
 }
 const clip=animationClip(rig)
 return {rest,anchors,par,clip,tracks:rig.tracks}
}
export function weights(id){
 const d=marks[id]
 return d?[...d.slice(0,7),d[9]]:null
}
export function solver(id,matrices){
 if(!marks[id])return ()=>{}
 const {rest,anchors,par,tracks}=library[id]??=bake(id)
 const p=V(),q=Q(),a=V(),b=Q(),world=anchors.map(()=>new Matrix4()),inv=anchors.map(v=>new Matrix4().makeTranslation(-v.x,-v.y,-v.z))
 return (t,w)=>{
  const f=wrap(t,8)*120,k=Math.min(N-1,Math.floor(f)),u=f-k,ix=k*8
  for(let i=0;i<6;i++){
   const r=tracks[i]
   p.fromArray(r,ix).lerp(a.fromArray(r,ix+8),u).lerp(rest[i],1-w)
   q.fromArray(r,ix+3).slerp(b.fromArray(r,ix+11),u).slerp(b.identity(),1-w)
   world[i].compose(p,q,unit)
   if(i)world[i].premultiply(world[par[i]])
   matrices[i].multiplyMatrices(world[i],inv[i])
  }
 }
}
