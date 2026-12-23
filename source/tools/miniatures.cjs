const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:690,height:620}})
 const errors=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await p.goto(pathToFileURL(process.cwd()+'/output/The-Snow-Queen.html').href+'?render')
 await p.waitForFunction(()=>window.ready)
 fs.mkdirSync('checks/shots',{recursive:true})
 const photos=[]
 for(let n=0;n<=40;n++){
  const [img,src]=await p.evaluate(n=>{
   const canvas=document.querySelector('canvas')
   if(!n)draw(0,2)
   else{
    const t=cues[n-1].time+(n===3?.27:.49),s=shot(n,t,1.11)
    draw(n,t,1,s.yaw,n,1,s.pitch,s.drift,s.x,s.y)
   }
   const thumb=document.createElement('canvas');thumb.width=265;thumb.height=238
   thumb.getContext('2d').drawImage(canvas,0,0,265,238)
   return [canvas.toDataURL('image/jpeg',.95),thumb.toDataURL('image/webp',.81)]
  },n)
  if(errors.length)throw Error(errors[0])
  fs.writeFileSync('checks/shots/'+n+'.jpg',Buffer.from(img.split(',')[1],'base64'))
  photos.push(src)
 }
 fs.writeFileSync('src/miniatures.json',JSON.stringify(photos))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
