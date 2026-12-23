varying vec3 normalV, local;
varying vec2 atlas;
varying vec3 eyeAxis;
uniform float clockT, breeze;
uniform float piece,ride;
void main(){
 vec3 v=position;
 local=v;
 vec3 n=normal;
 float k=0.;
 if(piece==3. || piece==4.){
    float f=clamp((v.y-436.)/416.,0.,1.);
    float gust=sin(clockT*3.142-f*5.2+v.x*.011);
    float w=f*f*breeze;
    v.x-=w*(37.+11.*gust);
    v.z-=w*(156.+25.*gust);
    v.y-=w*(112.+18.*gust);
    n.z+=w*.082*gust;
 }
 if(piece==5.){
   float f=clamp((v.y-547.)/422.,0.,1.);
   v.x-=f*f*11.*breeze;
   v.z+=f*f*breeze*(sin(clockT*3.142+.023*v.x)*13.-7.);
   v.y-=f*f*ride*83.;
   v.x+=ride*f*(v.x-289.)*.115;
 }
 normalV=normalMatrix*n;
 eyeAxis=vec3(modelViewMatrix[0].z,modelViewMatrix[1].z,modelViewMatrix[2].z);
 atlas=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
}
