import {peony,branch,blade} from './sculpt'
import {T,G,PI,TAU,ball,cyl,dot,box,cube,cone,gem,stain,mat,part,lathe,bar,hoop,world,sin,cos,ease,mix,rng,batch,fixed,tube} from './engine'
import {gold,wax,red,ink,ice,snow,bark,flake} from './cast'
const circle=new T.CircleGeometry(1,100)
export function particles(p,density,color,rad,high,mode){
 let pos=[],r=rng(1002)
 for(let i=0;i<density;i++)pos.push(r()-.5,r(),r()-.5)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.userData.unique=true
 const u={time:{value:0},size:{value:rad},hh:{value:high},mode:{value:mode},shade:{value:new T.Color(color)}}
 let m=new T.ShaderMaterial({uniforms:u,transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`
 uniform float time,size,hh,mode;
 varying float fade;
 void main(){
 vec3 v=position;
 float t=time*(.14+.09*sin(179.*position.z));
 v.y=fract(v.y+t*mode);
 v.x+=.059*sin(1.27*time+v.y*2.3+position.z*16.);
 fade=smoothstep(.0,.15,v.y)*(1.-smoothstep(.77,1.,v.y))*(.49+.43*sin(time*1.52+30.*position.x));
 if(mode==0.){v.y=fract(v.y+time*.027);v.x+=.03*sin(time*.7);fade*=.42;}
 vec4 mv=modelViewMatrix*vec4(v*vec3(size,hh,size),1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=max(1.,(.57+position.x)*117./max(2.,-mv.z));
 }`,fragmentShader:`uniform vec3 shade;varying float fade;
 void main(){float r=length(gl_PointCoord-.5);float l=1.-smoothstep(.0,.5,r);gl_FragColor=vec4(shade*(.75+2.5*l*l),l*fade);}`})
 m.userData.particle=true
 let a=new T.Points(geo,m);a.layers.set(1);a.frustumCulled=false;p.add(a)
 return t=>u.time.value=t
}
export function stage(n){
 const root=G(world,2.69,.16,.36),floor=G(root,0,.18,0),r=rng(n*983),moves=[]
 const warm=[4,6,11,12,13,14,15,16,39,40].includes(n)
 const room=[18,19,20,23,24,25,27,28,29].includes(n)
 const sea=[11,12,13].includes(n)
 const palace=n>=31&&n<=37
 const day=warm&&n!==16
 const north=n>=26&&n<39
 const c=room?0x764539:sea?0x157d92:palace?0x679cbe:warm?n===16?0x82713a:0x548350:snow
 stain(root,0,.008,0,5.52,5.49)
 cyl(root,0x103141,0,.085,0,2.123,.139,12)
 cyl(root,gold,0,.071,0,2.15,.053,1)
 cyl(root,gold,0,.153,0,2.119,.037,1)
 cyl(root,c,0,.164,0,2.073,.033,sea||palace?7:room?2:10)
 for(let j=0;j<72;j++){let a=j*TAU/72;gem(root,j%3?gold:wax,2.138*sin(a),.117,2.138*cos(a),.019,.03,.018,1)}
 let disc=G(floor,0,1.13,-1.25)
 disc.rotation.x=-.34
 const sky=mat(day?0x82bfdf:north?0x06204d:n===20?0x532439:room?0x53243a:0x28255e,14)
 sky.uniforms.ink.value=n===20?1:0
 part(disc,circle,sky,0,0,0,1.996,1.996,1,14)
 let wire=hoop(disc,gold,0,0,0,2.006)
 wire.scale.z*=.37;wire.scale.x*=.992;wire.scale.y*=.992
 for(let i=-15;i<16;i++){let a=i*PI/24;dot(disc,i%3?wax:gold,1.947*sin(a),1.947*cos(a),.051,.026,.026,.021,i%3?1:9)}
 moves.push(particles(floor,north?188:94,warm?0xffb44c:0xb5e7ff,3.63,3.02,warm||room?.39:-.83))
 if(room){
 let rug=ball(floor,0x9f2339,0,.016,.41,1.64,.021,1.37,12)
 for(let k=0;k<2;k++){
 let trim=hoop(floor,gold,0,.043,.41,1)
 trim.scale.set(1.493-.13*k,1.22-.107*k,.16);trim.rotation.x=PI/2
 }
 for(let i=0;i<46;i++){let a=TAU*i/46;gem(floor,wax,1.443*sin(a),.046,.41+1.174*cos(a),.029,.008,.042,1)}
 }
 const anim=f=>moves.push(f)
 return {anim,root,floor,n,r,room,day,sea,palace,disc,update:t=>moves.forEach(f=>f(t)),light:day?[1.1,1.03,.95]:[.89,.955,1.12]}
}
export function pine(ctx,x,z,h,white=true){
 let g=G(ctx.floor,x,0,z),r=ctx.r;g.scale.setScalar(h)
 cone(g,bark,0,.463,0,.061,.926,12)
 stain(g,0,.029,0,.719,.564)
 for(let j=0;j<8;j++){
 let y=.266+j*.088,rad=.278-.028*j
 cone(g,0x143c31,0,y+.06,0,rad*.766,.267,10)
 for(let k=0;k<11;k++){
 let a=TAU*k/11+j*2.4+r()*.215
 let root=G(g,0,y+r()*.024,0);root.rotation.y=a
 root.rotation.x=.332-j*.058+r()*.14
 let c=[0x113c39,0x2e6754,0x104039,0x396348][(j+2*k)%4]
 let w=.95+r()*.184
 part(root,branch,c,0,0,rad*.536,rad*.307,.044,w*rad*.561,10)
 if(white)part(root,branch,snow,0,.027,rad*.531,rad*.297,.036,w*rad*.515,10)
 for(let s of [-1,1]){
   let twig=part(root,branch,c,s*.105*rad,-.004,.718*rad,rad*.131,.028,rad*.347,10)
   twig.rotation.y=.59*s
   if(white&&r()<.647)part(root,branch,snow,s*.114*rad,.018,.738*rad,rad*.15,.026,rad*.296,10).rotation.y=.59*s
 }
 if(r()<.174)dot(root,0xff9931,0,-.026,rad*.92,.0093,.011,.0093,9)
 }}
 if(white)cone(g,snow,0,.929,0,.058,.224,10)
}
export function patch(ctx,dry=false){
 let {floor,r,day}=ctx
 for(let i=0;i<110;i++){
 let a=i*2.4,radius=1.67+r()*.36,x=radius*sin(a),z=radius*cos(a)
 if(day||dry){
 for(let k=0;k<13;k++){
 let bladeColor=dry?[0xe9a03c,0x8e331b,0xa26d22][k%3]:[0x98b845,0x73a245,0x278145,0x2a5642][k%4]
 let o=part(floor,blade,bladeColor,x+r()*.24-.12,.073,z+r()*.24-.12,.022,.075+r()*.143,.027,21)
 o.rotation.order='YXZ';o.rotation.y=r()*TAU;o.rotation.x=-.33+r()*.81
 }
 }
 let c=dry?[0xd35525,0xe69830,0x711d11][i%3]:day?[0x3a7032,0x78a54b,0x225a49][i%3]:snow
 dot(floor,c,x,.027+r()*.037,z,.082+r()*.105,.07+r()*(z>0?.036:.13),.085+r()*.092,10)
 if(day||dry){
  for(let j=0;j<4;j++)dot(floor,c,x,.124,z,.029,.116+r()*.107,.021,10).rotation.z=r()*2-1
  if(i%3===0)dot(floor,i%2?red:wax,x,.237,z,.048)
 }
 }}
export function rose(p,x,y,z,size){
 let u=G(p,x,y,z);u.rotation.x=-.57;u.scale.setScalar(size)
 for(let j=0;j<15;j++)peony(u,j%2?0xa60928:0xe32b48,j)
 for(let j=0;j<4;j++){let a=j*1.55;dot(u,0x146340,1.02*sin(a),1.02*cos(a),-.18,.305,.744,.187,12).rotation.z=-a}
 return u
}
export function flowers(ctx,x,z,h,count=5,animate=false){
 const {floor,r}=ctx,g=fixed(G(floor,x,0,z))
 for(let j=0;j<count;j++){
 let a=j*2.4,h1=h*(.55+r()*.45),v=.28*cos(a),w=.28*sin(a)
 bar(g,0x345737,[0,0,0],[v,h1,w],.025)
 for(let i=1;i<4;i++)dot(g,0x338355,i*.23*v+.05*cos(i*3),i*.23*h1,i*.23*w,.086,.14,.043,10).rotation.z=(i%2?1:-1)*.9
 rose(g,v,h1,w,.107+r()*.078)
 }
 if(animate)ctx.anim(t=>{g.scale.y=.045+.955*ease(.49+.57*sin(t*.79+x));g.rotation.z=.04*sin(t*2)})
}
export function cabin(ctx,x,z,s,col,summer=false){
 let g=G(ctx.floor,x,.005,z);g.scale.setScalar(s);g.rotation.y=x*-.32
 box(g,col,0,.65,0,1,1.3,.823,12)
 for(let i=0;i<14;i++){cube(g,col,0,.1+.091*i,0,1.017,.086,.839,12)}
 for(let a of [-1,1]){
  box(g,bark,.477*a,.68,.435,.068,1.325,.069)
  box(g,wax,.276*a,1.62,.568,.067,1.043,.068).rotation.z=.653*a
  if(!summer)for(let j=0;j<12;j++){
    let o=cone(g,ice,.593*a,1.184+rng(33*j)()*.029,-.48+j*.086,.027,.105+.113*Math.abs(sin(j*4)),15)
    o.rotation.x=PI
  }}
 for(let j=0;j<19;j++){
 let x=(j-9)*.055
 dot(g,j%4?gold:wax,x,1.161+.056*x*x,.476,.016,.018,.015,j%4?1:9)
 }
 cube(g,bark,0,.19,0,1.038,.083,.897)
 for(let i=0;i<9;i++){
 let w=1-i*.114;cube(g,col,0,1.33+i*.075,0,w,.084,.82)
 }
 for(let a of [-1,1]){
 box(g,bark,a*.31,1.605,0,.12,1.074,1.13).rotation.z=a*.65
 box(g,summer?0x90352b:snow,a*.35,1.661,0,.108,1.09,1.12,summer?20:10).rotation.z=a*.65
 for(let j of [0,1]){
 let y=.504+j*.475
 for(let side of [-1,1]){
   let b=G(g,a*.231+side*.166,y,.491)
   cube(b,0x512d25,0,0,0,.038,.401,.068)
 }
 cube(g,0x5a352b,a*.231,y+.194,.482,.374,.043,.091)
 cube(g,0x552c27,a*.231,y,.427,.335,.397,.052)
 cube(g,0xffa529,a*.231,y,.462,.265,.327,.049,9)
 cube(g,bark,a*.231,y,.49,.026,.335,.022)
 cube(g,bark,a*.231,y,.49,.277,.024,.024)
 cube(g,wax,a*.231,y-.205,.49,.385,.055,.094)
 }}
 cyl(g,gold,0,1.49,.444,.132,.057,1).rotation.x=PI/2
 ball(g,0xffd576,0,1.49,.457,.105,.105,.056,9)
 box(g,0x934235,.255,1.89,0,.184,.618,.253)
 box(g,wax,.255,2.187,0,.219,.093,.297)
 if(!summer)for(let j=0;j<5;j++){
 let f=fixed(dot(g,0xe7dbc6,.255,2.2,0,.09))
 ctx.anim(t=>{let a=(t*.32+j*.2)%1;f.position.set(.255+.32*a+.038*sin(t*2+j),2.2+.618*a,-.08*a);f.scale.setScalar(.101*sin(PI*a))})
 }
 return g
}
export function village(ctx,s=false){
 cabin(ctx,-1.07,-.638,1.19,0xc46238,s)
 cabin(ctx,1.03,-.767,1.06,0x31707b,s)
 cabin(ctx,.05,-1.046,.647,0xbb8039,s)
}
export function lantern(p,x,y,z,s=1){
 let l=G(p,x,y,z);l.scale.setScalar(s)
 cyl(l,gold,0,0,0,.168,.066,1)
 cyl(l,0xff9724,0,.187,0,.113,.314,9)
 for(let j of [-1,1])for(let i of [-1,1])cyl(l,ink,.09*j,.187,i*.09,.014,.335)
 cone(l,gold,0,.4,0,.189,.148,1);hoop(l,gold,0,.511,0,.083)
 return l
}
