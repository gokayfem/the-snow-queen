const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve('web')
const types={'.html':'text/html','.js':'application/javascript','.webp':'image/webp','.ttf':'font/ttf','.jpg':'image/jpeg','.m4a':'audio/mp4'}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname
 const f=path.resolve(root,'.'+(url==='/'?'/index.html':url))
 if(url==='/favicon.ico'){res.writeHead(204);return res.end()}
 if(!f.startsWith(root+'/')||!fs.existsSync(f)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',types[path.extname(f)])
 fs.createReadStream(f).pipe(res)
})
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const url='http://127.0.0.1:'+server.address().port+'/'
  const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await p.goto(url+'#26');await p.waitForFunction(()=>window.ready)
  await p.click('#read')
  if(await p.locator('#listen').isVisible()){
    await p.click('#listen');await p.waitForTimeout(500)
    console.log('Speech control:',await p.textContent('#listen'))
  }
  await p.keyboard.press('Escape')
  await p.click('#save')
  assert(await p.locator('#link').isVisible())
  await p.keyboard.press('Escape')
  for(let w of [320,375,600,601,790,791,800,820,1021,1200]){
   await p.setViewportSize({width:w,height:w<=375?657:590})
   await p.waitForTimeout(60)
   const extent=await p.locator('#nav').boundingBox()
   assert(extent.x>=0&&extent.x+extent.width<=w+1,'Navigation overflow at '+w)
  }
  await p.click('#atelier')
  await p.waitForFunction(()=>window.ready&&window.selected==='stag')
  assert.deepEqual(errors,[])
  const fallback=await b.newPage()
  await fallback.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(name,...args){return name==='webgl2'?null:original.call(this,name,...args)}
  })
  await fallback.goto(url+'#2')
  await fallback.getByRole('button',{name:'Next scene'}).click()
  assert.equal(await fallback.locator('#loading h2').textContent(),'A Million Splinters')
  console.log('Web build, ten viewports, and illustrated fallback passed.')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
