const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 const error=[],pages=(process.env.PAGES||'').split(',').map(Number).filter(Boolean),dir='tests/'+(process.env.DIR||'actions')
 if(!pages.length)for(let j=1;j<=40;j++)pages.push(j)
 fs.mkdirSync(dir,{recursive:true})
 try{
 const p=await b.newPage({viewport:{width:940,height:676}})
 p.on('pageerror',e=>error.push(e.message));p.on('console',m=>{if(m.type()==='error')error.push(m.text())})
 await p.goto(pathToFileURL(process.cwd()+'/output/The-Snow-Queen.html').href+'?render')
 await p.waitForFunction(()=>window.ready,null,{timeout:47000})
 const times=(process.env.TIMES||'.38,2.24,3.72,5.86,8.46').split(',').map(Number)
 const yaw=Number(process.env.YAW||0),drift=Number(process.env.DRIFT||-1.32),lift=Number(process.env.LIFT||0)
 for(let i of pages){
  let data=await p.evaluate(({i,times,yaw,drift,lift})=>{
   const c=document.querySelector('canvas'),out=document.createElement('canvas'),w=524,h=438
   out.width=w*times.length;out.height=h
   const g=out.getContext('2d')
   for(let [j,t] of times.entries()){
    draw(i,t,1,yaw,i,1,0,drift,0,lift)
    let crop=676*w/h
    g.drawImage(c,(940-crop)/2,0,crop,676,w*j,0,w,h)
   }
   return out.toDataURL('image/jpeg',.952).split(',')[1]
  },{i,times,yaw,drift,lift})
  fs.writeFileSync(dir+'/'+String(i).padStart(2,'0')+'.jpg',Buffer.from(data,'base64'))
  if(error.length)throw Error(error.join('\n').slice(-800))
 }
 console.log('Rendered',pages.length*times.length,'frames. Errors',error.length)
 }finally{await b.close()}
})()
