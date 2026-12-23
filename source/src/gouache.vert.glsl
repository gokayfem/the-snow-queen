attribute vec3 ground;varying vec3 tint,bindNormal;

attribute vec2 sideMap,versoMap,coverage;
uniform float motion,clockT,role,seated;
attribute float seam;varying float sleeve;
uniform vec4 joints, wrist;
uniform mat4 skin[12];
uniform vec4 knee,cue;
uniform float acting,elbowY;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
varying vec2 frontUV, sideUV, backUV, blends;
varying vec3 nView,axis,p;
void main(){
 frontUV=uv;sideUV=sideMap;backUV=versoMap;blends=coverage;
 p=position;tint=ground;bindNormal=normal;sleeve=seam;
 vec3 v=p,n=normal;
 if(role==1.){
  float a=abs(p.x);
  float chest=smoothstep(.197,.54,p.y);
  float neck=smoothstep(joints.x-.056,joints.x+.037,p.y);
  float elbow=1.-smoothstep(wrist.x-.066,wrist.x+.05,p.y);
  float r=mix(joints.y,joints.w,clamp((joints.z-p.y)/(joints.z-wrist.x),0.,1.));
  r=mix(r,wrist.y,clamp((wrist.x-p.y)/(wrist.x-wrist.z),0.,1.));
  float arm=smoothstep(r-.054,r+.008,a)*smoothstep(wrist.z-.09,wrist.z-.019,p.y)*(1.-smoothstep(joints.z-.016,joints.z+.044,p.y));
  if(seam!=0.)arm=max(0.,seam)*(1.-smoothstep(joints.z-.058,joints.z+.006,p.y));
  if(acting>.5){
    arm=seam>.5?1.:0.;
    elbow=1.-smoothstep(elbowY-.037,elbowY+.036,p.y);
    chest=mix(chest,1.,arm);
    // Sleeve roots bind into the clavicle while the cuff follows the palm.
    arm*=1.-smoothstep(joints.z-.04,joints.z+.015,p.y);
  }
  mat4 hum=skin[0]*(1.-neck)+skin[1]*neck;
  mat4 reach=p.x>0.?skin[2]*(1.-elbow)+skin[3]*elbow:skin[4]*(1.-elbow)+skin[5]*elbow;
  mat4 bend=hum*(1.-arm)+reach*arm;
  v=mix(p,(bend*vec4(p,1.)).xyz,chest);
  n=mix(n,mat3(bend)*n,chest);
  float hem=smoothstep(.11,.226,p.y)*(1.-smoothstep(.23,.55,p.y))*smoothstep(.062,.142,a);
  float drag=sin(clockT*2.356+v.x*26.-p.y*7.);
  v.z+=motion*hem*(.018+.035*cue.w)*drag;
  v.x+=hem*(.013*sin(knee.w*3.14159)*acting+.005*motion*drag);
  if(acting>.5&&seam< -1.5&&seam> -3.5){
   float k=1.-smoothstep(knee.x-.038,knee.x+.038,p.y);
   float h=1.-smoothstep(knee.y-.019,knee.y+.016,p.y);
   mat4 leg=seam> -2.5?skin[6]*(1.-k)+skin[7]*k:skin[9]*(1.-k)+skin[10]*k;
   leg=leg*(1.-h)+(seam> -2.5?skin[8]:skin[11])*h;
   v=(leg*vec4(p,1.)).xyz;n=mat3(leg)*n;
  }
  if(seam< -3.5){
   float s=sign(p.x);
   vec2 pivot=vec2(s*.06,-.04);
   mat2 wing=spin(-s*(cue.x*.73+.09*sin(5.*clockT-8.*abs(p.x))));
   v.xz=pivot+wing*(v.xz-pivot);n.xz=wing*n.xz;
   v.y+=cue.x*.127*smoothstep(.05,.231,abs(p.x));
  }
  if(seated>0.&&p.y<.465){
   // Arc-length mapping of the hip, thigh and shin onto the velvet.
   float d=.465-p.y;
   float hip=min(d,.105),knee=clamp(d-.205,0.,.084);
   float a=hip*15.,b=knee*10.8;
   vec2 yz=vec2(.465-sin(a)/15.,(1.-cos(a))/15.);
   yz+=min(.1,max(0.,d-.105))*vec2(.0039,1.);
   yz+=vec2(cos(b)-1.,sin(b))/10.8;
   yz+=max(0.,d-.289)*vec2(-sin(b),cos(b));
   float c=cos(a-b),s=sin(a-b);
   float gathered=1.-.72*smoothstep(.021,.124,d);
   v.x*=1.-.146*smoothstep(.014,.285,d);
   v.yz=yz+mat2(c,-s,s,c)*vec2(v.y-p.y,v.z*gathered);
   n.yz=mat2(c,-s,s,c)*n.yz;
  }
 }else if(role==2.||role==3.){
  float f=clockT*.785398163;
  float dir=joints.x;
  float turn=motion*(.11*sin(f*2.)+.033*sin(f*5.));
  float head=smoothstep(.52,.78,p.y);
  vec2 at=vec2(.207*dir,.61);
  if(role==3.){at=vec2(.049*dir,.67);head=smoothstep(.56,.748,p.y);turn*=1.39;}
  float r=(turn-cue.z)*dir*head;
  mat2 m=mat2(cos(r),sin(r),-sin(r),cos(r));
  v.xy=at+m*(v.xy-at);n.xy=m*n.xy;
  if(role==2.&&seam< -9.5){
   float j=-10.-seam;
   bool rear=dir>0.?j<1.5:j>1.5;
   float phase=cue.y+mod(j,2.)*1.35+(rear?3.37:0.);
   float plant=smoothstep(.2,.8,-cos(phase));
   float swing=sin(phase),air=max(0.,cos(phase));
   float force=cue.x;
   float low=1.-smoothstep(.0,.45,p.y);
   v.x+=dir*force*(low*.201*swing+(rear?-.064:.059)*sin(low*3.14159)*air);
   v.y+=force*low*(.098*air*air+.021*swing*swing-.013*plant);
  }
  if(role==3.&&seam< -3.5){
   float s=seam> -4.5?1.:-1.;
   vec2 pivot=vec2(.592,s*.128);
   mat2 beat=spin(-s*cue.x*(1.23+.82*sin(cue.y-.89*smoothstep(.12,.57,abs(p.z)))));
   v.yz=pivot+beat*(v.yz-pivot);n.yz=beat*n.yz;
   v.x+=dir*.147*cue.x*smoothstep(.12,.64,abs(v.z));
  }
  float tail=1.-smoothstep(-.295,-.184,p.x*dir);
  v.z+=motion*(tail*(1.-head)*.041*sin(f*3.+p.y*5.)+.033*head*sin(f*3.-.1));
  v.y+=motion*.006*sin(3.*f)*smoothstep(.038,.54,p.y);
 }else if(role==4.){
  float wind=clockT*1.571+modelMatrix[3].x*.84;
  v.x+=motion*p.y*p.y*(.022*sin(wind-p.y*2.)+.005*sin(wind*2.91+p.z*9.));
  v.z+=motion*.009*p.y*sin(p.x*7.+clockT*2.356);
 }
 if(seam< -5.5&&seam> -6.5){
  vec2 hinge=vec2(-.275,0.);
  mat2 door=spin(cue.x*1.49);
  v.xz=hinge+door*(v.xz-hinge);n.xz=door*n.xz;
 }
 nView=normalMatrix*n;
 axis=vec3(modelViewMatrix[0].z,modelViewMatrix[1].z,modelViewMatrix[2].z);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
}
