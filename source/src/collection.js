import * as T from 'three'
import {create} from './gerda'
import {solver,weights} from './pose'
import {bench} from './carver'
import {faces} from './portraits'
import {person} from './tailoring'
import {animal} from './animals'
import {object} from './objects'
import enamelSource from './enamel.glsl'
import lilySurface from './lily.glsl'
const enamel=enamelSource.replace('#include_lily',lilySurface)
import vert from './gouache.vert.glsl'

export const members=window.plates
export const all=Object.keys(members)
function texture(r){
 if(r.tex)return r.tex
 const tex=new T.Texture(r.image)
 tex.flipY=false;tex.needsUpdate=true;tex.anisotropy=4
 return r.tex=tex
}
export async function loadPlates(keys=all){
 const queue=[...new Set(keys)]
 await Promise.all(Array.from({length:Math.min(queue.length,4)},async()=>{
  while(queue.length){
   const row=members[queue.shift()]
   if(row.image)continue
   if(!row.loading){
    const img=new Image()
    img.src=row.src||'data:image/webp;base64,'+row.paint
    row.loading=img.decode().then(()=>{row.image=img;row.paint=null}).finally(()=>row.loading=null)
   }
   await row.loading
  }
 }))
}
const u=value=>({value})
export function mount(id,parent,reader=false){
 const r=members[id],root=new T.Group()
 root.name=id;parent.add(root)
 const tex=texture(r)
 if(id==='gerda'){
  let scale=new T.Group();root.add(scale);scale.scale.setScalar(1/1090)
  scale.position.y=.5
  const g=create(scale,tex)
  scale.traverse(o=>{if(o.isMesh){o.material.uniforms.inBook=u(+reader);o.material.userData.illustrated=true;o.geometry.userData.unique=true}})
  return {root,...g}
 }
 let geo=r.geo
 if(!geo){
 const shop=bench(r)
 const sculpt=all.indexOf(id)<17?(all.indexOf(id)<=10||id==='angel'?(person(shop),true):animal(shop)):object(shop)
 if(!sculpt)throw new Error('Unregistered carving '+id)
 geo=r.geo=shop.finish();geo.userData.unique=false
 }
 const [sx,sy,sw,sh]=r.rects[1], [aw,ah]=r.atlas
 const type=all.indexOf(id)
 const clay=u(0),clockT=u(0),motion=u(0)
 const a=weights(id),skin=Array.from({length:12},()=>new T.Matrix4()),play=solver(id,skin)
 const role=a?1:['stag','horse'].includes(id)?2:['crow','pigeon'].includes(id)?3:['pine','fir','bloom','bridge'].includes(id)?4:0
 const finish=['stove','lamp','house','snow'].includes(id)?1:['glass','flake','lens','crystal'].includes(id)?2:['comb','knife','bell','sleigh','coach','pot','gate'].includes(id)?3:0
 const [cx,cy,R,top,chin]=faces[id]||[0,0,1,0,1]
 const mat=new T.ShaderMaterial({vertexShader:vert,fragmentShader:enamel,side:T.DoubleSide,uniforms:{
   acting:u(0),elbowY:u(0),expression:u(new T.Vector4()),facial:u(new T.Vector4(cx,cy,R,chin-cy)),knee:u(new T.Vector4()),cue:u(new T.Vector4()),
   clay,seated:u(0),number:u(type),profileWindow:u(new T.Vector4(sx/aw,sy/ah,sw/aw,sh/ah)),
   reverseWindow:u(new T.Vector4(...r.rects[2].map((v,j)=>v/(j%2?ah:aw)))),
   widthRatio:u(r.depth),pigment:u(tex),skin:u(skin),clockT,motion,role:u(role),finish:u(finish),
   facing:u(r.right?1:-1),inBook:u(+reader),joints:u(a?new T.Vector4(...a.slice(0,4)):new T.Vector4(r.right?1:-1,0,0,0)),
   wrist:u(a?new T.Vector4(...a.slice(4)):new T.Vector4())
 }})
 mat.userData.illustrated=true
 root.add(new T.Mesh(geo,mat))
 return {uniforms:mat.uniforms,count:geo.index.count/3,parts:geo.userData.pieces,root,clay,update(t,w=0){clockT.value=t;motion.value=w;if(a)play(t,w)}}
}
export function release(obj){
 const mats=new Set()
 obj.traverse(o=>{if(o.geometry?.userData.unique)o.geometry.dispose();if(o.material?.userData.illustrated)mats.add(o.material)})
 mats.forEach(m=>m.dispose());obj.removeFromParent()
}
export function purge(keep=[]){
 for(let id of all){
  const r=members[id]
  if(r.tex&&!keep.includes(id)){r.tex.dispose();r.tex=null;if(r.geo){r.geo.dispose();r.geo=null}}
 }
}
