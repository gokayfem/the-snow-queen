import {Muxer,ArrayBufferTarget} from 'mp4-muxer'
import cold from '../assets/cold.aac'
import warm from '../assets/warm.aac'
import tender from '../assets/tender.aac'

const fps=30,frames=315
const config={codec:'avc1.420028',width:1080,height:1350,bitrate:9800000,framerate:fps,
 latencyMode:'realtime',avc:{format:'avc'}}
export async function supported(){
 try{return !!window.VideoFrame&&(await VideoEncoder.isConfigSupported(config)).supported}
 catch{return false}
}
// Fixed 48 kHz stereo ADTS files produced by ffmpeg. Skip the encoder's
// priming frame. The muxer generates the AAC-LC AudioSpecificConfig.
function music(mux,n){
 const bytes=n>=35&&n<=37||n===30?tender:[4,11,12,13,14,15,18,19,20,21,23,25,29,38,39,40].includes(n)?warm:cold
 for(let p=0,i=-1;p<bytes.length;i++){
   const len=(bytes[p+3]&3)*2048+bytes[p+4]*8+(bytes[p+5]>>5)
   if(len<7||bytes[p]!==255||p+len>bytes.length)throw Error('Invalid score')
   const start=Math.round(i*1024e6/48000)
   if(start>=10.5e6)break
   if(i>=0)mux.addAudioChunkRaw(bytes.subarray(p+7,p+len),'key',start,Math.min(10.5e6-start,Math.round(1024e6/48000)))
   p+=len
 }
}

export async function encode(n,draw,cancelled,progress){
 const target=new ArrayBufferTarget()
 const mux=new Muxer({target,fastStart:'in-memory',
  video:{codec:'avc',width:1080,height:1350,frameRate:fps},
  audio:{codec:'aac',sampleRate:48000,numberOfChannels:2}})
 let fail,count=0
 const encoder=new VideoEncoder({
  output(chunk,meta){try{mux.addVideoChunk(chunk,meta);count++}catch(e){fail=e}},
  error:e=>{fail=e}
 })
 try{
   encoder.configure(config)
   for(let i=0;i<frames;i++){
     if(cancelled())return
     if(fail)throw fail
     const frame=new VideoFrame(draw(i/fps),{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)})
     try{encoder.encode(frame,{keyFrame:i%60===0})}finally{frame.close()}
     progress((i+1)/frames)
     if(i%3===0)await new Promise(r=>setTimeout(r,1))
     while(!fail&&!cancelled()&&encoder.encodeQueueSize>4)await new Promise(r=>setTimeout(r,8))
   }
   await encoder.flush()
   if(fail||count!==frames)throw fail||Error('Incomplete clip')
   music(mux,n)
   mux.finalize()
   return new File([target.buffer],'Snow-Queen-'+String(n).padStart(2,'0')+'.mp4',{type:'video/mp4'})
 }finally{if(encoder.state!=='closed')encoder.close()}
}
