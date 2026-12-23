import {TextureLoader,RepeatWrapping} from 'three'
import leatherD from '../assets/brown_leather_Diffuse.jpg'
import leatherN from '../assets/brown_leather_nor_gl.jpg'
import fabricD from '../assets/quatrefoil_jacquard_fabric_Diffuse.jpg'
import fabricN from '../assets/quatrefoil_jacquard_fabric_nor_gl.jpg'
import snowD from '../assets/snow_02_Diffuse.jpg'
import snowN from '../assets/snow_02_nor_gl.jpg'
import woodD from '../assets/rosewood_veneer_02_Diffuse.jpg'
import woodN from '../assets/rosewood_veneer_02_nor_gl.jpg'
export const maps={}
export async function surfaces(){
 const loader=new TextureLoader()
 const files={leatherD,leatherN,fabricD,fabricN,snowD,snowN,woodD,woodN}
 await Promise.all(Object.entries(files).map(async ([id,url])=>{
   const t=await loader.loadAsync(url);t.anisotropy=4;t.wrapS=t.wrapT=RepeatWrapping;maps[id]={value:t}
 }))
}
