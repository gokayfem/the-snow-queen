const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader']})
 try{
  let bad=false,records=[]
  const page=await browser.newPage({viewport:{width:1350,height:850}})
  page.on('pageerror',e=>{bad=true;console.log(e.stack?.slice(0,550))})
  page.on('console',m=>{if(m.type()==='error'){bad=true;console.log(m.text().slice(-520))}})
  await page.goto(pathToFileURL(process.cwd()+'/output/Atelier.html').href+'?render')
  await page.waitForFunction(()=>window.ready,null,{timeout:35000})
  for(let mode of ['angles','portraits','turns']){
   fs.mkdirSync('checks/'+mode,{recursive:true})
   const count=mode==='angles'?43:17
   for(let i=0;i<count;i++){
    const {jpg,stats}=await page.evaluate(({i,mode})=>{
     select(i)
     const view=mode==='angles'?profiles():mode==='portraits'?profiles(0,{detail:true}):profiles(2.92,{offset:Math.PI/4,motion:.845})
     return {jpg:view.toDataURL('image/jpeg',.97).split(',')[1],stats:mode==='angles'?window.stats():null}
    },{i,mode})
    fs.writeFileSync('checks/'+mode+'/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(jpg,'base64'))
    if(stats){
     if(!stats.valid||!stats.faces||!stats.parts)throw Error('Bad figure '+stats.key)
     records.push(stats)
    }
    if(bad)throw Error('WebGL error')
   }
  }
  for(let col of ['faces','parts'])console.log(col,records.reduce((n,x)=>n+x[col],0))
  fs.writeFileSync('checks/geometry.json',JSON.stringify(records,null,2))
 }finally{await browser.close()}
})()
