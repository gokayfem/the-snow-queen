const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:1300,height:815}}),errors=[]
  fs.mkdirSync('checks/solo',{recursive:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await p.goto(pathToFileURL(process.cwd()+'/output/Atelier.html').href)
  await p.waitForFunction(()=>window.ready)
  const pause=ms=>p.waitForTimeout(ms)
  for(let i=0;i<17;i++){
   await p.click('#act')
   await pause(138)
   assert.equal(await p.locator('#act').getAttribute('aria-pressed'),'true')
   const values=[]
   for(let at of [1.355,3.807,6.129]){
    await p.locator('#time').evaluate((a,v)=>{a.value=v;a.dispatchEvent(new Event('input'))},at)
    await pause(131)
    let img=await p.evaluate(()=>window.out.toDataURL('image/jpeg',.923).split(',')[1])
    if(at===3.807)fs.writeFileSync('checks/solo/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(img,'base64'))
    values.push(img)
   }
   assert(new Set(values).size>1,'No motion at '+i)
   if(i===0||i===3||i===15)await p.screenshot({path:'checks/solo-'+i+'.jpg',quality:94})
   await p.click('#act')
   await p.click('#next')
   if(errors.length)throw Error(errors.join('\n').slice(-730))
  }
  assert(!await p.locator('#act').isVisible())
  console.log('17 isolated performances, three times sampled, no WebGL errors')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})

