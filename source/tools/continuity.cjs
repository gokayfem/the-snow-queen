// Scan the rendered alpha mask around the jaw. A connected path across
// every row of the throat is required with the pose running and at rest.
const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader','--disable-backgrounding-occluded-windows']})
 try{
  const p=await b.newPage({viewport:{width:1320,height:800}})
  p.on('pageerror',e=>console.log(e))
  await p.goto(pathToFileURL(process.cwd()+'/output/Atelier.html').href+'?render')
  await p.waitForFunction(()=>window.ready,null,{timeout:40000})
  const report=await p.evaluate(()=>{
   const tests=[[0,125,158],[1,78,119],[2,105,128],[3,126,160],[4,110,150],[5,79,125],[6,94,126],[7,59,95],[8,91,141],[9,61,101],[10,130,183],[15,108,157],[16,98,140]]
   const c=document.createElement('canvas');c.width=288;c.height=192
   const g=c.getContext('2d',{willReadFrequently:true})
   function path(a){
    let b=new Uint8Array(288),count=288
    for(let j=0;j<192;j++){
     let n=new Uint8Array(288),w=0
     for(let i=0;i<288;i++){
      let idx=(j*288+i)*4+3
      if(a[idx]<128)continue
      let x=i,ok=!j
      while(i<288&&a[(j*288+i)*4+3]>=128){
       if(b[i]||b[i-1]||b[i+1])ok=true
       i++
      }
      if(ok){n.fill(1,x,i);w+=i-x}
     }
     count=Math.min(count,w);b=n
    }
    return count
   }
   let report=[]
   resizeWorld(1040,false)
   for(const [i,eyes,jaw] of tests){
    select(i)
    let area=(jaw+32-eyes)/500*1.5,dy=.5-(eyes+jaw+32)/1000,minimum=288
    let failures=[],frames=0
    for(let amt of [0,1,2])for(let k=0;k<60;k++){
     if(k===0)stagePerformance(amt===2)
     let t=8*k/60,a=k*Math.PI/30
     let ang=a+.0162,dev=model(ang,t,amt,0,amt*.074*Math.sin(a*3),area,dy,amt===2)
     g.clearRect(0,0,288,192);g.drawImage(dev,0,-48,288,288)
     let mask=g.getImageData(0,0,288,192).data
     let m=path(mask)
     frames++;minimum=Math.min(minimum,m)
     if(!m)failures.push([amt,k])
    }
    report.push({character:window.selected,frames,minimum,failures})
   }
   return report
  })
  console.log(report.map(r=>[r.character,r.minimum,r.failures.length]))
  fs.mkdirSync('checks',{recursive:true});fs.writeFileSync('checks/continuity.json',JSON.stringify(report,null,2))
  if(report.some(r=>r.failures.length))throw Error('Inspect disconnected silhouettes')
 }finally{await b.close()}
})()
