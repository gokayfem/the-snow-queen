const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
async function run(){
 const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']})
 try{
 const proof=!!process.env.PROOF, width=proof?800:1920,height=Math.round(width*9/16)
 const p=await b.newPage({viewport:{width,height}})
 const page=process.env.CUT==='page',close=process.env.CUT==='portrait',lily=process.env.CUT==='lily'
 const folder=page?'film/page':lily?'film/lily':close?'film/portraits':'film/atelier'
 fs.mkdirSync(folder,{recursive:true})
 const fps=60,n=(page?16:lily?24:close?80:160)*fps
 let err='',fd
 p.on('console',m=>{console.log(m.text().slice(-300));if(m.type()==='error')err+=m.text()})
 p.on('pageerror',m=>{console.log(m);err+=m})
 if(!proof)fd=fs.openSync(folder+'/cut.h264','w')
 await p.exposeFunction('send',(s,f)=>{if(proof)fs.writeFileSync(folder+'/'+String(f).padStart(2,'0')+'.jpg',Buffer.from(s,'base64'));else fs.writeSync(fd,Buffer.from(s,'base64'))})
 await p.goto(pathToFileURL(process.cwd()+(page?'/output/The-Snow-Queen.html':'/output/Atelier.html')).href+'?render&tiles')
 await p.waitForFunction(page?()=>window.ready:()=>window.launch,null,{timeout:120000})
 await p.evaluate(async ({fps,n,proof,close,lily,page})=>{
 const smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*x*(10+x*(-15+6*x)))
 const stage=secs=>{
  const k=smooth((secs-1.55)/4.3),far=smooth((secs-12.57)/3.55)
  const detail=k*(1.-far),swing=Math.sin((secs-7.56)*.54)
  const clock=secs*.84+3.81
  draw(20,clock,detail,.332*swing,20,1,.042*Math.cos(.59*secs),.741*(1.-detail)-1.093*detail,0,-.055*detail,0,0)
 }
 const go=page?stage:lily?blossom:close?portrait:cut
 if(proof){
   const out=window.out||document.querySelector('canvas')
 const seq=page?Array.from({length:16},(_,j)=>j+.21):lily?Array.from({length:24},(_,j)=>j+.21):close?Array.from({length:36},(_,i)=>(i+.418)*80/36):[0,3.83,6.97,...Array.from({length:16},(_,j)=>8+j*4+3.61),...Array.from({length:26},(_,j)=>72+j*3+2.72),150,154,159]
   for(let [i,t] of seq.entries()){go(t);await send(out.toDataURL('image/jpeg',.951).split(',')[1],i)}
   return
 }
 const out=window.out||document.querySelector('canvas')
 let config={codec:'avc1.64002a',width:1920,height:1080,bitrate:close?13300000:14700000,framerate:fps,hardwareAcceleration:'prefer-hardware',latencyMode:'quality',avc:{format:'annexb'}}
 if(!(await VideoEncoder.isConfigSupported(config)).supported)config.hardwareAcceleration='no-preference'
 let error,tail=Promise.resolve(),count=0
 let enc=new VideoEncoder({output:c=>{
 let buf=new Uint8Array(c.byteLength);c.copyTo(buf);let s=''
 for(let i=0;i<buf.length;i+=24576)s+=String.fromCharCode(...buf.subarray(i,i+24576))
 let data=btoa(s);tail=tail.then(()=>send(data));count++
 },error:e=>error=e})
 enc.configure(config)
 let start=performance.now()
 for(let k=0;k<n;k++){
   go(k/fps)
   let frame=new VideoFrame(out,{timestamp:Math.round(1e6*k/fps),duration:Math.round(1e6/fps)})
   enc.encode(frame,{keyFrame:k%(fps*2)===0||(close?k%400===0:(k>=4320&&k%180===0))});frame.close()
   while(enc.encodeQueueSize>=5&&!error)await new Promise(r=>setTimeout(r,1))
   if(error)throw error
   if((k+1)%384===0){await tail;console.log(k+1,Math.round(1000*(k+1)/(performance.now()-start))+' fps')}
 }
 await enc.flush();await tail;enc.close()
 if(count!==n)throw Error('missing frames '+count)
 },{fps,n,proof,close,lily,page})
 if(!proof)fs.closeSync(fd)
 if(err)throw Error(err.slice(-420))
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
