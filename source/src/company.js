import {T,G,fixed,stain,cos,sin,mix} from './engine'
import {mount,members,all} from './collection'
import {blocking} from './storyboard'
import {director} from './acting'
import {weights} from './pose'

export function company(ctx,refs){
 const {floor,n,anim}=ctx
 const players=blocking(n,0).map(a=>{
  const o=fixed(G(floor)),actor=a.id==='gerda'||weights(a.id)
  const node=mount(a.id,o,true)
  refs.push(a.id)
  const shadow=a.shadow!==0&&all.indexOf(a.id)<17?fixed(stain(floor,a.x,.046,a.z,.7,.48)):null
  return {id:a.id,node,o,shadow,play:actor?director(a.id,node):null}
 })
 function contact(player,point){
  let p=player.node.root
  return point.clone().multiplyScalar(p.scale.x).applyQuaternion(p.quaternion).add(player.o.position)
 }
 ctx.players=players;ctx.contact=contact
 anim(t=>{
   let time=t*120,k=Math.floor(time),f=time-k
   const left=blocking(n,k/120),right=blocking(n,(k+1)/120)
   const tilt=-.139-.407*(1-(ctx.focus??1))
   const up=new T.Vector3(0,cos(tilt),sin(tilt))
   for(let cast of [left,right]){
    const g=cast.find(o=>o.clasp>0)
    if(!g)continue
    const k=cast.find(o=>o.id==='kay')
    const grip=new T.Vector3((g.x+k.x)*.5,0,(g.z+k.z)*.5+.192).addScaledVector(up,g.level)
    for(let person of [g,k]){
     let q=new T.Quaternion().setFromEuler(new T.Euler(tilt,person.yaw,0,'XZY'))
     let point=grip.clone().sub(new T.Vector3(person.x,0,person.z).addScaledVector(up,person.y)).applyQuaternion(q.invert()).divideScalar(person.h)
     person[person===g?'R':'L']=[point.x,point.y,point.z,g.clasp]
    }
   }
   for(let [i,P] of players.entries()){
     const {o,node,play,shadow}=P,d=left[i],e=right[i],root=node.root
     if(!d||!e||d.id!==P.id||e.id!==P.id)throw Error('Changing cast on page '+n)
     const at=(key,fallback=0)=>mix(d[key]??fallback,e[key]??fallback,f)
     const h=at('h')*Math.max(.0001,at('scale',1))
     root.scale.setScalar(h)
     root.rotation.set(tilt+at('pitch'),at('yaw'),at('roll'),'XZY')
     const pos=o.position
     pos.set(at('x'),.034,at('z')).addScaledVector(up,at('y')+at('rise'))
     if(d.pivot){
      const pivot=new T.Vector3(...d.pivot).multiplyScalar(h)
      pos.addScaledVector(up,pivot.y).sub(pivot.applyQuaternion(root.quaternion))
     }
     if(play){
       P.hands=play(t,d,e,f).map(v=>contact(P,v))
     }else{
       node.update(t,.554)
       node.uniforms.cue.value.set(at('beat'),at('phase'),at('peck'),0)
     }
     if(d.hand){
      const [j,s,pt]=d.hand
      const grip=new T.Vector3(...pt).multiplyScalar(h).applyQuaternion(root.quaternion)
      pos.copy(players[j].hands[s])
      if(d.land){
       const land=new T.Vector3(...d.land)
       const high=land.y;land.y=0
       pos.lerp(land.addScaledVector(up,high),at('release')).addScaledVector(up,at('arc'))
      }
      pos.sub(grip)
     }
     if(shadow){
      shadow.position.set(pos.x,.052,at('z'))
      let r=h*members[P.id].width*1.16/(1+Math.max(0,at('y'))*2.51)
      shadow.scale.set(Math.min(1.679,r),Math.min(1.12,r*.62),1)
     }
   }
 })
 return players
}
