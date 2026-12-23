import {company} from './company'
import {wonder} from './wonder'
import {effects} from './effects'
import {smooth,bell} from './kestrel/math.mjs'
import {director} from './acting'
import {prism} from './sculpt'
import {stage,patch} from './set'
import {gold,wax,red,ink,ice,snow,bark} from './cast'
import {T,G,PI,TAU,ball,cyl,dot,box,cube,cone,gem,stain,mat,part,lathe,bar,hoop,world,sin,cos,ease,mix,rng,batch,fixed,tube} from './engine'
import {eternity} from './prints'
import {mount,all,members,purge} from './collection'
function shards(ctx,x,y,z,radius,count,burst=false){
 const {floor,anim,r}=ctx
 for(let i=0;i<count;i++){
 let a=i*2.4,h=(r()-.5)*2.5,rr=radius*(.4+r()*.6),p=fixed(G(floor)),w=.023+r()*.065
 gem(p,i%3?ice:0xf4cc97,0,0,0,w,w*(1.1+2*r()),w*.39,i%3?15:1)
 dot(p,ice,0,w*.67,0,.012,.012,.012,9)
 anim(t=>{
  let b=a+t*.64,k=burst?(t-1.926-rnd(i)*.26)*.826:1
  if(burst){p.visible=k>0&&k<1;if(!p.visible)return;p.position.set(x+rr*cos(a)*k,y+1.5+2.1*k*sin(a)-4.44*k*k,z+rr*sin(a)*k);p.scale.setScalar((.001+Math.max(0,sin(PI*k))*ease(p.position.y/.32)))}
  else p.position.set(x+rr*cos(b),y+h+.16*sin(i+t*2),z+rr*sin(b))
  p.rotation.set(2.34*b,4*b,1.2*b)
 })
 }}
const rnd=i=>.5+.5*sin(i*134.2293)
export function crystals(ctx){
 const {floor,r}=ctx
 for(let j=0;j<23;j++){
 let a=(j-11)*.082,x=1.94*sin(a*1.638),z=-.962*cos(a*1.638)
 let h=.59+r()*1.204+.73*Math.abs(x)/1.99
 let g=G(floor,x*.934,0,z)
 g.rotation.z=-x*.085
 if(ctx.n===33||ctx.n===36||ctx.n===37){
  fixed(g)
  ctx.anim(t=>{
   const delay=.078*Math.abs(j-11)
   if(ctx.n===33){
    const time=t-delay
    const grow=smooth(2.12,3.64,time)
    g.scale.y=.24+grow*.76+.117*bell(time-3.57,.274)
    g.rotation.z=x*(.21-.295*grow)
   }else{
    const thaw=ctx.n===36?smooth(4+delay,7.45+delay,t):1
    g.scale.y=1-thaw*.34;g.rotation.z=-x*(.085+.14*thaw)
   }
  })
 }
 const d=.099+r()*.149
 let c=j%3===0?0x3f8cbc:ice
 let o=part(g,prism,c,0,0,0,d,h,d,22);o.rotation.y=TAU*r()
 for(let k=0;k<2;k++)part(g,prism,ice,(k-.5)*d*.92,0,.115,d*.722,h*(.23+.381*r()),d*.634,22).rotation.y=r()*TAU
 }
 for(let i=0;i<14;i++){
 let a=i*PI/13-.5*PI
 gem(floor,ice,1.919*sin(a),.09,1.819*cos(a),.123,.171+r()*.212,.099,15)
 }
}

// A page is blocked in book coordinates. X runs along the spread, Z down
// the page, and the last transform is a tilt toward a seated reader.
export function build(n){
 const ctx=stage(n),{anim,root,floor,r}=ctx
 let refs=[]
 if(!ctx.room)patch(ctx,n===16)
 function place(key,x,z,size,angle=0,y=0,force=0,phase=0,parent=floor){
  let o=fixed(G(parent,x,y,z)),node=mount(key,o,true)
  refs.push(key);o.name='Plate / '+key
  const actor=all.indexOf(key)<17
  const tilt=actor?-.254:['house','snow','village','fir','pine','palace','gate','crystal'].includes(key)?-.124:-.211
  node.root.rotation.order='XYZ'
  node.root.rotation.x=tilt
  node.root.rotation.y=angle
  node.root.scale.setScalar(size)
  if(y<.096&&parent===floor){
   let width=members[key].width*size
   stain(floor,x,.054,z,Math.max(.25,width*1.44),Math.min(1.08,width*.752))
  }
  anim(t=>{
   const e=(1-(ctx.focus??1))
   node.root.rotation.x=tilt-(actor?.338:.41)*e
   if(parent===floor)node.root.position.z=e*(.38-.25*z)
   node.update(t+phase,actor?force:1)
   node.root.rotation.y=angle+(actor?.049*sin(.7854*t+phase):0)
  })
  return o
 }
 function trees(white=true,scale=1){
  for(let [x,z,h] of [[-1.43,-.422,1.727],[-.918,-.928,2.2],[1.489,-.391,1.568],[.989,-.971,2.009]]){
   place(white?'fir':'pine',x,z,h*scale,-x*.094)
  }
 }
 function town(cold=false){
  for(let j of [-1,1])place(cold?'snow':'village',1.166*j,-.642,j===1?2.368:2.029,-j*.199)
 }
 function roses(){
  for(let q of [-1,1]){
   for(let i=0;i<4;i++){
    let x=q*(1.266+i*.098),z=.965-i*.198,y=.385+.167*i
    const plant=fixed(G(floor,x,0,z))
    bar(plant,0x28604b,[0,.028,0],[0,y,0],.022,0,true)
    place('bloom',0,0,.29+.098*r(),-.29*q,y-.082,0,0,plant)
    anim(t=>{plant.scale.setScalar(.001+.999*(n===14?1-smooth(1.26+i,3.1+i,t):n===15?smooth(4.7+i*.496,6.52+i*.496,t):
      n===40||n===4?.42+.58*smooth(3.6+i*.36,5.48+i*.36,t)+.08*bell(t-5.4-i*.36,.31):1))})
   }
  }
 }
 function river(){
  for(let j=0;j<11;j++){
   const x=(r()-.5)*2.85,z=.34+1.017*r(),p=fixed(hoop(floor,ice,x,.045,z,.2))
   p.rotation.x=-PI*.5;p.scale.z=.16
   anim(t=>{let a=.27+.11*cos(1.57*t+2.4*j);p.scale.x=a;p.scale.y=a*.483})
  }
 }
  if(n===20){
   // Both figures share the bed's local axes as the reader leans in.
   const pivot=fixed(G(floor,0,.64,-.691)),stem=G(pivot,0,0,.55)
   anim(()=>{pivot.rotation.x=-.154-.364*(1-(ctx.focus??1))})
   for(let j of [-1,1]){
    const bend=pts=>pts.map(([x,y,z])=>[x*j,y,z])
    tube(stem,gold,bend([[0,-.18,-.55],[.38,-.27,-.491],[.76,-.187,-.207],[.898,-.071,0],[.898,.024,0]]),.035,1)
    tube(stem,gold,bend([[0,.049,-.55],[.117,.032,-.518],[.394,-.061,-.43],[.655,-.056,-.26],[.898,-.04,0]]),.017,1)
    ball(stem,gold,j*.898,-.027,0,.131,.053,.131,1)
    const seat=fixed(G(stem,.898*j,0,0))
    seat.rotation.y=-j*.262
    function mounted(key,size,y,z){
     const node=mount(key,seat,true)
     refs.push(key)
     node.root.position.set(0,y,z)
     node.root.scale.setScalar(size)
     return node
    }
    const bed=mounted('bed',1.198,0,0)
    const actor=mounted(j<0?'princess':'prince',1.571,.038,-.064)
    // The raised knees support a double fold. Tuck the edges into the calyx.
    const at=(u,v)=>{
     const x=(u*2-1),edge=x*x,fall=ease((v-.42)/.63)
     const width=.342-.034*fall+.019*sin(PI*v)
     const ridge=.028*Math.exp(-((v-.118)**2)*216)
     const fold=.011*sin(18*x+2*sin(6*v)+.32)*(.38+.6*edge)+.009*cos(x*11-v*2)
     const y=.857+ridge+fold-.159*edge*edge-.061*edge-.346*fall-.018*edge+.029*sin(v*PI)
     return [x*width,y,.416*v+.053-.114*edge*v-.047*edge+.022*fall]
    }
    const nx=52,ny=48,quilt=new T.PlaneGeometry(1,1,nx,ny)
    for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++)
     quilt.attributes.position.setXYZ(row*(nx+1)+col,...at(col/nx,row/ny))
    quilt.computeVertexNormals();quilt.userData.unique=true
    part(seat,quilt,j<0?0x8e0c23:0x740f1d,0,0,0,1,1,1,19)
    for(const v of [.064,.194,.242,.457,.504,.792,.824]){
     tube(seat,v<.1?wax:gold,Array.from({length:32},(_,i)=>at(i/31,v)),v<.1?.014:.005,1)
    }
    for(let k=0;k<9;k++){
     const [x,y,z]=at(.126+.0935*k,.681+.044*cos(k*PI))
     gem(seat,gold,x,y+.005,z+.006,.012,.018,.016,1)
    }
    actor.root.children[0].material.uniforms.seated.value=1
    const play=director(j<0?'princess':'prince',actor)
    anim(t=>{
     const wake=smooth(3.27+j*.34,5.478+j*.3,t),d={nod:28-23*wake,look:-j*(24*wake-13),shut:1-wake,smile:j<0?.65*wake:0,brow:wake,cant:-j*(18-14*wake),seed:j}
     play(t,d,d,0)
     actor.root.rotation.y=j*(.327-.583*wake)
     bed.update(t,0)
    })
   }
   const base=fixed(G(floor,0,.021,-.7))
   lathe(base,gold,[[.28,0],[.28,.045],[.184,.084],[.087,.133],[.051,.231],[.054,.37],[.069,.454],[.048,.617],[.064,.672],[0,.741]],1,.089)
  }
 if(n===1||n===16||n===31||n===32)trees(true,.74)
 if(n===2)place('village',0,-.691,1.535)
 if(n===3||n===8)town(true)
 if(n===3)shards(ctx,0,.719,0,1.88,74,true)
 if([4,6,39,40].includes(n)){town();roses();place('bridge',0,n===40?-.064:1.572,n===40?1.058:.5)}
 if(n===5)place('stove',-1.276,-.531,1.611,.149)
 if([7,9,17,30,38].includes(n))trees(true,.867)
 // A revolving forest, like the drum inside a music box. Trees fold out
 // of sight at the outer rim before returning on the other side.
 if(n===26||n===10)for(let j=0;j<5;j++){
   const x=1.8-j*.81,z=-.76
   const tree=place('fir',x,z,1.11+.61*r(),.14,.117)
   anim(t=>{
    const u=(j*.2+t*(n===10?.23:.318))%1
    tree.position.set((n===10?-1:1)*(1.88-3.76*u),.034,z+.47*(2*u-1)**2)
    tree.scale.setScalar(.001+smooth(0,.119,u)*(1-smooth(.895,1,u)))
   })
 }
 if(n===9)shards(ctx,0,1.669,-.176,1.517,21)
 if([11,12,13].includes(n))river()
 if(n===11||n===12)trees(false,.771)
 if(n===13||n===14||n===15)place('house',n===13?.62:-.647,-.867,2.013,.115)
 if([14,15,30].includes(n))roses()
 if([18,19,21].includes(n))place('palace',0,-.746,2.542)
 if(n===22)trees(false,.934)
 if(n===24||n===28||n===29)place('stove',n===24?.066:1.196,-.44,1.959)
 if(n===27)place('snow',.67,-.689,2.101)
 if(n>=33&&n<=37)crystals(ctx)
 if(n===33){place('crystal',0,-.367,2.763);shards(ctx,0,1.486,-.213,1.394,23)}
 company(ctx,refs)
 effects(ctx)
 wonder(ctx)
 purge(refs);ctx.refs=refs;window.activePlates=refs
 batch(root);return ctx
}
