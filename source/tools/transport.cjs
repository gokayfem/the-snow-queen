const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader']})
 try{
  let errors=[]
  const p=await b.newPage({viewport:{width:1400,height:870}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  const file=name=>pathToFileURL(process.cwd()+'/output/'+name+'.html').href
  await p.goto(file('Atelier')+'?render')
  await p.waitForFunction(()=>window.ready)
  const links=await p.evaluate(()=>Object.keys(window.plates).map((name,i)=>{
   select(i)
   return [name,Number(document.querySelector('#sceneLink').hash.slice(1))]
  }))
  const pages=JSON.parse(fs.readFileSync('checks/pages.json'))
  for(let [name,j] of links)assert(pages[j]?.includes(name),name+' on page '+j)
  fs.mkdirSync('checks',{recursive:true})
  await p.goto(file('The-Snow-Queen')+'#35')
  await p.waitForFunction(()=>window.ready&&window.activePlates?.includes('kay'))
  const phase=()=>p.locator('#phase').evaluate(a=>Number(a.value))
  const scrub=async value=>{await p.locator('#phase').evaluate((a,v)=>{a.value=v;a.dispatchEvent(new Event('input'))},value);await p.waitForTimeout(260)}
  await p.click('#sound')
  await p.click('#zoom')
  await p.waitForTimeout(1260)
  await scrub(1.847)
  const time=await phase()
  assert(Math.abs(time-1.847)<.003)
  await p.waitForTimeout(345)
  assert.equal(time,await phase())
  await p.keyboard.press('k');await p.waitForTimeout(394)
  assert((await phase())>time)
  await scrub(5.841)
  await p.screenshot({path:'checks/hug.jpg',quality:94})
  await p.click('#again');await p.waitForTimeout(231)
  assert((await phase())<1.251)
  await p.keyboard.press('t')
  await p.waitForTimeout(283)
  assert((await phase())<1.2)
  await scrub(6.1)
  for(const width of [390,320,768,1280]){
    await p.setViewportSize({width,height:width===320?630:843})
    await p.waitForTimeout(365)
    const edge=await p.locator('#nav').boundingBox()
    assert(edge.x>=0&&edge.x+edge.width<=width+.1,'toolbar exceeds '+width)
    await p.screenshot({path:'checks/nav'+width+'.jpg',quality:93})
  }
  assert.deepEqual(errors,[])
  console.log('Passed all',links.length,'scene links. Seek, hold, resume, replay, keyboard, and four viewport sizes passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})

