import {T,part,G,ball,box,gem,bar,cyl,cone,hoop,lathe,tube,dot,PI,TAU,sin,cos,fixed,stain,ease} from './engine'
export const gold=0xd99d44,wax=0xffecce,red=0xb01f31,ink=0x142336,ice=0x8ed8fa,snow=0xe9f7ff,bark=0x57332c
export function flake(p,x,y,z,s,m=ice,k=1){
 let f=G(p,x,y,z);f.scale.setScalar(s)
 for(let j=0;j<6;j++){let q=G(f);q.rotation.z=j*TAU/6
 bar(q,m,[0,0,0],[0,1,0],.036,k);gem(q,m,0,.88,0,.098,.17,.08,k)
 for(let side of [-1,1])for(let i of [.34,.56])bar(q,m,[0,i,0],[.18*side,i+.19,0],.027,k)
 }return f
}
