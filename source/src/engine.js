import {maps} from './surfaces'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import vertexShader from './vertex.glsl'
import fragmentShader from './fragment.glsl'
import tm from './lib/tonemap.glsl'
import post from './post.glsl'
export {T}
export const canvas=document.querySelector('canvas'), recording=location.search.includes('render')
const renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:recording,powerPreference:'high-performance'})
export const world=new T.Scene(),camera=new T.PerspectiveCamera(23,1,1,120),sun=new T.OrthographicCamera(-11,11,10,-10,.1,58)
sun.position.set(-13,20,5.4);sun.lookAt(0,0,0);sun.updateMatrixWorld()
world.background=new T.Color(0x191827)
canvas.addEventListener("webglcontextlost",window.failLoad)
const shadow=new T.WebGLRenderTarget(2048,2048,{depthTexture:new T.DepthTexture(2048,2048)})
const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,samples:recording?4:2,depthTexture:new T.DepthTexture(1,1)})
const u=value=>({value})
const common={memory:u(0),sun:u(new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)),clockT:u(0),shadowMapA:u(null),depthOnly:u(0),pageTurn:u(0),mood:u(new T.Vector3(1,1,1))}
const uni={frame:u(rt.texture),dep:u(rt.depthTexture),size:u(new T.Vector2()),time:common.clockT,focus:u(20),detail:u(0)}
const screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:uni,vertexShader:'varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:tm+'\n'+post,depthTest:false,depthWrite:false}))
screen.frustumCulled=false
export function resize(w,h){
 camera.aspect=w/h;camera.updateProjectionMatrix()
 renderer.setSize(w,h,false);rt.setSize(w,h);uni.size.value.set(w,h)
}
export function render(t,f,focus,detail,mood,thaw=0){
 common.memory.value=thaw
 common.clockT.value=t;common.pageTurn.value=f;common.mood.value.set(...mood)
 uni.focus.value=focus;uni.detail.value=detail
 common.depthOnly.value=1;common.shadowMapA.value=null
 renderer.setRenderTarget(shadow);renderer.render(world,sun)
 common.depthOnly.value=0;common.shadowMapA.value=shadow.depthTexture
 renderer.setRenderTarget(rt);renderer.render(world,camera)
 renderer.setRenderTarget(null);renderer.render(screen,camera)
}
const cache=new Map()
export function mat(c,k=0,art=null,verso=art){
 const id=c+'-'+k
 if(!art&&cache.has(id))return cache.get(id)
 const m=new T.ShaderMaterial({uniforms:{...common,...maps,kind:u(k),dye:u(new T.Color(c)),art:u(art),verso:u(verso),ink:u(0)},vertexShader,fragmentShader,side:[3,4,5,6,13].includes(k)?T.DoubleSide:T.FrontSide,transparent:k===13,depthWrite:k!==13})
 if(!art)cache.set(id,m)
 return m
}
export const PI=Math.PI,TAU=PI*2,{sin,cos}=Math,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,t)=>a+t*(b-a)
export const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export function G(p,x,y,z){return add(p,new T.Group(),x,y,z)}
export function part(p,geo,c,x,y,z,sx=1,sy=1,sz=1,k=0){
 let o=add(p,new T.Mesh(geo,c?.isMaterial?c:mat(c,k)),x,y,z);o.scale.set(sx,sy,sz);return o
}
const sphere=new T.SphereGeometry(1,24,18),small=new T.SphereGeometry(1,11,8),unit=new T.BoxGeometry(),lozenge=new RoundedBoxGeometry(1,1,1,2,.13),disk=new T.CylinderGeometry(1,1,1,32),spike=new T.ConeGeometry(1,1,16),crystal=new T.OctahedronGeometry(),plane=new T.PlaneGeometry(),ring=new T.TorusGeometry(1,.055,8,48)
export const ball=(p,c,x,y,z,a,b=a,d=a,k)=>part(p,sphere,c,x,y,z,a,b,d,k)
export const dot=(p,c,x,y,z,a,b=a,d=a,k)=>part(p,small,c,x,y,z,a,b,d,k)
export const cube=(p,c,x,y,z,a,b,d,k)=>part(p,unit,c,x,y,z,a,b,d,k)
export const box=(p,c,x,y,z,a,b,d,k)=>part(p,lozenge,c,x,y,z,a,b,d,k)
export const cyl=(p,c,x,y,z,r,h,k)=>part(p,disk,c,x,y,z,r,h,r,k)
export const cone=(p,c,x,y,z,r,h,k)=>part(p,spike,c,x,y,z,r,h,r,k)
export const gem=(p,c,x,y,z,a,b=a,d=a,k)=>part(p,crystal,c,x,y,z,a,b,d,k)
export const hoop=(p,c,x,y,z,r,k=1)=>part(p,ring,c,x,y,z,r,r,r,k)
export function stain(p,x,y,z,a,b){let o=part(p,plane,0x170c13,x,y,z,a,1,b,13);o.scale.set(a,b,1);o.rotation.x=-PI/2;o.layers.set(1);return o}
camera.layers.enable(1)
export function bar(p,c,a,b,r,k=0,taper=false){
 const u=new T.Vector3(...a),v=new T.Vector3(...b),m=u.clone().lerp(v,.5)
 let o=(taper?cone:cyl)(p,c,m.x,m.y,m.z,r,u.distanceTo(v),k)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
 return o
}
export function tube(p,c,pts,r,k=0){
 const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),Math.max(12,pts.length*4),r,9)
 geo.userData.unique=true;return part(p,geo,c,0,0,0,1,1,1,k)
}
export function lathe(p,c,pts,k=0,flute=0){
 const geo=new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),64)
 if(flute){const v=geo.attributes.position;for(let i=0;i<v.count;i++){let r=1+flute*sin(Math.atan2(v.getZ(i),v.getX(i))*16);v.setX(i,v.getX(i)*r);v.setZ(i,v.getZ(i)*r)}geo.computeVertexNormals()}
 geo.userData.unique=true;return part(p,geo,c,0,0,0,1,1,1,k)
}
export function fixed(o){o.userData.live=true;return o}
// Batch every rigid subtree. Skinned joints and time-driven objects keep their pivots.
export function batch(root){
 root.updateWorldMatrix(true,true)
 function pack(g){
   const buckets={},iv=g.matrixWorld.clone().invert()
   function collect(o){
     if(o!==g && o.userData.live){pack(o);return}
     if(o.isMesh&&o!==g&&!o.geometry.userData.unique&&o.material.uniforms.art&&!o.material.uniforms.art.value&&!o.material.transparent){
      const k=o.material.uniforms.kind.value
      ;(buckets[o.geometry.uuid+k]??=[]).push(o)
     }
     o.children.forEach(collect)
   }
   collect(g)
   for(const b of Object.values(buckets)){
     if(b.length<3)continue
     const m=new T.InstancedMesh(b[0].geometry,b[0].material,b.length)
     b.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(iv,o.matrixWorld));m.setColorAt(i,o.material.uniforms.dye.value);o.removeFromParent()})
     g.add(m)
   }
 }
 pack(root)
}
export function remove(o){
 o.traverse(a=>{if(a.isInstancedMesh)a.dispose();if(a.material?.userData.illustrated||a.material?.userData.particle)a.material.dispose();if(a.geometry?.userData.unique)a.geometry.dispose();if(a.material?.userData.local){a.material.uniforms.art.value.dispose();a.material.dispose()}})
 o.removeFromParent()
}
