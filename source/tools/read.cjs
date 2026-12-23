const {chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--disk-cache-size=1','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']})
try{
const p=await b.newPage({viewport:{width:1440,height:900}})
p.setDefaultTimeout(40000)
let e='';p.on('pageerror',a=>{console.log(a);e+=a});p.on('console',m=>{if(m.type()==='error')e+=m.text();console.log(m.text().slice(-250))})
const url=pathToFileURL(process.cwd()+'/output/The-Snow-Queen.html').href
await p.goto(url);await p.waitForFunction(()=>window.ready)
const snap=async id=>p.screenshot({path:'checks/ui'+id+'.jpg',quality:94})
async function fps(){
 console.log('fps',await p.evaluate(()=>new Promise(resolve=>{let count=0,start=performance.now();function frame(now){if(now-start>=1700)resolve(1000*count/(now-start));else{count++;requestAnimationFrame(frame)}}requestAnimationFrame(frame)})))
}
await snap(0);await p.click('#open');await p.waitForTimeout(2900);await snap(1);await fps()
await p.click('#contents');await snap('index');await p.click('[data-page="26"]');await p.waitForTimeout(2400);await snap(26)
await p.click('#zoom');await p.waitForTimeout(1600);await snap('near');await fps()
await p.keyboard.press('ArrowRight');await p.waitForTimeout(4440);await snap('next')
await p.keyboard.press('r');await p.waitForTimeout(300);await snap('read')
await p.keyboard.press('Escape');await p.keyboard.press('z');await p.waitForTimeout(1200)
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(1200);await snap('mobile')
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(4620);await snap('back')
console.log('Errors',e.slice(-400))
if(e)throw Error('Reader failed')
}finally{await b.close()}
})()
