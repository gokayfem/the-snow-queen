import {canvas,clamp,ease,mix,sin,cos} from './engine'
import {chapters,roman,story} from './story'
import {readAloud} from './reading'
import {score} from './sound'
import {shot,cues} from './direction'
import {snow,arrival} from './wonder'
import pages from './pages.json'
import images from './miniatures.json'
import {postcards} from './postcard'
const id=s=>document.getElementById(s)
const icons={
 snow:'M12 1v22M2.5 6.5l19 11m-19 0 19-11M9 3l3 3 3-3M9 21l3-3 3 3M2.7 10l4.1-1.1-1-4.1M21.3 14l-4.1 1.1 1 4.1M5.8 19.2l1-4.1L2.7 14M18.2 4.8l-1 4.1 4.1 1.1',
 card:'M2 5h20v14H2zM2 17l6-6 5 5 3-3 6 5M17 9a1.3 1.3 0 1 1-2.6 0 1.3 1.3 0 1 1 2.6 0',

 auto:'M3 4h12v16H3z M7 8l5 4-5 4z M19 6v12 M22 8v8',
 again:'M4 11a8 8 0 1 1 2 6 M4 4v7h7',
 list:'M3 6h18M3 12h18M3 18h12',
 on:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6 M19 6q6 6 0 12',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5 M21 10l-5 5',
 fullscreen:'M9 4H4v5 M15 4h5v5 M4 15v5h5 M20 15v5h-5',
 next:'M3 12h17M13 5l7 7-7 7',prev:'M21 12H4M11 5l-7 7 7 7',
 lens:'M15 15l6 6 M17 10a7 7 0 1 1 -14 0a7 7 0 0 1 14 0 M7 10h6 M10 7v6',
 spread:'M12 6Q7 3 2 5v14q5-2 10 0q5-2 10 0V5q-5-2-10 1v13',
 read:'M4 8V4h16v4M12 4v16 M8 20h8',
 play:'M6 4l13 8-13 8z',pause:'M8 5v14 M16 5v14'
}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'}
function btn(key,img,hint,label,extra=false){
 let b=id(key)
 b.innerHTML=icon(img)+(label?'<span class="'+(extra?'extra':'label')+'">'+label+'</span>':'')
 b.title=hint;b.setAttribute('aria-label',hint)
}
function markup(n){
 let p=story[n-1]
 return '<div class="eyebrow">'+roman[p.chapter]+' &nbsp; · &nbsp; '+chapters[p.chapter]+'</div><h2>'+p.title+'</h2><p>'+p.text+'</p>'
}
const get=k=>{try{return localStorage.getItem('sq-'+k)}catch{return null}}
const save=(k,v)=>{try{localStorage.setItem('sq-'+k,v)}catch{}}
const page=v=>Number.isInteger(+v)&&+v>=1&&+v<=40?+v:0

export function controls(draw,fit,prepare){
 const small=()=>matchMedia('(max-aspect-ratio:1/1)').matches
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const contents=id('index'),reader=id('reader'),bar=id('phase')
 const modal=()=>contents.open||reader.open||id('postcard').open
 let n=page(location.hash.slice(1)),target=n,rendered=-1,last=performance.now()
 let enabled=get('mute')!=='1',bookmark=page(get('page')),t=1.7,local=0,z=n&&small()?1:0
 let hold=reduced,zoom=false,auto=false,quiet=0,done=false,turn=null,dirty=true
 let angle=0,pitch=0,horiz=0,vert=0,free=false,cinema=1,wait=0
 const sound=score(enabled)
 readAloud(reader,sound)
 let hinted=false
 function wake(){quiet=0;document.body.classList.remove('away')}
 let timeout
 function toast(msg){
  const el=id('toast');el.textContent=msg;el.hidden=false
  clearTimeout(timeout);timeout=setTimeout(()=>el.hidden=true,2600)
 }
 function remember(){
  try{history.replaceState(null,'',n?'#'+n:location.href.split('#')[0])}catch{}
  if(n){save('page',n);bookmark=n}
  if(n<40)prepare(n+1).catch(()=>{})
 }
 function refresh(){
  dirty=true
  const p=target||n
  document.body.classList.toggle('opened',!!p)
  document.body.classList.toggle('zoomed',zoom||auto||small()&&!!p)
  id('nav').hidden=!p;id('start').hidden=!!p
  id('save').hidden=!p;id('zoom').hidden=small()
  id('resume').hidden=bookmark<2
  id('resume').textContent='Resume · '+bookmark
  btn('zoom',zoom||auto?'spread':'lens',zoom||auto?'Return to book (Z)':'Watch a close-up (Z)',zoom||auto?'Book':'Close-up')
  btn('prev','prev',p===1?'Back to cover':'Previous page (←)')
  btn('next',p===40?'spread':'next',p===40?'Close book':'Next page (→)')
  btn('sound',enabled?'on':'mute',enabled?'Mute all sound (M)':'Enable sound (M)')
  btn('pause',hold||done?'play':'pause',done?'Replay scene (K)':hold?'Resume scene (K)':'Pause scene (K)')
  btn('play','auto',auto?'Stop automatic turns (P)':'Play the story from this page (P)','Auto',true)
  id('play').classList.toggle('on',auto)
  id('play').setAttribute('aria-pressed',String(auto))
  for(let el of [id('save'),id('contents'),...id('nav').querySelectorAll('button,input')])el.disabled=!!turn
  if(rendered!==p){
    rendered=p
    id('counter').textContent=String(p).padStart(2,'0')+' / 40'
    let actor=p===20?'gerda':pages[p].find(k=>Object.keys(window.plates).indexOf(k)<17)
    id('atelier').href='Atelier.html'+(actor?'?from='+p+'#'+actor:'')
    if(p){
     id('mobile').innerHTML=markup(p);id('mobile').scrollTop=0
     reader.querySelector('article').innerHTML=markup(p)
     canvas.setAttribute('aria-label',story[p-1].title+'. '+story[p-1].text)
    }else canvas.setAttribute('aria-label','The Snow Queen. Select the cover to open the book.')
  }
 }
 function reset(){
   angle=pitch=horiz=vert=0;free=false;cinema=1
   local=0;snow.value=99;done=false;wait=0
 }
 async function go(p,manual=true){
  if(turn||window.exporting||p<0||p>40)return
  if(manual)auto=false
  if(p===n){refresh();return}
  sound.unlock();wake()
  const to=+(!!p&&(small()||zoom||auto))
  const out=reduced?0:.54*z,travel=reduced?0:n&&p?1.24:1.51,into=reduced?0:to*.75
  turn={sec:0,from:z,to,out,travel,into,ready:false,started:false}
  target=p;refresh();fit()
  try{await prepare(p);turn.ready=true}
  catch(e){target=n;turn=null;auto=false;toast('This scene could not load. Try again.');refresh();fit()}
 }
 function replay(){
   if(!n||turn)return
   hold=auto=false;local=0;done=false;wait=0
   free=false;horiz=vert=0
   sound.unlock();wake();refresh()
 }
 function pause(){
   if(!n||turn)return
   if(done){replay();return}
   if(auto&&z>.5)zoom=true
   auto=false;hold=!hold;if(!hold)sound.unlock()
   wake();refresh()
 }
 id('pause').onclick=pause
 bar.oninput=()=>{
   if(!n||turn)return
   if(auto&&z>.5)zoom=true
   hold=true;auto=false;wait=0;local=Number(bar.value)
   done=local>=10.5;arrival.value=snow.value=99;wake();refresh()
 }
 function advance(delta){go(n===40&&delta>0?0:n+delta)}
 function magnify(){
   if(!n||turn||small())return
   zoom=!zoom&&!auto;auto=false;free=false;horiz=vert=0
   if(zoom&&!hold){replay();wait=reduced?0:.68}
   if(zoom&&!hinted){hinted=true;toast('Drag to turn  ·  Tap for snow')}
   wake();refresh()
 }
 function play(){
   if(turn)return
   if(auto){auto=false;zoom=z>.5}
   else{
     hold=false;auto=true;free=false;zoom=false;horiz=vert=0
     if(!n)go(1,false)
     else{done=false;local=0;wait=reduced?0:.63}
   }
   sound.unlock();wake();refresh()
 }
 function toggle(){
   enabled=!enabled;save('mute',+!enabled);sound.set(enabled)
   wake();refresh()
 }
 function shake(){
  if(turn||!n)return
  snow.value=0;sound.unlock();sound.cue('snow');wake();dirty=true
 }
 id('open').innerHTML+=icon('next')
 id('watch').innerHTML=icon('play')+id('watch').innerHTML
 btn('read','read','Read large type (R)')
 btn('again','again','Replay with directed camera (T)')
 btn('save','card','Make a postcard (S)','Postcard',true)
 btn('shake','snow','Shake the snow globe (G)','Snow')
 btn('full','fullscreen','Toggle fullscreen (F)')
 if(!document.fullscreenEnabled)id('full').hidden=true
 id('contents').innerHTML=icon('list')+id('contents').innerHTML
 id('open').onclick=()=>go(1)
 id('resume').onclick=()=>go(bookmark)
 id('next').onclick=()=>advance(1);id('prev').onclick=()=>advance(-1)
 id('sound').onclick=toggle;id('zoom').onclick=magnify;id('watch').onclick=id('play').onclick=play
 id('shake').onclick=shake;id('again').onclick=replay
 id('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>toast('Fullscreen unavailable'))
 id('read').onclick=()=>{if(n&&!turn)reader.showModal()}
 const card=postcards(toast)
 id('save').onclick=()=>{
   if(!n||turn||window.exporting)return
   const oldSnow=snow.value,oldArrival=arrival.value
   card(n,(seconds)=>{
     const clip=seconds!==undefined
     const time=clip?seconds:local,s=shot(n,time,1),weight=clip?1:cinema
     if(canvas.width!==1080||canvas.height!==1060)window.resizeScene(1080,1060)
     if(clip){
       snow.value=oldSnow<5?seconds:99
       arrival.value=seconds
     }
     draw(n,clip?seconds+1.7:t,1,(clip?0:angle)+s.yaw*weight,n,1,
       (clip?0:pitch)+s.pitch*weight,s.drift*weight,s.x*weight,s.y*weight,0,0,time)
     return canvas
   },()=>{
     snow.value=oldSnow;arrival.value=oldArrival
     fit();dirty=true
   })
 }
 const sections=chapters.map((name,j)=>{
  const s=document.createElement('section');s.innerHTML='<h2>'+roman[j]+' &nbsp; '+name+'</h2>'
  id('list').appendChild(s);return s
 })
 for(let i=0;i<=40;i++){
   const p=story[i-1],b=document.createElement('button')
   b.innerHTML='<img loading="lazy" alt=""><b>'+(i?String(i).padStart(2,'0'):'✧')+'</b><span>'+(p?p.title:'Front cover')+'</span>'
   b.firstChild.src=images[i];b.dataset.page=i;b.onclick=()=>{contents.close();go(i)}
   sections[p?.chapter||0].appendChild(b)
 }
 id('contents').onclick=()=>{
   if(turn)return
   contents.showModal()
   id('list').querySelectorAll('button').forEach(b=>{
     const active=Number(b.dataset.page)===n;b.classList.toggle('on',active)
     if(active)b.scrollIntoView({block:'center'})
   })
 }
 for(const q of [contents,reader,id('postcard')]){
   q.querySelector('.dismiss').onclick=()=>q.close()
   q.onclick=e=>{if(e.target===q){let b=q.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)q.close()}}
   q.onclose=wake
 }
 window.addEventListener('keydown',e=>{
  wake()
  if(window.flat||modal()||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.target===bar&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  if((e.key==='Enter'||e.key===' ')&&['A','BUTTON'].includes(e.target.tagName))return
  const k=e.key.toLowerCase()
  const action={arrowright:()=>advance(1),arrowleft:()=>advance(-1),' ':()=>advance(1),enter:()=>advance(1),home:()=>go(0),end:()=>go(40),z:magnify,escape:()=>(zoom||auto)&&!small()?magnify():go(0),m:toggle,t:replay,k:pause,g:shake,s:id('save').onclick,f:id('full').onclick,p:play,r:id('read').onclick,c:id('contents').onclick}[k]
  if(action){e.preventDefault();action()}
 })
 let start=null
 window.addEventListener('pointermove',wake)
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  wake();canvas.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,yaw:horiz,p:vert}
 }
 canvas.onpointermove=e=>{
  if(!e.isPrimary||!n||turn||!start||z<.6||Math.hypot(e.clientX-start.x,e.clientY-start.y)<6)return
  free=true;if(auto){zoom=true;auto=false;refresh()}
  horiz=Math.max(-.85,Math.min(.85,start.yaw-(e.clientX-start.x)*.00445))
  vert=Math.max(-.168,Math.min(.582,start.p+(e.clientY-start.y)*.00373))
 }
 canvas.onpointercancel=()=>start=null
 canvas.onpointerup=e=>{
  if(!e.isPrimary||!start)return
  let dx=e.clientX-start.x,dy=e.clientY-start.y;start=null
  if(turn)return
  if(!n){go(1);return}
  if(Math.abs(dx)>54&&z<.4){advance(dx<0?1:-1);return}
  if(Math.hypot(dx,dy)>10)return
  if(z>.6){shake();return}
  let x=e.clientX/innerWidth
  if(x<.16)advance(-1)
  else if(x<.5)id('read').click()
  else if(x<.866)magnify()
  else advance(1)
 }
 canvas.onwheel=e=>{if(!n||turn||small())return;if(e.deltaY<-24&&!zoom||e.deltaY>24&&zoom)magnify()}
 window.addEventListener('resize',()=>{wake();refresh();fit()})
 window.addEventListener('hashchange',()=>go(page(location.hash.slice(1))))
 const smooth=(a,b,k)=>Math.abs(a-b)<.0004?b:mix(a,b,k)
 function tick(now){
  if(window.flat){sound.set(false);return}
  const dt=Math.min(.074,Math.max(0,(now-last)/1000));last=now
  requestAnimationFrame(tick)
  if(document.hidden||window.exporting)return
  const mobile=small(),active=!modal(),running=active&&!hold&&(!done||auto)
  let u=1
  if(turn){
    const q=turn
    if(!q.ready)return
    dirty=true;t+=dt;q.sec+=dt
    if(!q.started&&q.sec>=q.out){
      sound.cue('page');q.started=true;snow.value=arrival.value=99
    }
    u=q.travel?clamp((q.sec-q.out)/q.travel):1
    z=q.from*(1-ease(q.sec/(q.out||.001)))+q.to*ease((q.sec-q.out-q.travel)/(q.into||.001))
    if(!q.reset&&u>=.465&&target){reset();q.reset=true}
    if(!reduced&&target)arrival.value=q.sec-q.out-q.travel*.84
    if(q.sec>=q.out+q.travel+q.into){
      n=target;turn=null;hold=reduced&&!auto;z=q.to;reset()
      if(!n)zoom=false
      remember();refresh();fit()
    }
  }else if(active){
    quiet+=dt
    if(arrival.value<2.3){arrival.value+=dt;dirty=true}
    if(snow.value<5){snow.value+=dt;dirty=true}
    if(running){
      dirty=true;t+=dt
      if(wait>0)wait-=dt
      else if(n){
       const prev=local;local+=dt
       const c=cues[n-1]
       if(prev<c.time&&local>=c.time||n===9&&prev<3.03&&local>=3.03||n===11&&prev<5.14&&local>=5.14||n===12&&prev<3.56&&local>=3.56)sound.cue(c.kind)
       if(local>=10.5&&!done){local=10.5;done=true;refresh()}
       if(auto&&local>(mobile?0:11.4)+Math.max(12,story[n-1].text.length*.066)){
         if(n===40){auto=false;refresh();wake()}else{go(n+1,false);return}
       }
      }
    }
    if(!mobile&&!hold&&quiet>3.3&&n&&(zoom||auto))document.body.classList.add('away')
    const aim=+(!!n&&(mobile||zoom||auto&&local<10.5)),follow=+(!reduced&&!free)
    const k=reduced?1:1-Math.exp(-dt*5.3)
    if(z!==aim||cinema!==follow||angle!==horiz||pitch!==vert){
      dirty=true;z=smooth(z,aim,k);cinema=smooth(cinema,follow,k);angle=smooth(angle,horiz,k);pitch=smooth(pitch,vert,k)
    }
  }
  if(!dirty)return
  dirty=false
  const scene=turn&&u<.465?n:target
  const s=scene?shot(scene,local,canvas.width/canvas.height):{drift:0,pitch:0,yaw:0,x:0,y:0}
  const f=z*cinema
  const cover=!(n||target),breath=cover&&!reduced?.045*sin(t*.56):0
  const drift=(1-z)*(cover?1.76:1.43)+s.drift*f+(mobile?.22*z:0)
  draw(target,t,z,angle+s.yaw*cinema,n,u,pitch+s.pitch*cinema,drift,s.x*f,s.y*f+.12*z*mobile,breath,0,local)
  const v=Math.min(10.5,local)
  if(n&&!turn){
    bar.value=v;bar.style.setProperty('--played',100*v/10.5+'%')
  }
 }
 remember();refresh();fit();id('ui').hidden=false
 requestAnimationFrame(tick)
}
