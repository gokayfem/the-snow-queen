const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader']})
try{
 let err=false
 const p=await b.newPage({viewport:{width:1344,height:840}})
 p.on('pageerror',e=>{err=true;console.log(e.stack?.slice(0,550))});p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-810));err=true}})
 await p.goto(pathToFileURL(process.cwd()+'/output/The-Snow-Queen.html').href+'?render')
 await p.waitForFunction(()=>window.ready,null,{timeout:35000})
 const live={}
 for(let i=0;i<=40;i++){
   let run=await p.evaluate(i=>{
    const canvas=document.querySelector('canvas')
    draw(i,2.628,0)
    let far=canvas.toDataURL('image/jpeg',.933).split(',')[1]
    draw(i,2.412,1,.066)
    let near=canvas.toDataURL('image/jpeg',.937).split(',')[1]
    draw(i,3.316,0,0,Math.max(0,i-1),.953)
    return {far,near,keys:window.activePlates||[]}
   },i)
   live[i]=run.keys
   for(let path of ['near','far']){
    fs.mkdirSync('checks/'+path,{recursive:true})
    fs.writeFileSync('checks/'+path+'/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(run[path],'base64'))
   }
   if(err)throw Error('bad reader')
 }
 fs.writeFileSync('checks/pages.json',JSON.stringify(live,null,2))
 console.log('pages 40. coverage:',new Set(Object.values(live).flat()).size)
} finally{await b.close()}
})()
