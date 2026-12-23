import {T,G,PI,TAU,ball,cyl,dot,box,cube,gem,stain,mat,part,lathe,bar,hoop,world,sin,cos,ease,mix,rng,batch} from './engine'
import * as print from './prints'
const teal=0x103849,gold=0xd19745,leaf=0xf5e7c7,ivory=0xfbeed3
const plane=new T.PlaneGeometry(1,1),paper=new T.PlaneGeometry(1,1,96,32)
export function library(){
 const top=print.cover(),right=print.plate()
 let pinned=[]
 const pages=new Map(),get=n=>{
 if(!pages.has(n)){if(pages.size>=3){let a=[...pages.keys()].filter(k=>!pinned.includes(k)).sort((a,b)=>Math.abs(n-b)-Math.abs(n-a))[0];pages.get(a).dispose();pages.delete(a)}
 pages.set(n,print.page(n-1))}
 return pages.get(n)}
 const desk=G(world),hinge=G(world,0,-.05,0),left=G(world)
 cube(desk,0x593126,0,-.635,0,120,.40,120,2)
 stain(desk,2.93,-.424,.23,9,10.7)
 const sh=stain(desk,-2.8,-.425,.22,9.7,10.6)
 cube(desk,teal,2.76,-.337,0,5.59,.183,7.46,12)
 cube(desk,0xad733d,2.675,-.105,0,5.35,.30,7.135,8)
 cube(desk,gold,2.77,-.25,0,5.53,.02,7.36,1)
 cube(hinge,teal,2.76,.305,0,5.59,.18,7.46,12)
 cube(hinge,gold,2.77,.214,0,5.53,.02,7.36,1)
 const front=part(hinge,plane,mat(teal,3,top),2.76,.396,0,5.58,7.45,1)
 front.rotation.x=-PI/2
 for(let i=0;i<3;i++)bar(hinge,i===1?gold:teal,[.1+i*.049,.397,-3.71],[.1+i*.049,.397,3.71],.015,i===1?1:0)
 bar(desk,teal,[0,-.047,-3.72],[0,-.047,3.72],.233)
 for(let z of [-3.4,-2.76,2.76,3.4])bar(desk,gold,[0,-.047,z-.038],[0,-.047,z+.038],.239,1)
 cube(left,0xb88046,-2.675,-.105,0,5.35,.3,7.135,8)
 const rightLeaf=part(desk,paper,mat(leaf,4,right),0,.056,0),leftLeaf=part(left,paper,mat(leaf,5,right),0,.056,0),flip=part(world,paper,mat(leaf,4,right),0,.066,0)
 // Keep the loose leaf independent of the two boards.
 rightLeaf.material.defines={FIXED_LEAF:1};leftLeaf.material.defines={FIXED_LEAF:1}
 for(let l of [rightLeaf,leftLeaf,flip])l.frustumCulled=false
 const ribbon=cube(left,0x902535,-.43,.147,3.52,.235,.012,1.16,12);ribbon.rotation.y=-.11
 for(let i of [-1,1]){let b=cube(left,gold,-.43+i*.089,.154,3.52,.01,.003,1.16,1);b.rotation.y=-.11}
 let props=G(world),props2=G(world),r=rng(444)
 function candle(x,z,s){
 let h=G(props,x,-.43,z);h.scale.setScalar(s)
 lathe(h,gold,[[0,0],[.67,.015],[.76,.08],[.71,.15],[.47,.185],[.28,.25],[.21,.39],[.37,.48],[.38,.58],[0,.57]],1)
 cyl(h,ivory,0,1.2,0,.31,1.43,12)
 for(let i=0;i<26;i++){let a=i*2.4;ball(h,ivory,.293*sin(a),1.89-r()*.19,.293*cos(a),.04,.105+r()*.24,.046)}
 cyl(h,0x311710,0,1.99,0,.02,.23)
 ball(h,0xff9225,0,2.21,0,.11,.33,.1,9);ball(h,0xffe69b,0,2.16,0,.084,.223,.11,9)
 stain(h,0,.01,0,2.5,2.5)
 }
 candle(-6.85,-1.89,1.32);candle(-8.23,-.79,.86);candle(-7.64,-3.39,1.07)
 function branch(p,x,z,a,len){
 let b=G(p,x,-.36,z);b.rotation.y=a;bar(b,0x512c1b,[0,0,0],[0,.2,-len],.037)
 for(let j=0;j<11;j++){
 let v=G(b,0,j*.017,-j*len/11);v.rotation.y=(j%2?1:-1)*(.38+r()*.57)
 for(let i=0;i<23;i++){
 let s=i%2?1:-1
 dot(v,[0x244c3c,0x355845,0x132f2d][i%3],.13*s,.05,-.052*i,.029,.024,.26).rotation.y=-s*(.53+r()*.35)
 }
 if(j%3===0)for(let l=0;l<5;l++)ball(v,0x97111b,.22*r(),.14+r()*.15,-.45+r()*.24,.105,.104,.1,11)
 }}
 branch(props2,8.85,-2.44,1.24,4.76);branch(props,-8.9,2.8,-.81,2.98);branch(props2,8.27,3.37,.67,2.67)
 for(let j=0;j<2;j++){
 let o=G(props2,6.86+j*1.13,-.03-.14*j,-.61-j*1.7)
 ball(o,j?0xf2bf71:0x991923,0,0,0,.48,.48,.48,j?1:11);hoop(o,gold,0,0,0,.475).rotation.x=PI*.33
 cyl(o,gold,0,.47,0,.13,.18,1);hoop(o,gold,0,.646,0,.13)
 stain(o,0,-.39,0,1.65,1.56)
 }
 function star(p,x,z,a,s){
 let g=G(p,x,-.39,z);g.scale.setScalar(s);g.rotation.y=a
 for(let i=0;i<6;i++){let h=G(g);h.rotation.y=TAU*i/6;bar(h,gold,[0,0,0],[0,0,-.76],.022,1);for(let j=1;j<3;j++)for(let s of [-1,1])bar(h,gold,[0,0,-.2*j],[.17*s,0,-.2*j-.21],.019,1);gem(h,gold,0,0,-.76,.05,.05,.1,1)}
 }
 star(props,-6.7,1.07,.35,.82);star(props2,6.86,1.27,.28,.61)
 for(let k=0;k<100;k++){
 const l=k%2===0
 gem(l?props:props2,gold,(l?-1:1)*(5.8+r()*3.2),-.423,r()*8-4,.015+r()*.031,.024,.031,1)
 }
 batch(props);batch(props2)
 return function(open,old,target,progress){
 hinge.rotation.z=PI*open;left.visible=open>.001;sh.visible=open>.86
 props.position.x=2.55*(1-open);props2.position.x=-2.55*(1-open)
 hinge.position.x=desk.position.x=left.position.x=-2.76*(1-open)
 left.rotation.z=PI*(open-1)
 left.position.y=-.05+.05*cos(left.rotation.z)
 left.position.x-=.05*sin(left.rotation.z)
 pinned=[old,target]
 const turn=old&&target&&old!==target
 flip.visible=!!turn
 if(left.visible)leftLeaf.material.uniforms.verso.value=get(turn?Math.min(old,target):Math.max(1,old||target))
 if(turn)flip.material.uniforms.verso.value=get(Math.max(old,target))
 return turn?(old<target?progress:1-progress):0
 }
}
