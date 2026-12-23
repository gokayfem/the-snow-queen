import {director} from './acting'
import {blocking} from './storyboard'
import {weights} from './pose'
import {story} from './story'
import pages from './pages.json'
import outline from './contour.json'
import * as T from 'three'
import {mount,members,all,loadPlates,release,purge} from './collection'
const $=id=>document.getElementById(id),tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*x*(10+x*(-15+6*x))}
const E=(t,s,e)=>smooth((t-s)/(e-s)),ink='#362532',red='#942f1e',leaf='#ad7a3c',paper='#f5eada'
const out=$('app'),c=out.getContext('2d',{alpha:false}),record=location.search.includes('render')
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
const world=new T.Scene(),cam=new T.OrthographicCamera(-.5,.5,.5,-.5,.01,25)
const cache=new Map(),pi=Math.PI
let index=-1,row,figure,scale,vertical=false,W=1920,H=1080,dim=1080
function letter(s,x,y,size,face='story',color=ink,sp=0,align='center'){
 c.font=size+'px '+face;c.fillStyle=color;c.textAlign=align;c.letterSpacing=sp+'px'
 c.fillText(s,x+(align==='center'?sp*.5:0),y);c.letterSpacing='0px'
}
function stroke(x,y,a,b,w=1,col=leaf){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function star(x,y,r,n=4){
 c.save();c.translate(x,y);c.fillStyle=leaf
 for(let i=0;i<n;i++){
  c.rotate(tau/n);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-r*.24,r*.45,0,r);c.quadraticCurveTo(r*.24,r*.45,0,0);c.fill()
 }
 c.restore()
}
function makeRef(id){
 if(cache.has(id))return cache.get(id)
 const obj=members[id],image=obj.image,[x,y,w,h]=obj.rects[0]
 let ref=document.createElement('canvas'),g=ref.getContext('2d')
 ref.width=w+56;ref.height=h+56
 let mx=image.width/obj.atlas[0],my=image.height/obj.atlas[1]
 g.save()
 if(outline[id]){
  g.beginPath()
  for(let loop of outline[id]){loop.forEach(([u,v],i)=>i?g.lineTo(28+u,28+v):g.moveTo(28+u,28+v));g.closePath()}
  g.clip()
 }
 g.drawImage(image,x*mx,y*my,w*mx,h*my,28,28,w,h)
 g.restore()
 // Soft paper key. Retain the painter's actual front elevation without
 // overpainting fingers, metalwork or the spaces between antlers.
 const pixels=g.getImageData(0,0,ref.width,ref.height),p=pixels.data
 let hist=[[],[],[]]
 for(let ix=0;ix<w;ix+=3)for(let j of [0,1,2])for(let y of [0,h-1])hist[j].push(p[4*((28+y)*ref.width+ix+28)+j])
 let bg=hist.map(a=>a.sort((a,b)=>a-b)[Math.floor(a.length*.63)])
 for(let i=0;i<p.length;i+=4){
  let r=p[i]-bg[0],g=p[i+1]-bg[1],b=p[i+2]-bg[2]
  if(!outline[id])p[i+3]*=E(r*r+g*g+b*b,125,1650)
 }
 g.putImageData(pixels,0,0)
 if(cache.size>=4)cache.delete(cache.keys().next().value)
 cache.set(id,ref);return ref
}
const actions=[35,6,33,1,25,14,18,18,27,29,2,26,38,19,24,31,32]
let stageAct=false,solveAct,sceneId
const fromPage=Number(new URLSearchParams(location.search).get('from'))
const choices=story.map((_,i)=>blocking(i+1,0).map(a=>a.id))
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
function setLink(n){
 $('sceneLink').href='The-Snow-Queen.html#'+n
 $('sceneLink').textContent='Scene '+n+' ↗'
}
function cast(){
 if(figure)release(figure.root)
 figure=mount(row.key,world)
 solveAct=(row.key==='gerda'||weights(row.key))?director(row.key,figure):null
}
function solo(time){
 const t=time*10.5/8,k=Math.floor(t*120)
 const play=t=>blocking(sceneId,t).find(a=>a.id===row.key)
 const a=play(k/120),b=play((k+1)/120)
 if(solveAct)solveAct(t,a,b,120*t-k)
 else{
  figure.update(t,.554)
  figure.uniforms.cue.value.set(a.beat||0,a.phase||0,a.peck||0,0)
 }
}
function select(i){
 if(typeof i==='string')i=all.indexOf(i)
 i=(i+all.length)%all.length
 if(i===index)return
 stageAct=false
 index=i;row=members[all[i]];purge([row.key])
 cast()
 $('act').hidden=i>=17||record
 const scenes=[35,6,9,1,25,14,18,18,27,29,2,26,38,17,24,31,32,1,8,21,15,13,27,19,10,11,20,5,33,11,12,16,5,14,28,28,8,7,20,25,39,4,40]
 sceneId=choices[fromPage-1]?.includes(row.key)?fromPage:actions[index]
 setLink(record?scenes[i]:pages[fromPage]?.includes(row.key)?fromPage:sceneId||scenes[i])
 const clips=$('clip')
 clips.hidden=i>=17
 clips.replaceChildren()
 if(i<17){
   choices.forEach((cast,j)=>{if(cast.includes(row.key))clips.add(new Option((j+1)+' · '+story[j].title,j+1))})
   clips.value=sceneId
   clips.title=story[sceneId-1].title
 }
 $('gesture').classList.toggle('perform',i>=17)
 $('count').textContent=(1+index)+' of '+all.length
 $('gesture').textContent=index===0?'Reach':index<17?'Motion':'Light & turn'
 out.setAttribute('aria-label',row.title+'. Drag to turn, or choose a view.')
 window.selected=row.key
}
function resize(w=1920,v=false){
 vertical=v;W=v?1080:1920;H=v?1660:1080;scale=w/W
 out.width=Math.round(w);out.height=Math.round(H*scale)
 dim=Math.min(2140,Math.max(880,Math.round((v?1020:1280)*scale)))
 renderer.setSize(dim,dim,false)
}
function model(angle,t,motion,clay,tilt,area,dy,trackNeck=false){
 if(stageAct)solo(t)
 else {
   figure.update(t,motion)
   if(['pigeon','crow','stag','horse','gate','angel'].includes(row.key)){
    const envelope=Math.sin(Math.PI*t/8)**2
    const wing=row.key==='angel'?Math.sin(t*4.71)*.75:row.key==='gate'?1:.66
    figure.uniforms.cue.value.set(motion*envelope*wing,t*9.42,0,0)
   }
 }
 figure.clay.value=clay
 cam.position.set(4*Math.sin(angle)*Math.cos(tilt),4*Math.sin(tilt),4*Math.cos(angle)*Math.cos(tilt))
 cam.lookAt(0,0,0)
 figure.root.position.y=-.5
 // In silhouette tests follow the upper spine when the actor bows.
 // Preserve the original field of view and the viewer's orientation.
 if(record&&trackNeck&&stageAct&&row.key!=='gerda'){
  const pt=new T.Vector3(0,.5+dy,0).applyMatrix4(figure.uniforms.skin.value[0])
  pt.y-=.5
  cam.position.add(pt)
  dy=0
 }
 cam.left=-area*.5;cam.right=area*.5;cam.top=dy+area*.5;cam.bottom=dy-area*.5;cam.updateProjectionMatrix()
 renderer.render(world,cam)
 return renderer.domElement
}
const makePage=()=>{
 let b=document.createElement('canvas');b.width=1920;b.height=1660
 let g=b.getContext('2d');g.fillStyle=paper;g.fillRect(0,0,b.width,b.height)
 const img=members.gerda.image
 g.globalAlpha=.34
 for(let y=0;y<=10;y++)for(let x=0;x<9;x++){
  g.save();g.translate((x+x%2)*248,(y+y%2)*180);g.scale(x%2?-1:1,y%2?-1:1)
  g.drawImage(img,300,4,244,179,0,0,248,180);g.restore()
 }
 return b
}
let page
function draw(t=0,{angle=0,split=true,zoom=1,clay=0,motion=0,tilt=0,caption,focus}={}){
 const duo=!!split
 c.save();c.scale(scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(page,0,0);const X=vertical?540:duo?1395:960,Y=vertical?(duo?1205:839):531
 const rx=vertical?540:525,ry=vertical?442:531,h=vertical?(duo?623:1180):804
 const space=vertical?949:duo?789:1499
 let maxh=Math.min(h,space/Math.max(.31,row.width+Math.min(row.depth*.31,.116)))
 const size=maxh*zoom,dy=(focus??(index<17?.31:.015))*(1.-1/zoom)
 const win=vertical?(duo?682:1260):856
 const box=vertical?1040:(duo?849:1716),d=Math.max(win,(!duo&&!vertical&&row.width<.88&&zoom<=1.13)?1116:box)
 let dev=model(angle,t,motion,clay,tilt,d/size,dy)
 const zone=(x,y,bw,bh)=>{c.save();c.beginPath();c.rect(x-bw*.5,y-bh*.5,bw,bh);c.clip()}
 if(duo){
  zone(rx,ry,box,win)
  const ref=makeRef(row.key),q=size/row.rects[0][3]
  c.drawImage(ref,rx-ref.width*.5*q,ry+size*dy-ref.height*.5*q,ref.width*q,ref.height*q)
  c.restore()
  if(!vertical){
   stroke(960,176,960,503,1.6,'#ac815899');stroke(960,561,960,891,1.6,'#ac815899');star(960,532,18,8)
  }
  letter('Seedream 5.5    /    Drawing',rx,vertical?825:1012,vertical?39:34,'italic')
 }
 zone(X,Y,box,win)
 if(zoom<1.13){
  c.save();c.translate(X,Y+size*(.497+dy));c.scale(1,.088)
  const r=Math.min(373,size*row.width*.456)
  let sh=c.createRadialGradient(0,0,1,0,0,r)
  sh.addColorStop(0,'#49333544');sh.addColorStop(1,'#49333500')
  c.fillStyle=sh;c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 c.drawImage(dev,X-d*.5,Y-d*.5,d,d);c.restore()
 letter(caption??(clay>.65?'Unpainted geometry':'Painted 3D model'),X,vertical?1614:1012,vertical?39:34,'italic')
 if(!vertical){
  letter('THE  SNOW  QUEEN',72,72,22,'story',red,5,'left')
  letter((index<17?'CHARACTER':'OBJECT')+'    /    '+String(index+1).padStart(2,'0'),1848,72,21,'story',red,4,'right')
 }
 const sz=vertical?Math.min(66,1420/row.title.length):Math.min(66,1192/row.title.length)
 letter(row.title,W*.5,vertical?77:81,sz,'story',red,-.6)
 let hw=c.measureText(row.title).width*.5+37
 for(let j of [-1,1]){
  star(W*.5+hw*j,59,11,7);stroke(W*.5+(hw+24)*j,59,W*.5+(hw+104)*j,59,1.1)
 }
 c.restore();return out
}
// Rest angles are defined relative to the actual sagittal plane.
// A quadruped's or bird's selected side is the reference elevation.
const bearing=()=>({stag:pi/2,horse:-pi/2,crow:-pi/2,pigeon:pi/2}[row.key]||0)
const headFrames=[[104,218],[77,159],[94,194],[111,208],[99,207],[89,219],[85,171],[64,135],[106,226],[75,169],[113,250],[154,213],[101,211],[89,185],[93,194],[105,221],[97,202]]
const principals=[0,1,16,2,3,4,5,6,7,8,9,10]
function stats(){
 let parts=0,faces=0,valid=true
 figure.root.traverse(o=>{
  if(!o.isMesh)return
  parts++;faces+=(o.geometry.index??o.geometry.attributes.position).count/3
  if(!Number.isFinite(o.geometry.boundingSphere?.radius))valid=false
  for(let a of Object.values(o.geometry.attributes)){
   for(let val of a.array)if(!Number.isFinite(val))valid=false
  }
 })
 return {key:row.key,parts:figure.parts||parts,faces,valid}
}
function profiles(t=0,{offset=0,tilt=0,motion=0,clay=0,detail=false}={}){
 c.save();c.scale(scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(page,0,0)
 let four=!vertical,xt=vertical?540:460,yt=vertical?707:820
 let at=bearing()
 let coords=four?[[270,524],[730,524],[1190,524],[1650,524]]:[[270,443],[810,443],[270,1188],[810,1188]]
 let mini=index<17&&detail,part=headFrames[index]||[250,500]
 let ratio=mini?part[1]/500:1,focus=mini?.5-part[0]/500:0
 let width=mini?ratio*1.18:Math.max(row.width,row.depth)*(offset?([0,15,16].includes(index)?1.305:1.12):1)
 // A single common scale matches the ground and tip heights in every elevation.
 let h=Math.min((yt-60)/ratio,(xt-22)/Math.max(.15,width*1.07))
 for(let [i,theta] of [0,-pi*.5,pi*.5,pi].entries()){
   let [x,y]=coords[i],dim=Math.max(xt,yt)
   let dev=model(at+theta+offset,t,motion,clay,tilt,dim/h,focus)
   c.save();c.beginPath();c.rect(x-xt*.5+1,y-yt*.5,xt-2,yt);c.clip()
   c.drawImage(dev,x-dim*.5,y-dim*.5,dim,dim);c.restore()
   if(i<3&&(!vertical||i%2===0))stroke(x+xt/2,y-yt*.4,x+xt/2,y+yt*.4,1.3,'#ac815874')
   let labels=offset?['Front · left','Front · right','Rear · left','Rear · right']:['Front','Facing right','Facing left','Back']
   letter(labels[i],x,y+yt*.5+(four?51:26),four?36:39,'italic')
 }
 letter(row.title,W*.5,vertical?79:81,60,'story',red,-.4)
 let hw=c.measureText(row.title).width*.5+44
 for(let j of [-1,1])star(W*.5+hw*j,60,11,7)
 if(four){letter('THE  SNOW  QUEEN',72,72,22,'story',red,5,'left')
  letter('PLATE    /    '+String(index+1).padStart(2,'0'),1848,72,21,'story',red,4,'right')}
 c.restore();return out
}
function portrait(t){
 const i=Math.min(11,Math.floor(t*12/80)),j=principals[i],u=t*12/80-i
 select(j)
 const [y,h]=headFrames[j]
 let q=E(u,.009,.978)
 const size=h/500*(j===0?1.195:j===2?1.225:j===5?1.217:1.16)
 const w=816,hh=816
 c.save();c.scale(scale,scale);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(page,0,0)
 for(let s of [-1,1]){
  let x=960+s*452
  let a=s*(s<0?.115+1.418*q:1.533-1.418*q)
  let motion=(j===0?.09:.35)*Math.sin(pi*u)**2
  let dev=model(a,6.4*u,motion,0,-.021*Math.sin(pi*u),size,.5-y/500)
  c.save()
  c.beginPath();c.roundRect(x-w*.5,114,w,hh,[w*.5,w*.5,2,2])
  c.clip();c.drawImage(dev,x-w*.5,114,w,hh)
  c.strokeStyle='#ae86595a';c.lineWidth=3;c.stroke();c.restore()
 }
 stroke(960,192,960,472,1.6,'#ac815899');stroke(960,544,960,876,1.6,'#ac815899');star(960,507,19,8)
 letter('THE  SNOW  QUEEN',72,72,22,'story',red,5,'left')
 letter('PORTRAIT    /    '+String(i+1).padStart(2,'0'),1848,72,21,'story',red,4,'right')
 letter(row.title,960,79,59,'story',red,-.4)
 letter('Two views of the same sculpture',960,1010,37,'italic')
 c.restore()
 return out
}
function blossom(t){
 select(38)
 if(t<4.5)return draw(t,{angle:.533*E(t,.93,4.5),tilt:.071*E(t,1.,4.5)})
 if(t<20.5){
   let u=(t-4.5)/16
   let a=u-Math.sin(2*pi*u)*.081
   return draw(t,{angle:.533+tau*a,tilt:.071+.135*Math.sin(pi*u)**2,split:false,caption:'Ivory petals     /     Gold stamens     /     Tufted velvet'})
 }
 return draw(t,{angle:.533*(1.-E(t,20.5,23.39)),tilt:.071*(1.-E(t,20.5,23.39))})
}
function cut(t){
 if(t<8){
  select(0)
  return draw(t,{angle:.72*Math.sin(pi*E(t,.76,7.9)),motion:E(t,.98,2.69),zoom:1+.799*(E(t,1.19,3.56)-E(t,4.9,7.75)),focus:.489})
 }
 if(t<150){
  let lead=t<72,j=lead?1+Math.floor((t-8)/4):17+Math.floor((t-72)/3),u=lead?(t-8)%4/4:(t-72)%3/3
  select(j)
  let s=j%2?-1:1
  if(j===16||j===2)s=-1
  if(j===11||j===14)s=1
  if(j===12||j===13)s=-1
  const q=E(u,.113,.977),theta=({1:1.512,16:1.463,2:.945,11:.642,12:.606,13:.592,14:.588,15:.863,17:.74,19:.738,20:.856,27:.741,31:.693,33:.683,36:.708,41:.652})[j]??(lead?.944:.892)
  return draw((lead?4:3)*u,{angle:s*theta*q,motion:E(u,.112,.871)*(lead?.54:1.),tilt:(lead?.016:.112)*q,zoom:1+.023*q,focus:.025})
 }
 select(0)
 let u=t-150
 return draw(u,{split:false,angle:1.91*(1.-E(u,0,5.6))-.21*E(u,5.5,9.97),motion:E(u,2.05,3.26),clay:1-E(u,1.04,3.15),caption:'Gerda    /    The first snow'})
}

async function start(){
 await Promise.all([loadPlates(),document.fonts.load('56px story'),document.fonts.load('35px italic')])
 page=makePage()
 const initial=all.indexOf(location.hash.slice(1))
 select(initial<0?0:initial);resize();draw()
 Object.assign(window,{cut,portrait,blossom,profiles,stats,select,show:draw,out,model,resizeWorld:resize,ready:true,launch:true})
 if(record){window.stagePerformance=enabled=>{stageAct=enabled;cast()};return}
 if(window.flat)return
 $('loading').hidden=true
 const fit=()=>{let v=innerHeight>innerWidth*1.1;resize(Math.min(v?1560:2370,Math.max(v?890:1120,innerWidth*devicePixelRatio)),v)}
 fit();window.addEventListener('resize',fit)
 let angle=0,tilt=0,spin=false,motion=false,clay=false,zoom=false,split=true,sheet=false,t=0,last=performance.now(),dirty=true,play=true,drag,transition
 let rate=1,detail=0
 function pressed(){
  $('run').disabled=!stageAct&&!motion
  $('run').textContent=(play&&(stageAct||motion))?'Ⅱ':'▶'
  $('run').setAttribute('aria-label',play?'Pause animation':'Resume animation')
  $('act').textContent=stageAct?t===8?'Replay':'Reset':'Perform'

  for(let [id,on] of Object.entries({turn:spin,gesture:motion,act:stageAct,zoom,compare:split&&!sheet,clay,sheet}))$(id).setAttribute('aria-pressed',String(on))
  dirty=true
 }
 function go(n){
  if(n===index&&stageAct){stageAct=false;cast()}
  select(n);angle=tilt=t=detail=0;spin=motion=clay=zoom=false;play=true;transition=null
  history.replaceState(null,'','#'+row.key);pressed()
 }
 function face(to){
  sheet=false;to+=bearing()
  const dest=Math.atan2(Math.sin(to-angle),Math.cos(to-angle))
  spin=false;transition={t:performance.now(),angle,tilt,dest};pressed()
 }
 function menu(){
  if(!$('cast').childElementCount)for(let [i,key] of all.entries()){
    let r=makeRef(key),thumb=document.createElement('canvas'),b=document.createElement('button')
    let z=Math.min(330/r.width,370/r.height);thumb.width=336;thumb.height=376
    thumb.getContext('2d').drawImage(r,(336-z*r.width)/2,(376-z*r.height)/2,z*r.width,z*r.height)
    b.append(thumb,members[key].title);b.onclick=()=>{go(i);$('drawer').close()}
    $(i<17?'cast':'props').append(b)
  }
  document.querySelectorAll('section button').forEach((b,i)=>b.classList.toggle('active',i===index))
  $('drawer').showModal()
  $('drawer').querySelector('.active').scrollIntoView({block:'nearest'})
 }
 $('index').onclick=menu;$('close').onclick=()=>$('drawer').close()
 $('next').onclick=()=>go(index+1);$('prev').onclick=()=>go(index-1)
 $('front').onclick=()=>face(0);$('profile').onclick=()=>face(pi/2);$('back').onclick=()=>face(pi)
 $('sheet').onclick=()=>{sheet=!sheet;angle=tilt=0;zoom=spin=false;transition=null;pressed()}
 $('turn').onclick=()=>{sheet=false;spin=!spin;transition=null;pressed()}
 $('clay').onclick=()=>{clay=!clay;pressed()}
 $('gesture').onclick=()=>{if(stageAct){stageAct=false;cast()}motion=!motion;play=true;t=0;pressed()}
 $('clip').onchange=()=>{
   sceneId=Number($('clip').value);$('clip').title=story[sceneId-1].title;setLink(sceneId)
   motion=false;stageAct=true;t=0;play=true;pressed()
 }
 $('speed').onclick=()=>{rate=rate===1?.5:1;$('speed').textContent=rate===1?'1×':'½×'}
 $('run').onclick=()=>{if(t===8)t=0;play=!play;pressed()}
 $('act').onclick=()=>{
   setLink(sceneId)
   if(stageAct&&t===8){t=0;play=true;pressed();return}
   if(stageAct){stageAct=false;cast()}
   else stageAct=true
   motion=false;t=0;play=true;pressed()
 }
 $('zoom').onclick=()=>{zoom=!zoom;pressed()}
 $('compare').onclick=()=>{split=sheet?true:!split;sheet=false;pressed()}
 $('time').oninput=()=>{t=+$('time').value;motion=!stageAct;play=false;pressed()}
 out.onpointerdown=e=>{sheet=false;spin=false;transition=null;drag=[e.clientX,e.clientY,angle,tilt];out.setPointerCapture(e.pointerId);pressed()}
 out.onpointerup=out.onpointercancel=()=>drag=null
 out.onpointermove=e=>{if(drag){angle=drag[2]-(e.clientX-drag[0])*.009;tilt=Math.min(.46,Math.max(-.42,drag[3]+(e.clientY-drag[1])*.005));dirty=true}}
 document.onkeydown=e=>{if(window.flat||$('drawer').open||e.target.type==='range'||e.target.tagName==='SELECT'||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowRight')go(index+1);if(e.key==='ArrowLeft')go(index-1)
  if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();$('turn').click()}
 }
 window.addEventListener('resize',()=>dirty=true)
 function tick(now){
  let dt=Math.min(.05,(now-last)/1000);last=now
  if(window.flat)return
  if(document.hidden||$('drawer').open){requestAnimationFrame(tick);return}
  if(detail!==+zoom){
   detail=reduced||Math.abs(detail-zoom)<.002?+zoom:detail+(zoom-detail)*(1-Math.exp(-dt*7))
   dirty=true
  }
  if(transition){
   let u=reduced?1:E(now-transition.t,0,638)
   angle=transition.angle+transition.dest*u;tilt=transition.tilt*(1-u);dirty=true
   if(u===1)transition=null
  }
  if(spin){angle+=dt*.578;dirty=true}
  if(motion&&play){t=(t+dt*rate)%8;dirty=true}
  if(stageAct&&play){
    t=Math.min(8,t+dt*rate*8/10.5);dirty=true
    if(t===8){play=false;pressed()}
  }

  if(dirty){$('time').value=t;if(sheet)profiles(t,{motion:+motion,clay:+clay,detail:zoom});else draw(t,{angle:angle+(motion&&index>=17?.323*Math.sin(t*pi/4):0),tilt,motion:+motion,split,clay:+clay,zoom:1+detail*((index<17?Math.min(3.71,480/headFrames[index][1]):1.62)-1),focus:index<17?.468:.011});dirty=false}
  requestAnimationFrame(tick)
 }
 pressed();requestAnimationFrame(tick)
}
renderer.domElement.addEventListener('webglcontextlost',window.failLoad)
start().catch(window.failLoad)
