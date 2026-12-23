import waltz from './waltz.m4a'
export function score(enabled){
 const music=new Audio(waltz);music.loop=true;music.volume=.34
 let ac,master,noise,active=false
 function sync(){
   const on=active&&enabled&&!document.hidden
   if(master)master.gain.setTargetAtTime(on?.72:0,ac.currentTime,.02)
   if(on&&music.paused)music.play().catch(()=>{})
   if(!on)music.pause()
 }
 function unlock(){
   if(!enabled)return
   active=true
   if(!ac&&window.AudioContext){
     ac=new AudioContext()
     master=ac.createGain();master.connect(ac.destination)
     noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
     const v=noise.getChannelData(0)
     for(let j=0;j<v.length;j++)v[j]=Math.random()*2-1
   }
   if(ac?.state==='suspended')ac.resume().catch(()=>{})
   sync()
 }
 document.addEventListener('visibilitychange',sync)
 function tone(hz,volume,when,duration,to=hz){
   const o=ac.createOscillator(),g=ac.createGain(),at=ac.currentTime+when
   o.frequency.setValueAtTime(hz,at)
   o.frequency.exponentialRampToValueAtTime(to,at+duration)
   g.gain.setValueAtTime(.00001,at);g.gain.linearRampToValueAtTime(volume,at+.009)
   g.gain.exponentialRampToValueAtTime(.00001,at+duration)
   o.connect(g).connect(master);o.start(at);o.stop(at+duration+.02)
 }
 function brush(start,peak,end,volume,duration,attack){
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
   src.buffer=noise;src.loop=true;filter.type='bandpass';filter.Q.value=.78
   const at=ac.currentTime
   filter.frequency.setValueAtTime(start,at)
   filter.frequency.exponentialRampToValueAtTime(peak,at+attack)
   filter.frequency.exponentialRampToValueAtTime(end,at+duration)
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(volume,at+attack)
   gain.gain.linearRampToValueAtTime(0,at+duration)
   src.connect(filter).connect(gain).connect(master);src.start(at);src.stop(at+duration+.01)
 }
 function cue(kind){
   if(!enabled||!ac||document.hidden)return
   if(kind==='page')return brush(770,3420,410,.061,.69,.29)
   if(kind==='wind'||kind==='feather')return brush(320,kind==='wind'?935:2280,220,.066,1.24,.39)
   if(kind==='break'||kind==='strike'){
     tone(157,.09,0,.8,52)
     brush(1140,7400,990,.09,.32,.02)
     if(kind==='break')for(let j=0;j<9;j++)tone(1751+1587*Math.sin(j*73)**2,.014,j*j*.008,.82)
     return
   }
   if(kind==='water'){
     brush(1510,3310,480,.057,.53,.082)
     return tone(354,.045,.13,.19,978)
   }
   const root=kind==='bell'?392:kind==='heart'||kind==='honey'?659:1174.7
   const sequence=kind==='spell'||kind==='snow'?[1,1.5,2,3]:kind==='heart'?[1,1.5,2]:[1,2.002]
   sequence.forEach((r,i)=>{
     tone(root*r,.025/(1+.49*i),i*.118,2.35)
     tone(root*r*2.005,.005,i*.118,1.37)
   })
   if(kind==='snow')brush(320,1722,412,.052,1.78,.51)
 }
 return {unlock,cue,duck(on){music.volume=on?.085:.34},set(on){enabled=on;if(on)unlock();else sync()}}
}
