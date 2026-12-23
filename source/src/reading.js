// Speech stays opt-in. Some engines report word boundaries, some only
// sentence boundaries; leave the whole passage readable in either case.
export function readAloud(dialog,music){
 const button=document.getElementById('listen'),voices=window.speechSynthesis
 if(!voices||!window.SpeechSynthesisUtterance)return
 button.hidden=false
 let current,paragraph
 function stop(){
   if(!current)return
   const u=current;current=null;voices.cancel()
   paragraph.textContent=u.text;music.duck(false)
   button.textContent='Read aloud';button.setAttribute('aria-pressed','false')
 }
 button.onclick=()=>{
   if(current){stop();return}
   paragraph=dialog.querySelector('p')
   const u=new SpeechSynthesisUtterance(paragraph.textContent)
   current=u;u.rate=.94;u.lang='en-US'
   const available=voices.getVoices().filter(v=>v.localService&&v.lang.startsWith('en'))
   const voice=available.find(v=>/Samantha|Serena|Daniel/.test(v.name))||available.find(v=>v.default)||available[0]
   if(voice)u.voice=voice
   u.onboundary=event=>{
     if(u!==current||event.name!=='word')return
     const start=event.charIndex,end=start+(event.charLength||u.text.slice(start).match(/^\S*/)[0].length)
     const m=document.createElement('mark');m.textContent=u.text.slice(start,end)
     paragraph.replaceChildren(u.text.slice(0,start),m,u.text.slice(end))
   }
   u.onend=()=>{if(current===u)stop()}
   u.onerror=()=>{if(current===u){stop();button.textContent='Voice unavailable · Retry'}}
   button.textContent='Stop reading';button.setAttribute('aria-pressed','true')
   music.duck(true);voices.speak(u)
 }
 dialog.addEventListener('close',stop)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
}
