import {T,rng,canvas} from './engine'
import {cues} from './direction'
const styles=['spell','break','wind','petal','frost','water','honey','feather','strike','ember','heart','bell']
export const snow={value:99},arrival={value:99}
export function wonder(ctx){
 const {n,floor}=ctx,c=cues[n-1]
 const r=rng(2141*n),geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:960*3},r),3))
 geo.userData.unique=true
 const tint=({spell:n===14?0xffc680:n===32?0xffecae:0x74eeff,petal:0xff8779,honey:0xffcf75,
  ember:0xff872d,heart:0xffba71,bell:0xffdc8a,strike:0xffcf98})[c.kind]||0x92e5ff
 const U={age:{value:0},snow,arrival,height:{value:900},kind:{value:styles.indexOf(c.kind)},at:{value:new T.Vector3(c.x,c.y,.58)},tint:{value:new T.Color(tint)}}
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`
 uniform float age,height,snow,arrival;
 uniform int kind;
 uniform vec3 at,tint;
 varying float alpha,star,flake;
 varying vec3 rgb;
 void main(){
   vec3 p=position;
   float a=p.x*6.283,h=p.y*2.-1.,q=sqrt(1.-h*h);
   vec3 dir=vec3(q*cos(a),h,q*sin(a));
   vec3 pt=at;
   float t=age-p.z*.22,k=max(0.,t);
   float life=1.9,rad=.032;
   star=step(.79,p.z);flake=0.;
   rgb=mix(tint,vec3(1.),p.z*.6);
   if(gl_VertexID>=360){
     // A touch shakes a snow globe. Flakes rise on a vortex and drift down.
     t=snow-.13*p.z;k=max(0.,t);
     float spin=a+3.1*(1.-exp(-k*2.2))+k*.52;
     pt=vec3(cos(spin),0.,sin(spin))*(.41+1.86*sqrt(p.z));
     pt.y=.15+p.y*1.75+(1.-exp(-k*4.))*2.14-.84*k;
     pt.x+=.19*sin(a*6.+k*3.);
     life=4.7;rad=.038;flake=step(.89,p.z);rgb=vec3(.64,.94,1.);
   }else if(gl_VertexID>=240){
     t=arrival-.34*p.y;k=max(t,0.);life=1.63;
     pt=vec3(2.03*cos(a+k),.055+(1.06+p.z)*k,2.03*sin(a+k));
     rgb=vec3(1.,.6,.21);
   }else if(kind==0||kind==4||kind==10||kind==11){
     // Tapered helix of starlight climbs from the rim, then unravels.
     float path=p.x,base=kind==10?.51:1.17;
     t=age+.6-path*1.42;k=max(t,0.);
     float phase=path*8.84+3.28+.64*k;
     float radius=base*(.72+.38*sin(path*3.14))+.6*k;
     pt+=vec3(radius*cos(phase),path*1.7-.85+.42*k,radius*sin(phase));
     pt+=vec3(sin(111.*p.y),h,cos(73.*p.z))*(.041+.28*k)*p.z;
     life=1.32;rad=kind==4?.024:.043;
   }else if(kind==1||kind==5||kind==8){
     t=age-p.z*.057;k=max(t,0.);
     if(kind==5)dir.y=abs(dir.y);
     pt+=dir*(.73+p.z)*(kind==1?2.9:1.58)*k;
     pt.y+=k*(1.-k*3.31);
     life=1.22;
   }else if(kind==2||kind==7){
     t=age+.6-p.z*1.3;k=max(t,0.);
     pt=vec3(2.21-k*2.49,.83+1.3*p.y+.53*sin(a+k*2.),dir.z*1.52);
     rad=.026;life=1.79;
   }else{
     pt+=dir*(.32+.52*k)+vec3(.24*sin(4.*k+a),.74*k,.13*cos(k*3.+a));
     rad=.023;life=2.26;
   }
   alpha=smoothstep(0.,.13,t)*(1.-smoothstep(.37*life,life,t))*smoothstep(.01,.16,pt.y)
      *(.74+.26*sin(8.*k+23.*a));
   if(alpha<.003){gl_Position=vec4(3.,0.,0.,1.);gl_PointSize=1.;return;}
   vec4 v=modelViewMatrix*vec4(pt,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(height*rad*(.47+.71*p.z+star+flake)*2.45/max(.5,-v.z),1.2,80.);
 }`,fragmentShader:`
 varying float alpha,star,flake;
 varying vec3 rgb;
 void main(){
   vec2 d=abs(2.*gl_PointCoord-1.);
   float r=length(d);
   float light=exp(-18.*r*r)+.09*exp(-4.*r*r);
   float spoke=mix(min(d.x,d.y),min(d.y,abs(d.x*.866-d.y*.5)),flake);
   light+=star*(1.-smoothstep(.035,.105,spoke))*(1.-smoothstep(.06,1.,r));
   gl_FragColor=vec4(rgb*2.65,alpha*min(1.,light));
 }`})
 m.userData.particle=true
 const trail=new T.Points(geo,m);trail.frustumCulled=false;trail.layers.set(1);floor.add(trail)
 ctx.anim(t=>{
   U.age.value=t-c.time;U.height.value=canvas.height
   // The second splash on the river, and the two kisses.
   if(n===11&&t>=5.14){U.age.value=t-5.14;U.at.value.x=.98}
   else if(n===11)U.at.value.x=c.x
   if(n===12&&t<5.14){U.age.value=t-3.56;U.at.value.x=.58}
   else if(n===12)U.at.value.x=c.x
   if(n===9&&t<4.57)U.age.value=t-3.03
 })
}
