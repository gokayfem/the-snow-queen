import fs from 'node:fs'
import {story} from '../src/story.js'
const pad=n=>('0'+n).slice(-2)
const stamp=a=>'00:'+pad(Math.floor(a/60000))+':'+pad(Math.floor(a/1000)%60)+','+('00'+a%1000).slice(-3)
let chapters=';FFMETADATA1\n',subtitles='',num=0
for(const [i,p] of story.entries()){
 const start=i*12000
 chapters+='[CHAPTER]\nTIMEBASE=1/1000\nSTART='+start+'\nEND='+(start+12000)+'\ntitle='+pad(i+1)+'  '+p.title+'\n'
 const words=p.text.split(' ')
 const best=[{cost:0,cues:[]}]
 for(let a=0;a<words.length;a++){
   if(!best[a])continue
   for(let j=a+1;j<=words.length;j++){
    let caption=words.slice(a,j).join(' '),len=caption.length
    if(len>83)break
    if(len<23&&words.length>5)continue
    let lines=caption
    if(len>42){
      const split=caption.split('').map((v,i)=>v===' '?i:0).filter(i=>i>=len-43&&i<=42)
      if(!split.length)continue
      const k=split.sort((i,j)=>Math.abs(i-len/2)-Math.abs(j-len/2))[0]
      lines=caption.slice(0,k)+'\n'+caption.slice(k+1)
    }
    let cost=best[a].cost+1+((len-62)/29)**2+(/[.?!]$/.test(caption)?0:/[,—]$/.test(caption)?.31:.97)
    if(best[j]&&best[j].cost<=cost)continue
    best[j]={cost,cues:[...best[a].cues,lines]}
   }
 }
 let elapsed=0
 const cues=best[words.length].cues
 for(let [k,section] of cues.entries()){
   let end=k+1<cues.length?elapsed+Math.round((section.length+1)/p.text.length*11550):11550
   subtitles+=(++num)+'\n'+stamp(start+320+elapsed)+' --> '+stamp(start+320+end-20)+'\n'+section+'\n\n'
   elapsed=end
 }
}
fs.writeFileSync('film/book/chapter.txt',chapters)
fs.writeFileSync('output/The-Snow-Queen-Animated.srt',subtitles)

