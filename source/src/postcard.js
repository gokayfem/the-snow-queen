import {encode,supported} from './clip'
import {chapters,roman,story} from './story'
const $=id=>document.getElementById(id)
export function postcards(toast){
 const box=$('postcard'),card=$('card'),c=card.getContext('2d')
 const video=$('preview'),hint=$('cardHint')
 supported().then(ok=>$('cardMode').hidden=!ok)
 let file,serial=0,url
 box.addEventListener('close',()=>{
   ++serial;video.pause();video.removeAttribute('src');video.load()
   if(url)URL.revokeObjectURL(url)
   url=null
 })
 const share=$('share'),download=$('download'),link=$('link')
 link.hidden=location.protocol==='file:'||!navigator.clipboard
 link.onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);link.textContent='Copied ✓'}
  catch{link.textContent='Copy URL from address bar'}
 }
 share.onclick=()=>navigator.share({files:[file]}).catch(e=>{if(e.name!=='AbortError')share.textContent='Try Save image'})
 download.onclick=()=>{
  const a=document.createElement('a'),url=URL.createObjectURL(file)
  a.href=url;a.download=file.name;a.click()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function label(text,y,font,color,space){
  c.font=font;c.fillStyle=color;c.letterSpacing=space+'px';c.textAlign='center';c.fillText(text,540,y,942)
 }
 function paint(n,snap){
  const {chapter,title}=story[n-1],num=String(n).padStart(2,'0')
  c.fillStyle='#092132';c.fillRect(0,0,1080,1350)
  c.drawImage(snap(),0,0,1080,1060)
  let shade=c.createLinearGradient(0,890,0,1060)
  shade.addColorStop(0,'#09213200');shade.addColorStop(1,'#092132')
  c.fillStyle=shade;c.fillRect(0,890,1080,170)
  c.strokeStyle='#f5d59ca8';c.lineWidth=2;c.strokeRect(27,27,1026,1296)
  c.lineWidth=1;c.strokeRect(36,36,1008,1278)
  label(roman[chapter]+'   ·   '+chapters[chapter].toUpperCase(),1071,'26px story','#edca88',6)
  label(title,1161,'81px story','#fff4db',0)
  label('THE SNOW QUEEN    ✦    '+num+' / 40',1263,'24px story','#ecca88',5)
  c.beginPath();c.moveTo(409,1200);c.lineTo(671,1200);c.stroke()
  return card
 }
 function ready(data){
   file=data;download.disabled=false
   share.hidden=!navigator.canShare?.({files:[file]})
 }
 return (n,snap,restore)=>{
   const run=++serial
   const active=()=>box.open&&run===serial
   let image,movie
   card.hidden=false;video.hidden=true
   const set=clip=>{
    $('movie').classList.toggle('selected',clip);$('still').classList.toggle('selected',!clip)
    download.textContent=clip?'Save MP4':'Save image'
    hint.textContent=clip?'10.5 seconds  ·  Stereo music':'1080 × 1350  ·  PNG'
   }
   set(false);share.hidden=true;download.disabled=true;$('movie').disabled=true
   link.textContent='Copy link';share.textContent='Share'
   card.setAttribute('aria-label',story[n-1].title+' · The Snow Queen')
   box.showModal()
   try{paint(n,snap)}finally{restore()}
   card.toBlob(blob=>{
     if(!active())return
     if(!blob){box.close();toast('Could not create image');return}
     image=new File([blob],'Snow-Queen-'+String(n).padStart(2,'0')+'.png',{type:'image/png'})
     ready(image);$('movie').disabled=false
   })
   $('still').onclick=()=>{
     if(!image)return
     set(false);video.pause();video.hidden=true;card.hidden=false
     try{paint(n,snap)}finally{restore()}
     ready(image)
   }
   $('movie').onclick=async()=>{
     set(true)
     if(!movie){
       $('movie').disabled=$('still').disabled=download.disabled=true;share.hidden=true
       window.exporting=true
       try{
         movie=await encode(n,sec=>paint(n,()=>snap(sec)),()=>!active(),v=>{
          hint.textContent='Rendering '+Math.round(v*100)+'%  ·  Close to cancel'
         })
       }catch(e){
         if(active()){$('still').disabled=false;$('still').click();hint.textContent='Video unavailable. Try a different browser.'}
         console.warn(e.message)
         return
       }finally{
         window.exporting=false;restore()
         $('movie').disabled=$('still').disabled=false
       }
       if(!active()||!movie)return
       url=URL.createObjectURL(movie);video.src=url
     }
     set(true);card.hidden=true;video.hidden=false
     video.muted=true;video.play().catch(()=>{});ready(movie)
   }
 }
}
