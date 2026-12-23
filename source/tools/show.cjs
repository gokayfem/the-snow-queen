const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
async function run(){
 const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']})
 try{
 const proof=!!process.env.PROOF, width=proof?800:1920,height=Math.round(width*9/16)
 const p=await b.newPage({viewport:{width,height}})
 const reel=process.argv.includes('--reel')
 const folder='film/'+(reel?'reel':'book')
 fs.mkdirSync(folder,{recursive:true})
 const fps=reel?60:30,n=(reel?60:480)*fps
 let err='',fd
 p.on('console',m=>{console.log(m.text().slice(-300));if(m.type()==='error')err+=m.text()})
 p.on('pageerror',m=>{console.log(m);err+=m})
 if(!proof)fd=fs.openSync(folder+'/cut.h264','w')
 await p.exposeFunction('send',(s,f)=>{if(proof)fs.writeFileSync(folder+'/'+String(f).padStart(2,'0')+'.jpg',Buffer.from(s,'base64'));else fs.writeSync(fd,Buffer.from(s,'base64'))})
 await p.goto(pathToFileURL(process.cwd()+'/output/The-Snow-Queen.html').href+'?render')
 await p.waitForFunction(()=>window.ready,null,{timeout:100000})
 await p.evaluate(async ({fps,n,proof,reel})=>{
 const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*x*(10+x*(-15+6*x)))
 const mix=(a,b,u)=>a+(b-a)*u
 const clamp=x=>Math.min(1,Math.max(0,x))
 // End time, spread, action in and out, camera dolly, azimuth, tracking.
 const list=[
  [5,20,.04,5.84,.87,-2.78,-.23,.113,0,0,0,0],
  [10,4,1.27,6.29,-2.11,-4.375,-.227,.129,0,0,.01,.073],
  [15,6,1.06,5.471,-4.16,-5.17,.141,-.125,-.039,.126,.04,.141],
  [20,11,.759,5.3,-2.854,-1.864,.265,-.072,-.352,.02,-.229,-.219],
  [25,16,.75,6.61,-2.28,-2.182,-.245,.2,-.516,.242,-.121,-.064],
  [30,18,2.61,7.146,-3.41,-4.642,-.021,.257,0,.02,.074,.185],
  [35,26,.64,6,-3.031,-3.768,-.095,.066,-.63,.188,.167,.132],
  [40,32,.47,5.923,-1.6,-2.718,-.211,.104,0,0,-.024,.031],
  [45,35,.117,5.13,-1.47,-4.16,.124,-.014,-.418,.148,-.146,-.098],
  [50,36,2.301,6.923,-5.761,-6.17,-.193,.106,.225,.273,.161,.197],
  [55,37,.7,9.133,-3.13,-.816,.086,-.035,.172,0,.021,-.107],
  [60,40,1.827,7.066,-3.548,.83,.175,.036,.02,0,-.055,0]
 ]
 const go=seconds=>{
  if(reel){
   const j=list.findIndex(s=>seconds<s[0]),s=list[j]
   const [end,page,inT,outT,d0,d1,a0,a1,x0,x1,y0,y1]=s
   const u=1-(end-seconds)/5,q=.51*u+.49*ease(u)
   const z=j===0?ease(u/.628):j===11?1-ease((u-.352)/.625):1
   const yaw=mix(a0,a1,q)
   const drift=j===0?mix(d0,d1,z*.58+q*.42):j===11?mix(d0,d1,1-z):mix(d0,d1,q)
   draw(page,mix(inT,outT,u),z,yaw,page,1,.017*Math.cos(seconds*.63),drift,mix(x0,x1,q)*z,mix(y0,y1,q)*z,0,.077)
  }else{
   const page=Math.min(40,1+Math.floor(seconds/12)),time=seconds%12
   const tr=clamp(time/1.477),u=clamp((time-1.46)/10.54)
   const before=page-1
   const local=tr<.465&&before?10.54+time:Math.max(0,time-1.46)
   const key=shot(page,local,16/9)
   const z=ease((time-1.45)/1.54)*(1-ease((time-9.92)/2.059))
   arrival.value=time-1.19
   draw(page,seconds,z,key.yaw,before,tr,key.pitch,.98*(1-z)+z*key.drift,key.x*z,key.y*z,0,.03,local)
  }
 }
 const out=document.querySelector('canvas')
 if(proof){
  const seq=reel?Array.from({length:60},(_,j)=>j+.444):Array.from({length:40},(_,j)=>j*12+8.189)
  for(let [i,t] of seq.entries()){go(t);await send(out.toDataURL('image/jpeg',.953).split(',')[1],i)}
  return
 }
 let config={codec:'avc1.64002a',width:1920,height:1080,bitrate:reel?16500000:12400000,framerate:fps,hardwareAcceleration:'prefer-hardware',latencyMode:'quality',avc:{format:'annexb'}}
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
   enc.encode(frame,{keyFrame:k%(fps*2)===0||k%(fps*(reel?5:12))===0});frame.close()
   while(enc.encodeQueueSize>=5&&!error)await new Promise(r=>setTimeout(r,1))
   if(error)throw error
   if((k+1)%384===0){await tail;console.log(k+1,Math.round(1000*(k+1)/(performance.now()-start))+' fps')}
 }
 await enc.flush();await tail;enc.close()
 if(count!==n)throw Error('missing frames '+count)
 },{fps,n,proof,reel})
 if(!proof)fs.closeSync(fd)
 if(err)throw Error(err.slice(-420))
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
