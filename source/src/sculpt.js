import {T,part,dot,gem,hoop,PI,TAU,sin,cos,G,bar,tube,ball} from './engine'
// A swept, tapered curve with parallel-transported sections. Used for all hair, plumes,
// antler velvet, scrolls and the seamless tapered body of the reindeer.
export function sweep(p,c,pts,k=0,n=22,radial=12,gather=0){
 let controls=pts.map(a=>new T.Vector3(...a.slice(0,3)))
 let line=new T.CatmullRomCurve3(controls)
 let frames=line.computeFrenetFrames(n,false)
 let shape=new T.CatmullRomCurve3(pts.map((a,i)=>new T.Vector3(i,a[3],a[4]||a[3])),false,'catmullrom',.48)
 let geo=new T.PlaneGeometry(1,1,radial,n),v=geo.attributes.position
 let U=geo.attributes.uv
 for(let i=0;i<=n;i++){
  let t=i/n,a=line.getPointAt(t),b=shape.getPoint(t),u=frames.normals[i],w=frames.binormals[i]
  for(let j=0;j<=radial;j++){
   let f=TAU*j/radial,h=1+gather*sin(8*f-3.1*t)
   let q=a.clone().addScaledVector(u,Math.max(.0001,b.y)*cos(f)*h).addScaledVector(w,-Math.max(.0001,b.z)*sin(f)*h)
   v.setXYZ(i*(radial+1)+j,...q.toArray())
  }
 }
 geo.computeVertexNormals();geo.userData.unique=true
 return part(p,geo,c,0,0,0,1,1,1,k)
}
export function curls(p,c,style){
 const short=style==='kay',regal=style==='queen'
 for(let j=0;j<5;j++){
  let h=j*.023
  let strand=[[.225,.30,-.058,.011],[.148,.359,.139+h,.063],[.071,.291+h,.251,.079],[-.076,.218+h,.327-h*.45,.06],[-.24,.152+h,.261,.045],[-.316,.153+h,.213,.009]]
  if(short)strand=strand.map(([x,y,z,r])=>[x,y*.73+.025,z-.007,r*.666])
  sweep(p,c,strand,17,26,20,.038)
 }
 for(let j=0;j<3;j++){
 let u=j*.023
 sweep(p,c,[[.049,.337,.098,.014],[.16,.284+u,.239,.073],[.253,.18+u,.232,.057],[.308,.11+u,.192,.038],[.345,.086+u,.13,.009]],17,19,16,.043)
 }
 if(regal)for(let i=0;i<11;i++){
 let a=2.52*i
 let pts=[]
 for(let j=0;j<=10;j++){
 let b=a+.213*j
 pts.push([.417*sin(a)+.059*sin(b*4),.218-.094*j,-.21+.218*cos(a)+.054*cos(b*3),.083-.00076*j*j])
 }
 sweep(p,c,pts,17,24,15,.041)
 }
}
export function regalia(p,silver,gold){
 for(let k of [-1,1]){
 let wing=G(p,.198*k,.73,-.194)
 for(let j=0;j<8;j++){
 let a=j*.131+.291
 let x=sin(a)*k,y=cos(a)
 let q=gem(wing,0x91d9fb,x*.413,y*.471,-.074,.061,.392-.018*j,.038,15)
 q.rotation.z=-k*a
 bar(wing,silver,[.0,.039,0],[x*(.762-.018*j),y*(.81-.016*j),-.038],.009,1)
 dot(wing,0xc5f4ff,x*(.762-.018*j),y*(.81-.016*j),-.038,.019,.019,.019,9)
 }
 }
 for(let h of [0,1,2])for(let s of [-1,1]){
 let path=[]
 for(let j=0;j<=20;j++){
 let f=j/20,a=(h+.8)*.34*s*f
 let y=.503-f*.687+.039*sin(PI*f*3)
 let r=.277+.224*f
 path.push([sin(a)*r,y,cos(a)*r,.008])}
 tube(p,silver,path,.009,1)
 }
}
export function headpiece(g){
 for(let j=-6;j<=6;j++){
 let a=j*.216,r=.39
 let v=G(g,r*sin(a),.296,r*cos(a))
 v.rotation.y=a
 let h=.136+.25*(1-Math.abs(j)/7)**2+(j%2===0?.101:0)
 v.rotation.z=-.122*j
 gem(v,0x9cdfff,0,h/2,0,.055,h*.594,.033,15)
 bar(v,0xfce9bf,[0,0,.024],[0,h,.024],.009,1)
 dot(v,0xd2edff,0,h,.023,.016,.015,.019,9)
 gem(v,0xc7f8ff,0,.008,.036,.039,j===0?.156:.068,.019,1)
 }
}
export function antler(h,s,c){
 let F=(a)=>a.map(([x,y,z,r])=>[x*s,y,z,r])
 sweep(h,c,F([[.092,.114,-.01,.057],[.153,.294,.012,.051],[.296,.368,.041,.041],[.406,.56,.083,.036],[.387,.741,.063,.024],[.318,.855,-.004,.002]]),12,24)
 for(let path of [
 [[.133,.265,.003,.039],[.217,.319,.16,.03],[.264,.429,.219,.018],[.233,.512,.22,.001]],
 [[.263,.35,.046,.036],[.278,.4,.038,.031],[.288,.55,.067,.021],[.221,.713,.104,.001]],
 [[.392,.521,.069,.033],[.498,.604,.023,.024],[.551,.712,-.024,.014],[.524,.837,-.044,.001]],
 [[.39,.672,.065,.026],[.412,.796,.161,.018],[.404,.927,.196,.001]]
 ])sweep(h,c,F(path),12,16)
}
export function peony(p,c,j){
 let a=j*2.4,t=1-j/17,geo=petals[j%3]
 let o=part(p,geo,c,.352*t*sin(a),.352*t*cos(a),1-t,t,t,t,12)
 o.rotation.order='ZXY';o.rotation.z=-a;o.rotation.x=.847-.035*j
}
const petals=Array.from({length:3},(_,k)=>{
 let geo=new T.SphereGeometry(1,17,11)
 let p=geo.attributes.position
 for(let j=0;j<p.count;j++){
 let x=p.getX(j),y=p.getY(j),z=p.getZ(j)
 p.setXYZ(j,x*(.58+.19*y),.674*y,.095*z+.35*x*x-.36*Math.max(y,0)**3+.034*sin(x*9+k))
 }
 geo.computeVertexNormals()
 return geo
})

// Boughs bend out from the trunk and carry separate snow caps.
export const branch=new T.SphereGeometry(1,18,14)
{
 let p=branch.attributes.position
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   p.setXYZ(i,x*(1.-.529*z+.137*sin(z*15)),y*(1.-.311*z)+.28*z*z,z)
 }
 branch.computeVertexNormals()
}
export const prism=(()=>{
 let p=[],uv=[]
 function pt(j,k){
   const a=j*PI/3,rad=[.87,1.,.984,1.,.012][k],t=[0,.034,.59,.785+.061*cos(a+.57),1][k]
   return [sin(a)*rad-.23*t,t,cos(a)*rad]
 }
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  for(let [a,b] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
    let v=pt(i+a,j+b);p.push(...v);uv.push(a,v[1])
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 return geo
})()
export const blade=(()=>{
 let geo=new T.SphereGeometry(1,5,6)
 let p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
 p.setXYZ(i,x*(.92-.73*y),y,.36*z+2.56*y*y)
 }
 geo.computeVertexNormals()
 return geo
})()
