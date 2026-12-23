import {story} from './story'
import art from './miniatures.json'
const studio=!!document.getElementById('app')
window.failLoad=error=>{
 console.warn(error)
 window.flat=true
 const loading=document.getElementById('loading')
 loading.hidden=false
 loading.style.cssText='position:fixed;inset:0;z-index:10;overflow:auto;padding:5dvh 7vw;display:block;font:20px story,serif;color:#f8eccc;background:#0d2536;text-align:center'
 loading.removeAttribute('role')
 const block=document.createElement('div')
 block.style.cssText='max-width:530px;margin:auto'
 loading.replaceChildren(block)
 block.innerHTML='<h1 style="color:inherit">The Snow Queen</h1><small>The 3D edition needs WebGL 2. You can still read the illustrated story below.</small>'
 const img=new Image();img.alt='';img.style.cssText='width:min(280px,70vw);border:1px solid #cba569;border-radius:12px;margin:12px auto'
 const title=document.createElement('h2'),text=document.createElement('p')
 title.style.cssText='color:#ebc888;font-size:28px'
 text.style.cssText='text-align:left;font-size:21px;line-height:1.32;margin:16px auto'
 block.append(img,title,text)
 function action(label,fn){
   const b=document.createElement('button');b.textContent=label;b.style.cssText='color:inherit;border:1px solid #ebc88888;margin:4px'
   b.onclick=fn;block.append(b);return b
 }
 let n=Number(location.hash.slice(1))||Number(new URLSearchParams(location.search).get('from'))
 if(!story[n-1])n=1
 const prev=action('←',()=>show(n-1)),index=document.createElement('select')
 index.setAttribute('aria-label','Scene')
 block.append(index)
 index.style.cssText='width:min(50vw,230px);font:18px story'
 story.forEach((p,i)=>index.add(new Option((i+1)+' · '+p.title,i+1)))
 index.onchange=()=>show(Number(index.value))
 const next=action('→',()=>show(n+1))
 prev.setAttribute('aria-label','Previous scene');next.setAttribute('aria-label','Next scene')
 block.append(document.createElement('br'));action('Retry 3D',()=>location.reload())
 function show(i){
   n=i;img.src=art[n];title.textContent=story[n-1].title;text.textContent=story[n-1].text
   prev.disabled=n===1;next.disabled=n===40;index.value=n;loading.scrollTop=0
   if(!studio)try{history.replaceState(null,'','#'+n)}catch{}
 }
 show(n)
 for(const el of document.querySelectorAll('dialog[open]'))el.close()
 for(const el of document.body.children)if(el!==loading)el.inert=true
}
