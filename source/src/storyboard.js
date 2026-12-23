import {PI,sin,cos,mix,curve,smooth,bell,clamp} from './kestrel/math.mjs'
// Time is measured from the end of the page rise. A tableau comes to rest
// at the story's next beat. Replay revisits the entrance from its first mark.
import {react} from './direction'
export function blocking(n,t){
 const actors=[]
 const A=(id,x,z,h,yaw=0,pose={},y=0)=>{
   const actor={id,x,z,h,yaw,y,seed:actors.length*.633,...pose}
   actors.push(actor);return actor
 }
 const G=(...args)=>A('gerda',...args),K=(...args)=>A('kay',...args)
 const u=(a,b)=>smooth(a,b,t),hit=(a,b)=>bell(t-a,b)
 const pulse=(a,b,c,d)=>u(a,b)*(1-u(c,d))
 const f=(...keys)=>curve(keys,t)[0]
 const wave=(s,q=0)=>sin(s*t+q)
 const half=PI/2
 function travel(a,from,to,steps,start,stop,run=0){
  let p=u(start,stop),d=Math.hypot(to[0]-from[0],to[1]-from[1])
  a.x=mix(from[0],to[0],p);a.z=mix(from[1],to[1],p)
  a.stride=p*steps;a.length=d/(steps*a.h);a.steps=steps
  let moving=pulse(start,start+.45,stop-.36,stop)
  a.run=run*moving
  a.rise=a.h*(-.022+(.018+.012*run)*sin(a.stride*PI)**2)*moving
  a.bend=(a.bend||0)+3.4*hit(start+.27,.31)-2.8*hit(stop-.35,.32)
  a.weight=moving
  return a
 }
 function hold(key,person,side,h,grip,roll=0,opts={}){
   return A(key,0,0,h,0,{hand:[actors.indexOf(person),side,grip],roll,shadow:0,...opts})
 }
 function flake(x,y,z,h,i=0){
  return A('flake',x+.042*wave(1.431,i),z,h,.209*wave(2,i),{roll:t*.37+i},y+.065*wave(1.177,i))
 }
 function greet(s,start=1,end=6){
  return [s*(.208+.073*sin((t-start)*6.95+.5*wave(2.3,start))),.778+.032*wave(4.8,start),.091,pulse(start,start+.93,end,end+.92)]
 }
 const touch=(s,k=1)=>[s*.101,.614,.137,k]
 const prayer=(s,k=1)=>[s*.012,.59,.16,k]
 const fly=(amount,rate=10,p=0)=>({beat:amount,phase:rate*t+p})
 const freeze=hit(2.09,.23),nod=wave(3.1)
 if(n===1){
   let q=pulse(.72,2.34,5.2,7.5),r=u(3.8,5.8)
   const wizard=A('wizard',-.72,.32,2.39,.39,{R:[.188,.691,.128,q],L:[-.21,.525,.12,r],look:15*q,nod:18-22*q,bank:-7*q,bend:9*r,smile:r,open:r*(.4+.198*wave(10)),brow:-.66*r})
   A('glass',.779,.32,1.925+.185*q,-.31+.29*r,{roll:.17-.31*q+.04*wave(2.75)},.21+.521*q)
   A('bloom',.104+.57*r,1.11,.617-.34*r,-.22,{roll:.094-.91*r},.103+.955*r)
 }else if(n===2){
   let flight=u(.79,6.7),slip=u(6.45,8.45),base=.057+.996*flight
   A('glass',.073*wave(2.33),.387,1.859,.12*wave(1.91),{roll:.054*nod+.22*slip+.11*wave(13)*hit(6.56,.88)},base)
   for(let s of [-1,1]){
    let rise=base+.157+.173*s*flight+.063*wave(2.12,s)
    A('pupil',s*1.031,.482,1.38,-s*.67,{[s>0?'L':'R']:[-.191*s,.589,.191],bank:s*(5+14*slip),look:-17*s,nod:-19*flight+33*slip,smile:1-slip,open:.516+.285*wave(6.7,s),stride:t*2.5,length:.08,steps:1e8},rise)
   }
 }else if(n===3){
   let crash=u(1.88,2.12),fear=pulse(1.35,2.1,5,8)
   let fall=u(.8,2)
   A('glass',.067+.192*fall,.65,1.801,.18+1.4*fall,{roll:.24+fall*1.07,scale:1-crash},1.035-.881*fall)
   for(let s of [-1,1])A('pupil',s*(.987+.18*fear),.5,1.275,-.532*s,{bank:16*s*fear,nod:34*fall-12,R:[.221,.62,.09,fear],L:[-.21,.639,.104,fear],shut:hit(2.27,.304),open:.933*fear,brow:fear},.254+.685*(1-u(2.36,7))+.124*wave(2.3,s))
 }else if(n===4){
   let q=u(2.78,4.5),laugh=hit(6.217,.852)
   travel(G(0,0,1.841,1.31-.84*q,{R:greet(1,3.42,5.39),smile:.88,nod:3*nod-9*wave(2)*laugh,look:-20+31*q,open:laugh*.9}),[-1.13,.438],[-.449,.489],3,.427,3.69)
   travel(K(0,0,1.941,-1.23+.83*q,{L:greet(-1,3.87,5.925),look:17-32*q,cant:8*q,smile:.956,brow:.76*laugh,open:.722*laugh}),[1.21,.503],[.455,.488],3,.83,3.895)
 }else if(n===5){
   let q=u(2.217,5.036),r=pulse(4.41,5.61,7.41,8.7)
   K(-.478,.654,1.985,.38+.62*q,{R:[.19,.804,.16,r],nod:17-39*q,look:20*q,bank:7*r,open:.628*q,brow:q})
   A('queen',.813,-.276,2.73,-.36,{scale:q,L:[-.176,.719+.061*wave(4.92),.097,r],look:-16,nod:12+5*r,smile:.493*r},.052)
   flake(.728,1.87,.253,1.24*(1-q)+.031);flake(.067,1.194+.49*q,.941,.487,1)
 }else if(n===6){
   let pain=pulse(1.79,1.972,5.81,8.69),jolt=hit(2.04,.28),check=pulse(2.38,3.86,6.3,8.41)
   let g=G(-.738+.542*check,.626,1.89,.368+.615*check,{look:20,nod:-17*check,bend:9*check,brow:check,smile:-.87*check,R:[.116,.738,.204,check]})
   K(.443+jolt*.108,.564,1.962,-.282+.366*pain,{R:[.021,.605,.115,pain],L:[-.06,.823,.101,pulse(2.432,3.25,5.88,7.3)],nod:-23*jolt+18*pain,twist:-8*jolt,shut:.98*pain,bank:-13*jolt,open:.81*jolt,smile:-pain,brow:-1*pain})
   A('bloom',.183,1.21,.581,.035,{roll:-.633*pain},.054)
 }else if(n===7){
   let q=pulse(1.01,2.94,6.8,8.82),a=hit(4.7,1.67)
   const kay=K(-.21,.529,2.156,.231,{nod:14-9*q,cant:8*a,twist:-7*q,look:6*a,brow:-.635*q,smile:.416*q,R:[.1,.697,.199,q],L:[-.12,.668,.201,q]})
   hold('lens',kay,0,.733,[0,.156,0],.127+.47*(1-q))
   flake(-.427,1.034+.529*q,1.119,.36,1);flake(.996,1.466,.395,.45)
 }else if(n<=10){
   let take=u(1.3,6.2),y=n===10?.423+.198*wave(1.226):.071+.031*wave(4)
   let x=n===8?-.105-.73*take:n===10?.84-1.14*take:.07
   let kiss=hit(3.03,.575)+hit(5.196,.705),lean=n===9?kiss:0
   A('queen',x-.31+.095*lean,.548,1.95,.44+lean*.36,{L:[-.115,.523,.191],R:[.123,.487,.178],bank:-3-21*lean,nod:12+22*lean,look:26,shut:lean,wind:1,smile:.334*lean},y+.174-.118*lean)
   A('sleigh',x,.921,1.134,-.038,{roll:.026*wave(2.56)},y)
   if(n===8){
     K(x+1.383,.66,1.359,-.711,{sit:1,nod:25-35*take,brow:take,L:[-.134,.527,.203],R:[.141,.537,.19],bank:10*wave(3)},y-.252)
     A('sled',x+1.38,.763,.53,.09,{},y)
   }else K(x+.235-.113*lean,.566,1.303,-.236,{nod:-17*lean,look:-22,shut:n===9?u(2.831,5.1):.86,R:touch(1),L:touch(-1),bank:6*lean},y+.139)
   if(n===10)G(-1.15,1.27,1.11,.484,{nod:-24,look:15,R:greet(1,.84,3.67),smile:-u(3.,6.),brow:.926})
 }else if(n===11||n===12){
   let tide=u(.75,7.828),drift=n===12?tide:0,x=-.694+1.17*drift,z=.393+.136*drift
   let throw1=pulse(1.1,2.1,2.295,3.107),throw2=pulse(2.678,3.607,3.94,4.91)
   const gerda=G(x,z,1.799,.444,{R:[.187,.719,.194,throw1],L:[-.074,.763,.227,throw2],twist:10*throw1-16*throw2,look:19*tide,nod:9-21*throw1-17*throw2+11*tide,brow:.72,smile:-.832,sit:n===12?1:0},n===12?-.263+.042*wave(2):0)
   if(n===12)A('boat',x,.843,1.132,-.064,{roll:.043*wave(2.4)},.035+.042*wave(2))
   for(let j=0;j<2;j++){
    let at=2.024+j*1.587,release=clamp((t-at)/1.55,0,1),q=u(at,at+1.55),back=u(5.49+.6*j,8.43+.51*j)
    const shoe=hold('shoe',gerda,j,.432,[0,.75,0],-.481+q*PI*2+.126*wave(5,j))
    shoe.release=release;shoe.arc=2.13*release*(1-release)
    shoe.land=[.586+.406*j+(n===11?-.914:.58)*back,.188+.056*wave(4,j),1.384-j*.306-.31*back]
   }
 }else if(n===13||n===14){
   let a=pulse(1,2.52,7.37,8.733),stroke=a*(.5+.5*wave(3.14,-.965))
   let x=-.431
   const g=G(x,.638,n===13?1.534:1.698,.092,{nod:14*a+4*stroke,shut:.945*stroke,cant:6*stroke,smile:.645*a,R:touch(1,a),L:touch(-1,a)},n===13?.114:0)
   const gardener=A('old',.675-.313*a,.494,2.047,-.694,{L:[-.154,.824-.168*stroke,.211,a],R:touch(1,.49),nod:16*a,bank:13*a,look:-19,smile:.65})
   if(n===13)A('boat',-.572,1.081,.697,-.056,{roll:.054*wave(2)},.047)
   hold('comb',gardener,1,.354,[.22,.78,0],1.09-.448*stroke)
 }else if(n===15){
   let q=u(.63,2.51),bow=pulse(1.53,3.411,5.85,8.326),rise=u(4.387,7.925)
   travel(G(0,0,1.773,.862-.581*q,{nod:-18+42*q-22*rise,shut:.974*bow,smile:-.827*bow+.89*rise,open:.436*rise,bend:33*bow,brow:bow,L:[-.064,.75,.144,bow],R:[.064,.75,.144,bow]}),[-1.239,.68],[-.339,.865],4,.19,2.127,.86)
   A('old',.934,.115,2.043,-.57,{look:-11,nod:17,smile:-.61,brow:rise,R:touch(1,rise)})
   A('bloom',.181,1.284,.872,.233,{scale:rise},.096)
 }else if(n===16){
   let latch=pulse(2.64,3.79,5.187,5.914),gate=u(3.83,6.198),turn=u(4.76,6.911)
   A('gate',.243,-.351,2.323,0,{beat:gate})
   let a=G(0,0,1.718,1.655+.462*latch-.781*turn,{R:[.081,.562,.241,latch],nod:12*latch-14*turn,bend:11*latch,look:21*latch,wind:.71,smile:.603*turn})
   if(t<4.6)travel(a,[-1.298,.855],[.112,.298],5,.197,3.737,.973)
   else travel(a,[.112,.298],[1.248,.841],4,5.799,8.614,.814)
 }else if(n===17){
   let hop=hit(1.676,.215)+hit(2.69,.252)+hit(3.737,.242),land=u(1.26,4.277)
   A('crow',1.349-.966*land,.795,1.024,-.088,{...fly(.35*hop),peck:.221*wave(5.617)*land,roll:.106*hop},.313*hop)
   G(-.559,.401,2.002,.411+.391*land,{bend:16*land,nod:21*land-16*u(6,7.84),cant:13*land,look:18,open:hit(6.35,.86)*.79,brow:land,smile:.731*u(6.2,8),R:[.167,.538,.222,land]})
 }else if(n===18){
   const laugh=pulse(4.02,5.124,7.42,8.641),bow=hit(3.54,.889)
   A('princess',-.604,.583,1.972,.47,{R:touch(1,laugh),L:[-.031,.721,.107,laugh],nod:-13*laugh+6*wave(10)*laugh,shut:.78*laugh,smile:laugh,open:laugh*(.6+.327*wave(9)),brow:bow,look:20})
   travel(A('prince',0,0,2.04,-1.29+.629*u(1.9,3.182),{R:touch(1,bow),L:[-.226,.691,.13,u(3,5)],look:-22*u(2.1,4.46),bend:32*bow,open:.562*pulse(3.,3.5,4.836,5.64),smile:u(2.3,4.644)}),[1.346,.484],[.521,.697],4,.24,2.978)
 }else if(n===19){
   const step=u(.6,6.645),hops=.053*sin(step*5*PI)**2
   let g=travel(G(0,0,1.535,1.109-.817*u(5.47,7.5),{R:[.176,.699,.187],look:-17,nod:-15+9*wave(2),brow:.66},.419*step+hops),[-1.324,1.04],[.218,.613],5,.6,6.645)
   hold('lamp',g,0,.518,[-.072,.99,0],.102*wave(4))
   for(let j=0;j<2;j++)A('crow',.473+.81*step-j*.463,.426,.576,3.02,{...fly(.81,12.25,j),roll:.06*wave(3,j)},1.183+j*.62+.345*step+.203*wave(2.16,j))
   A('horse',1.227-2.526*u(1.,6.9),-.112,1.179,.118,{...fly(.87,9.2),scale:pulse(.81,1.54,6.1,7.3)},.213+.064*wave(9.2))
 }else if(n===20){
   const q=pulse(.706,3.517,5.827,8.814),dis=u(4.86,6.942)
   let g=G(-.107,1.142,1.46,.121,{R:[.214,.778,.101,q],nod:-23*q+14*dis,look:24*q,cant:-7*q,smile:.66*q-dis,brow:dis,open:hit(4.52,.685)*.833})
   hold('lamp',g,0,.473,[-.072,.99,0],.067*wave(3.364)-.118*hit(3.4,.52))
 }
 if(n===21){
   let a=u(1.27,7.911),flee=u(4.261,8.456)
   A('coach',.852-.847*a,.036,1.725,-.085,{roll:.023*wave(4.171)},.018+.023*wave(4.22))
   G(-.883,.954,1.643,.294,{R:greet(1,2.92,7.74),nod:-21*flee,look:22,smile:.914,cant:-6})
   A('crow',.785-2.19*flee,.56,.581,.177,{...fly(flee,13.93),roll:-.21*flee},1.417+.977*flee+.161*wave(2.568)*flee)
 }else if(n===22){
   let q=u(1.49,3.895),fear=pulse(2.72,3.58,5.78,8.192)
   A('coach',-.077-.62*q,-.183,1.695,.124)
   const a=travel(A('robber',0,0,1.918,-1.28+.679*q,{L:[-.212,.673,.12,u(3.36,4.659)],R:[.162,.547,.156,q],nod:8*q,look:-21,brow:-q,smile:-q,open:.52*hit(4.81,.385)}),[1.354,.396],[.518,.907],4,1.38,3.456,.932)
   hold('knife',a,0,.661,[0,.782,0],.491+.354*fear)
   G(-.51-.38*fear,1.064,1.535,.546,{L:touch(-1,fear),R:touch(1,fear),bank:12*fear,open:hit(3.44,.423),brow:fear,nod:-16,look:12})
 }else if(n>=23&&n<=25){
   const asleep=n===24?u(.339,2.494):0,signal=u(1.91,3.521),cut=u(3.04,3.592),nurse=hit(3.52,.84)
   if(n!==24)A('stag',-.837,-.147,2.01,.02,{peck:n===25?.187-.274*cut:.117*wave(2.28),...fly(n===25?.135*cut:.033,5)},.043)
   for(let j of [-1,1]){
    const land=u(1.017+j*.321,3.162+j*.2)
    A('pigeon',j*(1.019-.248*land),-.289,.617,j<0?.241:2.951,{...fly((1-land)*.748,10.92,j),peck:.25*wave(4.81,j),roll:.117*wave(2.771,j)},2.299-.369*land+.098*wave(4,j)*(1-land))
   }
   let girl=G(n===25?-.929:-.532,1.078,1.55,.341,{R:touch(1,signal),nod:n===24?-32*signal:-16,cant:8,look:n===24?26*wave(1.6):22,open:hit(4.4,.721)*.728,brow:signal,smile:n===25?.816*cut:.13})
   let arm=n===25?[-.125,.712-.304*cut,.169,pulse(1.4,2.881,4.143,5.115)]:n===23?[-.181,.728,.198,pulse(.9,2.2,5.3,7.313)]:touch(-1,asleep)
   const bandit=A('robber',n===25?.651-.218*nurse:.629,.575,1.899,-.541,{L:arm,R:n===25?greet(1,5.713,7.778):touch(1,.857),shut:asleep,bank:asleep*18+(n===25?6*nurse:0),look:-21,nod:27*asleep+5+7*nurse,bend:n===25?17*nurse:11*asleep,smile:n===25?.787*cut:.206*signal,brow:n===23?-.626:.05})
   if(n===25)hold('knife',bandit,1,.597,[0,.78,0],-.54-.683*nurse)
   else A('lamp',1.308,.961,.675)
 }else if(n===26||n===38){
   let north=n===26,p=wave(north?8.896:6.631),x=(north?1:-1)*(-.556+1.07*u(0,9)),rise=-.027+.041*(p+1)
   A(north?'stag':'horse',x,.524,2.179,0,{...fly(north?.949:.614,north?8.896:6.631),peck:.067*p},rise)
   const j=north?1:-1
   A(north?'gerda':'robber',x-(north?.397:.185)*j,.613,1.572,j*1.24,{sit:1,saddle:true,bend:9+5*p,wind:1,look:-26*j,nod:-8+4*p,R:north?[.09,.521,.19]:greet(1,1,7.45),L:[-.095,.541,.191],smile:.8,cant:2.25*p},rise+(north?.414:.598))
   if(north){
    for(let i=0;i<4;i++){
      const f=(t*(.374+.017*i)+i*.25)%1
      flake(1.89-3.78*f,.61+.446*i+.13*wave(2.4,i),-.526,.259,i).scale=smooth(0,.14,f)*(1-smooth(.85,1,f))
    }
   }else{
    G(1.053,.997,1.269,-.372,{L:greet(-1,1.586,7.289),nod:-22,look:-20,smile:.87})
    K(1.522,.68,1.367,-.426,{R:greet(1,2.44,6.88),nod:-17,look:-19,smile:.728})
   }
 }else if(n===27||n===28||n===29){
   let q=pulse(.44,2.38,5.124,6.411),read=wave(4.52),answer=pulse(1.67,2.206,4.117,5.167),dismiss=n===28?u(5.54,6.337):0
   const woman=A(n===27?'lap':'finn',-.541,.412,2.089,.312,{R:n===29?[.208,.692,.147,answer]:[.161,.532+.166*q-.191*dismiss,.218],L:n===29?touch(-1,q):[-.057,.636+.031*read,.198,q],look:n===29?14+21*answer*wave(5.4):7+read*5*q,nod:n===29?12-9*answer:17-9*q+3*read,bend:6*q,smile:n===29?.843*answer:.192,brow:q*.625,open:n===29?.483*answer*(.793+.192*wave(10)):.054})
   G(.666,.912,1.549,-.418,{nod:-19+12*hit(6.25,.71),look:-22,L:touch(-1,q),smile:.735*u(5,7.7),brow:q})
   if(n===29)A('stag',-1.381,-.48,1.534,.092,{peck:.149-.176*answer})
   else{
    A('pot',-.128,1.197,.571)
    let fish=hold('fish',woman,0,.328,[.489,.482,0],-.192+.06*read+1.512*dismiss,{scale:1-u(6.071,6.412)*(n===28?1:0)})
    fish.release=dismiss;fish.land=[-.128,.348,1.197]
   }
 }else if(n===30){
   let kiss=pulse(1.03,3.17,5.74,8.14),sob=hit(5.037,1.376)
   A('stag',-.685+.138*kiss,.476,2.459,.064,{peck:.212*kiss+.032*wave(2.13)})
   G(.742-.245*kiss,.568,1.734,-.79,{nod:-17+10*kiss,look:-21,bend:9*kiss,L:[-.106,.814,.181,kiss],shut:kiss,smile:-sob,brow:kiss})
 }else if(n===31||n===32){
   let pray=n===32?u(.345,2.94):0,fight=u(3.219,6.284),fear=n===31?u(3.5,6.66):0
   let g=G(0,0,1.875,.151,{R:prayer(1,pray+.751*fear),L:prayer(-1,pray+.617*fear),nod:23*pray-9*fight,look:n===31?27*wave(1.657):0,shut:pray*(1-u(6,7.5)),smile:-fear+.56*pray*fight,brow:1,open:.44*fear})
   if(n===31)travel(g,[-.184,-.083],[.015,1.02],4,.26,4.74)
   else{g.x=.016;g.z=.887}
   for(let i of [-1,1]){
    let z=u(1.24+i*.274,5.31+i*.37),l=n===32?fight:0
    let guard=A('guard',i*(1.442-.55*z+.986*l),-.283+.73*z,1.648,-i*.344,{scale:(n===31?z:1)*(1-l),roll:.256*i*l,bank:6*i*z,nod:14*z,stride:2.722*t+i+1,steps:1e7,length:.161},.003+.029*wave(5,i)**2)
    if(n===32)A('angel',i*(.379+.65*fight),.658,1.387,.312*i,{scale:u(2.174,4.33),R:[.223,.666,.139],L:[-.223,.666,.139],beat:.74*wave(5,i),stride:2.91*t,length:.091,steps:999,nod:12*wave(2),smile:.671},1.423-.324*fight+.102*wave(3,i))
    flake(i*(1.351-z*.48),.213+.869*z,.581,.664*(1-.996*z)+.077)
    flake(i*1.36,1.58-.42*i,.471,.364*(1-l)+.03,1)
   }
 }else if(n===33){
   let up=u(1.14,6.661),cast=pulse(2.288,3.776,6.4,8.666)
   A('queen',0,.585,2.316,-.346+.64*up,{L:[-.176,.742,.114,cast],R:[.176,.757,.14,cast],nod:16-31*up,cant:5*wave(.766),look:13*wave(1.),shut:1-u(1,2.976),brow:-cast,smile:-.426},.041+.058*up)
 }else if(n===34){
   let a=pulse(.481,1.654,3.388,4.7),b=pulse(4.46,5.64,7.462,8.5)
   let k=K(.06,.169,2.057,.235-.49*b,{bend:23+13*(a+b),L:[-.084,.599,.212,b],R:[.104,.559,.226,a],look:-11-12*b,nod:23,cant:6*a-7*b,brow:-.76,smile:-.696})
   flake(-.887,1.315,.535,.553)
 }else if(n>=35&&n<=37){
   let run=n===35?u(.581,3.189):1,hug=n===35?u(2.632,4.134):n===36?1:1-u(.965,3.308)
   let awake=n===35?0:n===36?u(3.287,6.237):1
   const sob=hit(2.66,.709)+hit(4.273,.611),song=n===36?pulse(.769,1.41,4.864,5.962):0
   let joy=n===37?u(3.061,5.816):0
   let release=n===37?1-hug:0
   const close=hit(3.859,.815)
   let g=G(.008-.424*release,.709,1.921,1.383-.326*hug-.989*release,{R:[.233,.685,.146,hug],L:[-.023,.691,.244,hug],bend:5*hug+2.14*hit(3.53,.28)*(n===35?1:0)+1.24*sob*song,look:-28*hug-9*release,nod:7*hug-18*joy,cant:-9*hug,smile:n===35?-.923*hug:n===36?-.707+1.464*awake:.972,brow:.5*hug*(1-awake),shut:hug*(1-awake),wind:1-run,open:.742*song*(.67+.33*wave(8))+.69*joy})
   if(n===35)travel(g,[-1.341,.532],[.008,.709],5,.426,3.315,1)
   const k=K(.446+.081*awake*hug+.028*release,.544,2.008,-.755-.247*awake+.646*release,{R:[.144,.528,.239,awake*hug],L:[-.081,.653,.22,awake*hug],look:21-11*awake+11*release+18*awake*hug,nod:16-12*awake-18*joy,shut:n===36?.828*close+.117:.089,bend:1.517+awake*hug*4.744,smile:-.841+awake*1.795-.394*(n===36?hit(5.54,.365):0),brow:.31*awake,open:joy*.679+song*.246*sob,cant:6*awake*hug})
   if(n===37){
    let reach=pulse(1.45,3.36,6.06,8.178)
    g.R=[.191,.607,.086,reach];k.L=[-.19,.58,.123,reach]
    g.clasp=reach;g.level=1.184
    g.L=greet(-1,4.12,6.144);k.R=greet(1,4.417,6.859)
   }
 }else if(n===39){
   let q=u(1.367,4.233)
   for(let i of [-1,1]){
     let a=(i<0?G:K)(0,0,i<0?1.679:1.775,-.29*i,{nod:-12*q-7*wave(2),look:-13*i*q,smile:.896,open:hit(5.747,.96)*.563,[i<0?'L':'R']:greet(i,4.19,6.87)})
     travel(a,[.764*i,-.482],[.472*i,.667],5,.571+(i+1)*.264,5.259+.227*i)
   }
   A('bell',0,-.641,.753,0,{roll:.446*wave(4.31),pivot:[0,.931,0]},2.16)
 }else if(n===40){
   let q=u(.816,2.872),sit=u(3.092,5.283),twinkle=hit(6.13,.713)
   for(let i of [-1,1]){
    const a=(i<0?G:K)(i*(.543-.092*q),.871-.286*sit,i<0?2.03:2.158,-i*(.42-.25*sit),{nod:-7+12*sit-5*twinkle,look:-i*(9+14*q),cant:i*7,smile:.931,shut:twinkle*.9,sit,open:twinkle*.482,[i<0?'R':'L']:[-i*.192,.552,.108,q]},-(i<0?.442:.134)*sit)
    if(i<0){a.clasp=q;a.level=1.175-.255*sit}
   }
   A('pigeon',-.923+1.485*u(1.626,7.88),-.619,.426,.234,{...fly(.839,13.113)},2.135+.214*wave(2.131))
 }
 for(const d of actors)react(n,t,d)
 return actors
}
