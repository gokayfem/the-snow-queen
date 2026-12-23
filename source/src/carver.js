import * as T from 'three'
import {V,PI,sin,cos,smooth,mix} from './kestrel/math.mjs'
export const tau=PI*2
export const both=[-1,1]
export function at(rows,x){
 let k=0
 while(k<rows.length-2&&rows[k+1][0]<x)k++
 const a=rows[k],b=rows[k+1],v=Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))
 return a.slice(1).map((q,i)=>mix(q,b[i+1],v))
}
// Each part is cut in the elevation's coordinate system. Coordinates are
// relative to the central vertical, positive Y down, positive Z towards us.
// Every lattice is sewn separately, preserving hard seams and UV islands.
export function bench(r){
 const W=Math.min(1,r.width)*500,H=500/Math.max(1,r.width)
 const xyz=[],ix=[],uv=[],color=[],mask=[],seams=[],back=[],aux=[]
 const [tw,th]=r.atlas,[X,Y,w,h]=r.rects[0],[B,C,bw,bh]=r.rects[2]
 let rig=-1,total=0
 function part(key=-1){rig=key}
 function surface(paint,m,n,fn){
  let j0=xyz.length/3,hex=Array.isArray(paint)?paint[0]:paint,mode=Array.isArray(paint)?paint[1]:0
  const cr=((hex>>16)&255)/255,cg=((hex>>8)&255)/255,cb=(hex&255)/255
  ++total
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   const [x,y,z,f=1,px=x,py=y,light=1,blush=0,localU=px,localV=py]=fn(i/m,j/n)
   xyz.push(x/H,1-y/H,z/H)
   const u=(px/W+.5),v=py/H
   uv.push((X+w*u)/tw,(Y+h*v)/th)
   back.push((B+bw*(1-u))/tw,(C+bh*v)/th)
   color.push(cr*light+blush*.08,cg*light-blush*.09,cb*light-blush*.071);mask.push(f,mode)
   seams.push(rig);aux.push(localU,localV)
   if(i&&j){
    let a=j0+(m+1)*j+i
    ix.push(a-m-2,a-1,a-m-1,a-m-1,a-1,a)
   }
  }
 }
 // Height, centre, horizontal radius, centre depth, depth radius.
 function cut(paint,rows,opts={}){
  const {m=44,n=Math.min(110,Math.max(12,Math.ceil((rows.at(-1)[0]-rows[0][0])/2.1))),flute=0,pleats=10,power=1,tip=0,shape,sector=PI,turn=0}=opts
  const y0=rows[0][0],y1=rows.at(-1)[0],ease=(z)=>Math.sign(z)*Math.pow(Math.abs(z),power)
  let line
  const point=(a,b)=>{
   const y=mix(y0,y1,b)
   if(!a)line=at(rows,y)
   let [cx,rx,cz,rz]=line
   const t=(a*2-1)*sector+turn,s=sin(t),c=cos(t),k=1.+flute*b*sin(t*pleats+.2)
   let x=cx+rx*ease(s)*k,z=cz+rz*ease(c)*k,q=y-tip*s*s*b*b
   return shape?shape(x,q,z,c,s,b,t):[x,q,z,c]
  }
  surface(paint,m,n,point)
  if(sector===PI)for(const end of [0,1]){
   const [,x,r,z,d]=rows[end?rows.length-1:0]
   if(r<1.25||d<1.25)continue
   const tone=Array.isArray(paint)?paint[0]:paint
   surface([tone,2],m,3,(a,j)=>{
    const [u,y,v]=point(a,end)
    return [mix(x,u,j),mix(mix(y0,y1,end),y,j),mix(z,v,j),0]
   })
  }
 }
 function spin(paint,rows,opts={}){cut(paint,rows.map(([y,rx,d=rx,z=0])=>[y,0,rx,z,d]),opts)}
 function oval(paint,x,y,z,w,h,d,opts={}){
  const {m=24,n=16,angle=0,shape}=opts
  surface(paint,m,n,(a,b)=>{
   const l=(a-.5)*tau,t=PI*b,u=sin(t)*sin(l)*w,v=-h*cos(t),f=cos(l)
   let xx=x+u*cos(angle)-v*sin(angle),yy=y+u*sin(angle)+v*cos(angle),zz=z+d*sin(t)*f
   return shape?shape(xx,yy,zz,f,u/w,v/h):[xx,yy,zz,f]
  })
 }
 function cord(paint,rows,opts={}){
  const {m=14,n=Math.max(6,(rows.length-1)*7),shape,flat=1}=opts
  const path=new T.CatmullRomCurve3(rows.map(([x,y,z])=>V(x,y,z)),false,'catmullrom',.36)
  const widths=new T.CatmullRomCurve3(rows.map((q,i)=>V(i,q[3],q[4]??q[3]*flat)),false,'catmullrom',.31)
  let p,dir,left,across,radius
  surface(paint,m,n,(a,b)=>{
   if(a===0){
    p=path.getPoint(b);dir=path.getTangent(b)
    left=V(dir.y,-dir.x,0)
    if(left.length()<.0001)left.set(1,0,0)
    left.normalize();across=left.clone().cross(dir).normalize();radius=widths.getPoint(b)
   }
   let l=(a-.5)*tau,c=cos(l),s=sin(l)
   const q=p.clone().addScaledVector(left,s*radius.y).addScaledVector(across,c*radius.z)
   return shape?shape(q.x,q.y,q.z,c,s,b):[q.x,q.y,q.z,c]
  })
 }
 function ring(paint,x,y,z,rx,ry,t,axis=0,skew=0){
  surface(paint,68,12,(a,b)=>{
   let l=a*tau,u=b*tau,v=sin(l)*(rx+t*cos(u)),h=(ry+t*cos(u))*cos(l),f=sin(u)
   return axis?[x+v,y+t*f+skew*v,z+h,cos(l)]:[x+v,y+h+skew*v,z+t*f,f]
  })
 }
 function panel(paint,outline,z,depth,opts={}){
  // Loft the front outline into a carved relief. The radial fan uses
  // the artist's specified centre for concave crests and petals.
  const {at,roll=0,bend=0,backScale=.985}=opts
  const cx=at?at[0]:outline.reduce((s,p)=>s+p[0],0)/outline.length
  const cy=at?at[1]:outline.reduce((s,p)=>s+p[1],0)/outline.length
  surface(paint,outline.length,12,(a,b)=>{
   let p=outline[Math.round(a*outline.length)%outline.length],f=(b-.5)*PI
   let s=cos(f)*(b<.5?backScale:1.),x=mix(cx,p[0],s),y=mix(cy,p[1],s)
   let h=depth*Math.sign(f)*Math.pow(Math.abs(sin(f)),.55)
   return [x,y,z+h+roll*(x-cx)+bend*(y-cy),sin(f)]
  })
 }
 function solid(paint,x,y,z,w,h,d,opts={}){
  const m=Math.min(2,w*.05,h*.05)
  cut(paint,[[y-h*.5,x,.01,z,.01],[y-h*.5+m,x,w*.5,z,d*.5],[y+h*.5-m,x,w*.5,z,d*.5],[y+h*.5,x,.01,z,.01]],{n:Math.min(64,Math.ceil(h/m)+2),m:32,power:.14,...opts})
 }
 function finish(){
  const geo=new T.BufferGeometry()
  function attr(k,v,n){geo.setAttribute(k,new T.Float32BufferAttribute(v,n))}
  attr('position',xyz,3);attr('uv',uv,2);attr('versoMap',back,2)
  attr('sideMap',aux,2);attr('coverage',mask,2);attr('seam',seams,1);attr('ground',color,3)
  geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere()
  geo.userData.pieces=total;geo.userData.unique=true
  return geo
 }
 return {key:r.key,H,W,part,cut,spin,oval,cord,ring,panel,solid,surface,finish}
}
