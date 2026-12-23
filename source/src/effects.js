import {T,G,PI,TAU,ball,cyl,dot,box,cube,cone,gem,stain,mat,part,lathe,bar,hoop,sin,cos,ease,mix,fixed,tube} from './engine'
import {gold,wax,red,ink,ice,snow,bark} from './cast'
import {V,Q,smooth,bell,clamp,wrap} from './kestrel/math.mjs'

function rope({floor,anim},path){
 const count=22
 const links=Array.from({length:count},(_,i)=>fixed(cyl(floor,i%2?0x9d5426:0xbe7633,0,0,0,.016,1,8)))
 const up=V(0,1,0)
 anim(t=>{
   const at=path(t)
   let p=at(0)
   for(let [i,o] of links.entries()){
    const q=at((i+1)/count)
    o.position.lerpVectors(p,q,.5)
    o.scale.y=p.distanceTo(q)+.007
    o.quaternion.setFromUnitVectors(up,q.clone().sub(p).normalize())
    p=q
   }
 })
}
function breath(ctx,pos,start,warm=false){
 const group=fixed(G(ctx.floor))
 for(let i=0;i<11;i++){
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{v:{value:0}},vertexShader:`
   varying vec2 p;
   void main(){p=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);
   gl_Position=projectionMatrix*(c+vec4(position.xy*length(modelMatrix[0].xyz),0.,0.));}`,
    fragmentShader:`varying vec2 p;uniform float v;void main(){float d=dot(p,p);gl_FragColor=vec4(.88,1.08,1.37,v*pow(max(.0,1.-d),2.4));}`})
   m.userData.particle=true
   const mesh=new T.Mesh(new T.PlaneGeometry(),m)
   mesh.geometry.userData.unique=true;mesh.layers.set(1);mesh.frustumCulled=false;group.add(mesh)
   ctx.anim(t=>{
    const x=i*2.64,a=warm?wrap(t*.52+.191*i,1):clamp((t-start-.107*i)*.391,0,1)
    mesh.position.copy(pos())
    mesh.position.y+=a*(.729+.217*cos(x))
    mesh.position.x+=a*(.29*sin(x)+.141*sin(6*a+x))
    mesh.position.z+=a*(.28+.139*cos(x))
    mesh.scale.setScalar(.001+(.165+1.095*a)*(warm?.55:1))
    m.uniforms.v.value=(warm?.126:.33)*sin(PI*a)**2
   })
 }
}
function pieces(ctx){
 const {floor,n,anim,r}=ctx
 const words={E:['06','02','34','68'],T:['02','17'],R:['06','02','25','35','48'],N:['06','08','28'],I:['17','02','68'],Y:['04','24','47']}
 const letters='ETERNITY'
 const plate=fixed(G(floor,0,.358,1.206))
 if(n===37){
  box(plate,0x0d3554,0,0,0,2.477,.51,.077,12)
  for(let s of [-1,1])bar(plate,gold,[-1.22,.224*s,.039],[1.22,.224*s,.039],.011,1)
  anim(t=>{let a=smooth(4.36,6.127,t);plate.scale.setScalar(.0001+a);plate.rotation.x=-.711-.244*(1-ctx.focus)})
 }else{
  const table=fixed(G(floor,0,.694,.894))
  box(table,0x497ca0,0,0,0,2.061,.128,.84,15)
  for(let j of [-1,1]){
   gem(table,0x367696,.783*j,-.377,0,.178,.617,.176,22)
   bar(table,gold,[-1.019,.016,j*.402],[1.019,.016,j*.402],.016,1)
  }
 }
 // Each stroke is a separate sliver. Rotate and translate it all the
 // way from the lake to its final local frame inside the inscription.
 let count=0
 for(let [j,char] of [...letters].entries())for(const edge of words[char]){
   let k=count++,u=r(),v=r(),w=r()
   const q=fixed(G(floor))
   const point=a=>V((j-3.5)*.29+(a%3-1)*.085,(1-Math.floor(a/3))*.137,.071)
   const p=point(+edge[0]),b=point(+edge[1]),end=p.clone().lerp(b,.5)
   const rot=Q().setFromUnitVectors(V(0,1,0),b.clone().sub(p).normalize())
   box(q,0xb1edff,0,0,0,.034,p.distanceTo(b)+.026,.035,15)
   box(q,0xbae6ff,0,0,.02,.009,p.distanceTo(b),.007,9)
   const x=1.832*(u-.5),z=.695+.571*v
   anim(t=>{
    if(n===34){
     const first=j<4,hand=ctx.players[0].hands[first?0:1]
     const a=first?smooth(.639,1.991,t)*(1-smooth(3.21,4.713,t)):smooth(4.35,5.711,t)*(1-smooth(7.231,8.27,t))
     q.position.set(x,.801+.014*w,z)
     q.position.lerp(hand.clone().add(V((u-.487)*.488,-.046+.117*w,(v-.5)*.27)),a*.83)
     q.rotation.set(-1.46+.156*w,.175*sin(2*t+v)*a,u*TAU+a*PI)
    }else{
     const rise=smooth(.337+u,2.88+v,t),a=smooth(3.61+.186*j,5.526+.181*j,t)
     const angle=k*2.4+t*1.14
     const k0=1.064+.717*w
     q.position.set(mix(x,k0*cos(angle),rise),.138+rise*(1.36+.956*sin(angle+u*3.2)),mix(z,.366+.87*sin(angle),rise))
     q.position.lerp(end.clone().applyQuaternion(plate.quaternion).add(plate.position),a)
     q.rotation.set(angle*2,u*angle,angle*1.7)
     q.quaternion.slerp(plate.quaternion.clone().multiply(rot),a)
    }
   })
 }
}
export function effects(ctx){
 const {floor,n,anim,r,players:p,contact}=ctx
 const get=(key)=>p.find(v=>v.id===key)
 const from=(key,x,y,z)=>contact(get(key),V(x,y,z))
 if(n===8)rope(ctx,t=>{
   const a=from('sleigh',.372,.276,0),b=from('sled',-.49,.245,.007)
   return u=>a.clone().lerp(b,u).add(V(0,-(.108+.054*cos(t*4.36))*sin(PI*u),.046*sin(PI*u)))
 })
 if(n===25){
   const post=V(.926,1.039,.862)
   cyl(floor,bark,post.x,.591,post.z,.061,1.141,2)
   ball(floor,gold,post.x,1.172,post.z,.071,.082,.071,1)
   for(let j of [-1,1])rope(ctx,t=>{
    const a=j<0?from('stag',.122,.51,.053):post
    const cut=smooth(3.311,3.757,t),drop=smooth(3.355,4.412,t)
    const v=from('knife',0,.204,0)
    const target=V(-.05,.831,.972).lerp(v,smooth(2.851,3.261,t)*(1-cut))
    target.lerp(V(-.05+j*.381,.076,1.108),drop)
    return u=>a.clone().lerp(target,u).add(V(0,-(.065+.126*drop)*sin(PI*u),.067*sin(PI*u)))
   })
 }
 if(n===19){
   for(let i=0;i<5;i++){
     let h=.087*(i+1)
     box(floor,0x754636,-1.234+i*.361,h*.5,.958-i*.092,.421,h,.658,2)
     box(floor,0xce8832,-1.234+i*.361,h,.958-i*.092,.416,.028,.68,1)
   }
 }
 if(n===24||n===23||n===25){
  const beam=G(floor,0,1.934,-.294)
  bar(beam,bark,[-1.219,0,0],[1.219,0,0],.038,2)
  for(let j of [-1,1]){
   bar(beam,bark,[1.171*j,-1.931,-.097],[1.171*j,.144,0],.043,2)
   bar(beam,bark,[1.171*j,-.417,0],[.783*j,0,0],.028,2)
   ball(beam,gold,j*1.171,.132,0,.053,.078,.053,1)
  }
 }
 if(n===13){
  let bowl=fixed(G(floor))
  lathe(bowl,0x175a8a,[[.01,0],[.088,.009],[.156,.052],[.172,.117],[.165,.126],[.145,.111],[.102,.074],[0,.068]],12)
  for(let i=0;i<7;i++)ball(bowl,red,.103*sin(i*2.4),.107+.023*(i%3),.093*cos(i*2.4),.043,.044,.043,12)
  anim(t=>bowl.position.copy(get('gerda').hands[0]).lerp(get('gerda').hands[1],.5).add(V(.003,-.055,.098)))
 }
 if(n===27||n===28)breath(ctx,()=>from('pot',0,.753,0),0,true)
 if(n===32)breath(ctx,()=>from('gerda',.021,.759,.124),.666)
 if([6,15,30,36].includes(n)){
  const thaw=n===36,cry=n===15,deer=n===30
  for(let i=0;i<(deer?2:cry?5:thaw?6:1);i++){
    const drop=fixed(G(floor))
    gem(drop,ice,0,0,0,.033,.063,.034,15)
    dot(drop,wax,-.012,.023,.022,.012,.02,.012,9)
    anim(t=>{
     let start=(deer?4.03:cry?2.716:thaw?.832:.491)+i*.831
     const incoming=n===6
     const a=clamp((t-start)/(incoming?1.41:.914),0,1)
     const pt=deer?from('stag',.309,.621,.043):cry?from('gerda',.125,.657,.193):incoming?from('kay',-.033,.849,.103):i===5?from('kay',-.038,.831,.097):from('gerda',.041,.738,.15)
     if(incoming)pt.lerp(V(1.478,2.884,-.133),1-a)
     else pt.add(V(.114*a*(i%2?1:-1),-.807*a*a,.192*a))
     drop.position.copy(pt);drop.scale.setScalar(.001+sin(PI*a)*1.113)
    })
  }
 }
 if(n===34||n===37)pieces(ctx)
 if(n===40){
  const bench=G(floor,0,0,.279)
  for(let j of [-1,1]){
   box(bench,0x734027,1.023*j,.284,0,.111,.572,.36,2)
   box(bench,0x20584a,1.026*j,.211,0,.153,.118,.484,12)
   box(bench,0xb07d34,1.023*j,.539,0,.16,.068,.422,1)
  }
  box(bench,0x744328,0,.561,0,2.294,.106,.424,2)
  box(bench,0xa27235,0,.581,.211,2.295,.029,.018,1)
 }
}
