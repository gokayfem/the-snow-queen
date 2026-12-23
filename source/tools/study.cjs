const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader']})
 try{
 let err=false
 const p=await b.newPage({viewport:{width:1280,height:820}})
 p.on('pageerror',e=>{err=true;console.log(e.stack?.slice(0,550))});p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(-1200));err=true}})
 await p.goto(pathToFileURL(process.cwd()+'/output/Atelier.html').href+'?render')
 await p.waitForFunction(()=>window.ready,null,{timeout:18000})
 for(const type of process.argv.slice(2)){
  fs.mkdirSync('checks/'+type,{recursive:true})
  const max=Number(process.env.LIMIT)||43
  for(let j=0;j<max;j++){
  let s=await p.evaluate(({j,type})=>{
   select(j);const n=Object.keys(plates)[j],r=plates[n]
   const record=type==='proof',c=document.createElement('canvas')
   c.width=record?1920:840;c.height=record?1080:540
   let g=c.getContext('2d');g.fillStyle='#f4ead9';g.fillRect(0,0,c.width,c.height)
   if(type==='proof'){g.drawImage(show(0),0,0)}
   else if(type==='views'||type==='acting'||type==='clay'){
    const pose=type==='acting'
    const args=pose?[0,.58,1.27]:[0,.81,1.57]
    const w=Math.min(490,248/Math.max(.133,r.width))
    for(let i=0;i<3;i++){
     let a=args[i],d=pose&&i>0?2.57:0
     const canvas=model(a,d,pose?1:0,type==='clay'?1:0,0,540/w,0)
     g.save();g.beginPath();g.rect(280*i,0,280,540);g.clip();g.drawImage(canvas,280*i+140-270,0,540,540);g.restore()
    }
   }else if(type==='sim'){
    g.drawImage(show(0),0,0,840,473)
   }else{
    for(let i=0;i<3;i++){
     let w=Math.min(460,250/r.width),a=[3.14159,2.42,-1.24][i]
     let canvas=model(a,0,0,0,0,540/w,0)
     g.save();g.beginPath();g.rect(280*i,0,280,540);g.clip();g.drawImage(canvas,280*i+140-270,0,540,540);g.restore()
    }
   }
   return c.toDataURL('image/jpeg',.94).split(',')[1]
  },{j,type})
  fs.writeFileSync('checks/'+type+'/'+String(j).padStart(2,'0')+'.jpg',Buffer.from(s,'base64'))
  if(err)throw Error('bad renderer')
  }
  console.log(type,max)
 }
 }finally{await b.close()}
})()
