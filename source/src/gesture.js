// Kestrel at 120 Hz. The rig works in the drawing's coordinate system, Y down.
// The X/Y local transforms are relative to each hinge's rest point.
import {AnimationMixer,Quaternion} from 'three'
import {V,Q,curve,wrap,rx,ry,rz,rot,add,sub,along,validateTrack,sin,cos,PI} from './kestrel/math.mjs'
import {chain} from './kestrel/rig/chain.mjs'
import {localize} from './kestrel/rig/skeleton.mjs'
import {animationClip} from './kestrel/rig/tracks.mjs'
const cues=[[0,0],[.558,.004],[.93,.087],[1.39,.374],[1.6,.34],[2.357,.957],[2.764,1],[3.37,.916],[4.39,.847],[5.34,.391],[6.46,.076],[7.32,0],[8,0]]
const rate=120,N=rate*8,up=t=>curve(cues,wrap(t,8))[0]
export function bind(rig,pivots){
 validateTrack(cues,'The First Snow')
 const order=[['chest'],['head','chest'],...['l','r'].flatMap(s=>[['arm_'+s,'chest'],['fore_'+s,'arm_'+s],['hand_'+s,'fore_'+s]])]
 const rest=Object.fromEntries([...pivots].map(([o,p])=>[o.name,V(...p)]))
 const bones={order,rate,tracks:order.map(()=>new Float32Array((N+1)*8)),move:{duration:8,id:'gerda',name:'The First Snow',hits:[]},bind:{}}
 const neutral=Object.fromEntries(order.map(([n,parent])=>[n,{p:rig.getObjectByName(n).position.clone(),q:Q()}]))
 bones.bind=neutral
 function pose(t){
  const a=up(t),lead=up(t+.31),late=up(t-.157),cycle=t*PI/4
  const chest=rest.chest.clone(),out={}
  const q=ry(8*a+1.5*sin(2*cycle)).multiply(rz(-4*a+.72*sin(cycle))).multiply(rx(-2*a))
  out.chest={p:chest,q}
  out.head={p:along(chest,q,0,-169,0),q:q.clone().multiply(ry(15*lead-3*sin(2*cycle))).multiply(rx(15*lead+1.68*sin(3*cycle))).multiply(rz(7*late))}
  for(let s of ['l','r']){
   let left=s==='l',k='arm_'+s,e='fore_'+s,h='hand_'+s
   let shoulder=add(chest,rot(sub(rest[k],chest),q))
   let bindU=sub(rest[e],rest[k]),bindF=sub(rest[h],rest[e])
   let A=bindU.length(),B=bindF.length()
   const toWorld=v=>add(chest,rot(sub(v,chest),q))
   const aim=left?V(18,529,17):V(...curve([[0,451,650,54],[.55,451,650,54],[.96,458,641,68],[1.42,512,535,108],[1.699,513,519,114],[2.05,526,449,111],[2.464,516,354,99],[2.977,496,321,79],[3.65,490,332,93],[4.52,493,364,98],[5.08,524,436,122],[5.684,498,582,106],[6.82,462,643,68],[7.53,451,650,54],[8,451,650,54]],t))
   if(left)aim.lerpVectors(rest[h],aim,late)
   let d=sub(toWorld(aim),shoulder)
   let hand=add(shoulder,d.setLength(Math.min(A+B-.0001,d.length())))
   let hint=rot(V(left?-.35:.516,.391,-1),q)
   let solved=chain(shoulder,hand,hint,A,B,true)
   // Rest orientation is different for every painted part. Keep the projected
   // palm facing the reader as the forearm turns towards the snow.
   let weight=Math.min(1,(a+Math.abs(sin(cycle))*.054)*3)
   let elbow=toWorld(rest[e]).lerp(solved.b,weight)
   const dir=(v,u)=>Q().setFromUnitVectors(v.clone().normalize(),u.clone().normalize())
   out[k]={p:shoulder,q:dir(bindU,sub(elbow,shoulder))}
   out[e]={p:elbow,q:dir(bindF,sub(hand,elbow))}
   out[h]={p:hand,q:out[e].q.clone().multiply(rz(left?7*late:-15*late))}
  }
  return localize(bones,out)
 }
 let prev=[]
 for(let i=0;i<=N;i++){
   let local=pose(i===N?0:i/rate)
   for(let j=0;j<order.length;j++){
    let {p,q}=local[order[j][0]],track=bones.tracks[j],off=8*i
    if(prev[j]&&prev[j].dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w)
    prev[j]=q;p.toArray(track,off);q.toArray(track,off+3);track[off+7]=1
   }
 }
 const mixer=new AnimationMixer(rig),track=mixer.clipAction(animationClip(bones));track.play()
 const parts=order.map(([name])=>[rig.getObjectByName(name),neutral[name]])
 return (t,w)=>{
   track.time=wrap(t,8);mixer.update(0)
   for(let [joint,n] of parts){joint.position.lerp(n.p,1-w);joint.quaternion.slerp(n.q,1-w)}
   return up(t)
 }
}
