const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
async function run(){
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
 const proof=!!process.env.PROOF,width=proof?360:1080,height=width*16/9
 const p=await b.newPage({viewport:{width,height}})
 const folder='film/vertical'
 fs.mkdirSync(folder,{recursive:true})
 const fps=48,n=24*fps
 let err='',fd
 p.on('console',m=>{console.log(m.text().slice(-300));if(m.type()==='error')err+=m.text()})
 p.on('pageerror',m=>{err+=m})
 if(!proof)fd=fs.openSync(folder+'/cut.h264','w')
 await p.exposeFunction('send',(s,f)=>{if(proof)fs.writeFileSync(folder+'/'+f+'.jpg',Buffer.from(s,'base64'));else fs.writeSync(fd,Buffer.from(s,'base64'))})
 await p.goto(pathToFileURL(process.cwd()+'/output/The-Snow-Queen.html').href+'?render')
 await p.waitForFunction(()=>window.ready,null,{timeout:100000})
 await p.evaluate(async ({fps,n,proof})=>{
 const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*x*(10+x*(-15+6*x)))
 const mix=(a,b,u)=>a+(b-a)*u
 const src=document.querySelector('canvas'),out=document.createElement('canvas')
 out.width=src.width;out.height=src.height
 const g=out.getContext('2d',{alpha:false})
 g.scale(src.width/1080,src.width/1080)
 // End, page, action interval, distance, azimuth, x tracking, y.
 const list=[
 [3,33,1.4,4.9,15,9,-.42,.11,0,0,.19],
 [5,3,.87,3.13,12.9,16.9,-.18,.13,0,.1,-.08],
 [7,6,1.04,3.58,11.2,6.7,-.13,.12,0,.4,.09],
 [9,9,3.86,6.26,7.3,9.5,.2,-.16,0,.03,.03],
 [11,11,1.48,4.38,9.6,13.1,.21,-.14,-.46,.07,-.39],
 [14,26,2.05,6.61,12.9,10.65,-.24,.165,-.53,.27,.12],
 [16,32,2.56,5.71,10.8,15.9,.13,-.23,0,0,.15],
 [18,35,1.35,4.6,13.,8.6,-.17,.12,-.4,.25,.01],
 [20.5,36,3.24,6.43,6.97,6.13,.23,.056,.25,.27,.17],
 [24,40,4.63,7.81,11.7,15.,.21,-.16,0,0,-.13]
 ]
 const verse=[
 [3,9,'A splinter of glass','froze Kay’s heart.'],
 [9,16,'Gerda went north','to bring him home.'],
 [16,20.5,'In a palace of ice,','one warm tear.']
 ]
 function go(now){
  const i=list.findIndex(a=>a[0]>now),[end,page,a,b,d,e,f,h,x,y,dy]=list[i]
  const start=i?list[i-1][0]:0,u=(now-start)/(end-start),v=.53*ease(u)+.47*u
  const closing=i===9,opening=i===0
  const lift=opening?ease((now-.45)/1.5):closing?1-ease((now-21.59)/1.48):1
  const open=opening?ease((now-.11)/.99):closing?1-ease((now-22.78)/.992):1
  const local=mix(a,b,u)
  arrival.value=opening?now-.76:99;snow.value=i===5?now-11.32:99
  const angle=opening||closing?-.067:.0
  // Match the cover, its foil and the room light across the loop.
  draw(page,closing?now-24+4.1:now+4.1,lift,mix(f,h,v),opening||closing?0:page,open,.018*Math.cos(now),
   lift*(mix(d,e,v)-11.95*16/9)-open*(1-lift)*9.4,
   mix(x,y,v)*lift,(dy-(i>0&&i<9?.033*mix(d,e,v):0))*lift,angle,0,local)
  g.drawImage(src,0,0,1080,1920)
  const stanza=verse.find(([a,b])=>now>=a&&now<b)
  if(stanza){
   const [from,to,line,second]=stanza
   const opacity=ease((now-from)/.31)*ease((to-now)/.32)
   g.save();g.globalAlpha=opacity
   let ink=g.createLinearGradient(0,1220,0,1840)
   ink.addColorStop(0,'#06162600');ink.addColorStop(.43,'#061626eb');ink.addColorStop(1,'#061626')
   g.fillStyle=ink;g.fillRect(0,1220,1080,700)
   g.textAlign='center';g.fillStyle='#ebc580';g.font='45px story';g.fillText('✦',540,1399)
   g.fillRect(430,1381,71,2);g.fillRect(579,1381,71,2)
   g.fillStyle='#fff5d9';g.font='73px story';g.fillText(line,540,1484)
   g.fillStyle='#f5cf87';g.font='76px italic';g.fillText(second,540,1556)
   g.restore()
  }
 }
 if(proof){
  for(let i=0;i<24;i++){go(i+.48);await send(out.toDataURL('image/jpeg',.94).split(',')[1],i)}
  return
 }
 let config={codec:'avc1.64002a',width:1080,height:1920,bitrate:19200000,framerate:fps,hardwareAcceleration:'prefer-hardware',latencyMode:'quality',avc:{format:'annexb'}}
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
   enc.encode(frame,{keyFrame:k%(fps*2)===0||k%(fps*1)===0});frame.close()
   while(enc.encodeQueueSize>=5&&!error)await new Promise(r=>setTimeout(r,1))
   if(error)throw error
   if((k+1)%384===0){await tail;console.log(k+1,Math.round(1000*(k+1)/(performance.now()-start))+' fps')}
 }
 await enc.flush();await tail;enc.close()
 if(count!==n)throw Error('missing frames '+count)
 },{fps,n,proof})
 if(!proof)fs.closeSync(fd)
 if(err)throw Error(err.slice(-420))
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exit(1)})
