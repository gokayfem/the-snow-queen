varying vec2 uv0;
uniform sampler2D frame,dep;
uniform vec2 size;uniform float time,focus,detail;
float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float z(vec2 p){return 120./(120.-119.*texture2D(dep,p).x);}
void main(){
 vec2 u=uv0;
 float d=z(u);
 float grain=hash(gl_FragCoord.xy);
 vec2 v=(u-.5)*vec2(size.x/size.y,1.);
 float blur=clamp((abs(d-focus)-.485)*detail*1.83,0.,4.15);
 if(detail>.42 && d<focus-.49)blur*=.48;
 vec3 c=textureLod(frame,u,blur*.81).rgb;
 if(blur>.65){
   vec3 b=c;
   for(int j=0;j<6;j++){
     vec2 dir=vec2(cos(1.0472*float(j)),sin(1.0472*float(j)));
     b+=textureLod(frame,u+dir*exp2(blur-.89)/size,blur*.742).rgb;
   }
   c=mix(c,b/7.,smoothstep(.65,2.72,blur));
 }
 // depth-scaled neighbourhood occlusion, reject unrelated surfaces
 vec3 p=vec3(v*.407*d,-d);
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float block=0.;vec2 a=vec2(cos(grain*6.28),sin(grain*6.28));
 for(int i=0;i<20;i++){
  float rad=.019+.294*pow(float(i)/20.,1.77);
  vec2 delta=rad*(2.454/d)*a;
  float zz=z(u+delta*vec2(size.y/size.x,1.));
  vec3 dif=vec3((v+delta)*.407*zz,-zz)-p;
  float dis=length(dif);
  block+=max(.0,dot(n,dif)/max(.001,dis)-.1)*(1.-smoothstep(.056,.435,dis));
  a=mat2(-.737,.675,-.675,-.737)*a;
 }
 c*=exp(-block*vec3(.194,.185,.143));
 vec3 glow=textureLod(frame,u,4.).rgb*.52+textureLod(frame,u,6.).rgb*.48;
 vec3 soft=textureLod(frame,u,3.).rgb;
 c+=max(glow-.67,vec3(0))*.212+glow*.022+max(soft-1.08,vec3(0))*.14;
 c*=1.06-.84*smoothstep(.23,1.12,length(v));
 if(any(isnan(c))||any(isinf(c)))c=textureLod(frame,u,0.).rgb;
 vec3 f=tonemapAgX(c*1.21);
 f=mix(vec3(dot(f,vec3(.24,.66,.1))),f,1.19);
 f=pow(max(vec3(.0),f-.006),vec3(.463));
 f+=vec3(.004,.013,.024)*(1.-f);
 gl_FragColor=vec4(f+(grain-.5)*.012,1.);
}
