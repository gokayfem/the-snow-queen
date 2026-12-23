import {surfaces} from './surfaces'
import {loadPlates} from './collection'
import {camera,canvas,resize,render,world,sin,cos,PI,ease,mix,remove,recording} from './engine'
import {controls} from './controls'
import {library} from './book'
import {particles} from './set'
import {build} from './theatre'
import pages from './pages.json'
import {cues,shot} from './direction'
import {arrival,snow} from './wonder'
async function init(){
 const prepare=n=>loadPlates(pages[n])
 const page=Number(location.hash.slice(1))
 await Promise.all([surfaces(),recording?loadPlates():prepare(pages[page]?page:0),
   ...['Story','Italic','Cover'].map(f=>document.fonts.load('60px '+f))])
 const book=library(),dust=particles(world,611,0xfec778,18,7,0)
 function fit(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const d=recording?1:Math.min(devicePixelRatio,2,Math.sqrt(2550000/(w*h)))
  resize(Math.round(w*d),Math.round(h*d))
 }
 fit();window.addEventListener('resize',fit)
 let act,s=0
 Object.assign(window,{cues,shot,resizeScene:resize,arrival,snow})
 window.draw=(n,t,zoom=0,yaw=0,origin=n,u=1,pitch=0,drift=0,ox=0,oy=0,bookAngle=0,fx=0,local=t)=>{
 dust(t)
 const open=origin===n?Number(!!n):origin===0?ease(u):n===0?1-ease(u):1
 const turning=origin*n&&origin!==n
 const f=book(open,origin,n,ease((u-.1)/.65))
 let page=turning?(u<.465?origin:n):n||origin
 if(s!==page){
   if(act)remove(act.root)
   s=page;act=s?build(s):null
 }
 if(act){
 const lift=turning?(u<.465?1-ease(u/.18):ease((u-.64)/.36)):ease((open-.39)/.61)
 const bounce=sin(lift*PI)*lift*lift
 act.root.position.x=2.69-2.76*(1-open)
 act.root.visible=lift>.008
 act.root.scale.set(.56+.44*lift,Math.max(.0001,lift+.57*bounce),.56+.44*lift)
 act.root.rotation.y=(1-lift)*.245*(origin<n?1:-1)
 act.disc.rotation.x=-.34+.18*bounce
 act.focus=zoom;act.update(local)
 }
 let a=camera.aspect,angle=mix(mix(1.07,.921,open),.296+pitch,zoom)
 let distance=mix(mix(Math.max(21.03,16/a),Math.max(20.57,31/a),open),Math.max(10.87,11.95/a),zoom)
 distance+=drift+sin(PI*open)*2.28+(turning?.88*sin(PI*u):0)
 let dx=2.68*zoom+ox,dy=1.665*zoom+oy+.679*sin(PI*open)+(turning?.46*sin(PI*u):0),dz=mix(.224,.29,zoom), an=mix(-.123*(1-open)+bookAngle,yaw,zoom)
 camera.position.set(dx+distance*cos(angle)*sin(an),dy+distance*sin(angle),dz+distance*cos(angle)*cos(an))
 camera.lookAt(dx,dy,dz)
 render(t,f,distance-.51*zoom+fx,mix(open<.9?.21:0,.71,zoom),act?.light||[1,1,1],s===36?ease((local-4.06)/2.81):+(s===37))
 }
 draw(0,1.7)
 if(window.flat)return
 document.getElementById('loading').hidden=true
 if(!recording)controls(draw,fit,prepare)
 window.ready=true
}
init().catch(window.failLoad||console.error)
