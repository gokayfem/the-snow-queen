precision highp float;
uniform sampler2D pigment;
uniform float clay,finish,clockT,motion,role,inBook;
varying vec2 frontUV,sideUV,backUV,blends;
varying vec3 nView,axis,p,tint;
varying float sleeve;
uniform float facing,number,widthRatio;
varying vec3 bindNormal;
uniform vec4 profileWindow,reverseWindow,facial,expression;
uniform float acting;

float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float bare(vec3 c){return smoothstep(.855,.939,c.r)*smoothstep(.777,.908,c.g)*smoothstep(.695,.858,c.b);}
#include_lily
void main(){
 vec3 eye=normalize(axis);
 vec3 n=dot(nView,nView)>1.e-14?normalize(nView):vec3(0.,0.,1.);if(n.z<0.)n=-n;
 vec3 a=texture2D(pigment,frontUV).rgb,c=texture2D(pigment,backUV).rgb;
 float frontal=pow(max(0.,eye.z),4.);
 float arc=blends.x,m=blends.y;
 vec3 b=mix(c,a,smoothstep(-.16,.13,arc));
 vec3 ground=tint*(.955+.077*hash(floor(sideUV*.87))+.012*sin(sideUV.y*.46+sideUV.x*.208));
 vec3 col=b;
 float coverage=1.-bare(b);
 float grazing=1.-smoothstep(.016,.31,abs(arc));
 bool face=role==1.&&m>2.5&&m<3.5;
 if(m>.5&&m<1.5||m>7.5){col=a;coverage=1.-bare(a);}
 if(m>1.5&&m<2.5)coverage=0.;
 if(m>2.5&&m<3.5){
   col=a;coverage=smoothstep(-.053,.23,arc)*(1.-bare(a));
   ground*=.895+.11*smoothstep(-.05,.27,arc);
 }
 if(m>3.5&&m<4.5){
   col=a;
   float d=distance(a,tint);
   coverage=(1.-smoothstep(.265,.587,d))*(1.-bare(a))*smoothstep(-.56,.5,arc);
 }
 if(m>4.5&&m<5.5){
   col=a;coverage=smoothstep(.125,.439,a.r-a.b)*smoothstep(.37,.77,a.r);
 }
 if(m>5.5&&m<6.5){
   col=a;
   coverage=(1.-bare(a))*(1.-smoothstep(.373,.822,distance(tint,a)))*smoothstep(-.711,.264,arc);
 }
 if(m>6.5&&m<7.5){
   col=a;coverage=(1.-bare(a))*(1.-smoothstep(.342,.655,distance(a,tint)));
 }
 if(m>8.5&&m<9.5){col=a;coverage=1.;}
 if(m>9.5){col=c;coverage=1.-bare(c);}
 // Pigment for vertical returns of masonry, cut metal and painted timber.
 vec3 bn=bindNormal*inversesqrt(max(1.e-12,dot(bindNormal,bindNormal)));
 float facingZ=abs(bn.z);
 float ret=abs(bn.x);
 float mismatch=distance(col,ground);
 coverage*=1.-.975*grazing*smoothstep(.177,.662,mismatch);
 // Lacquer on fastenings and cloth. Protect dark embroidery and tiny pearls.
 if(role==1.&&m<1.5){
  float end=1.-smoothstep(.19,.51,abs(arc));
  coverage*=1.-end*smoothstep(.23,.48,mismatch);
 }
 if(role==1.&&m>5.5&&m<6.5&&sleeve<.5&&arc>0.)coverage=max(coverage,smoothstep(.17,.57,arc)*(1.-bare(a)));
 if(role==1.&&m>3.5&&m<4.5)coverage*=smoothstep(.036,.278,arc);
 if(role==1.&&m>2.5&&m<3.5)coverage=smoothstep(.146,.381,arc)*(1.-bare(a)*(1.-smoothstep(.285,.59,arc)));
 // Preserve paper-white sclerae, the seam of a gold hair ribbon and embroidery.
 if(role==1.&&m>3.5&&m<4.5&&number==4.&&sideUV.y<86.)coverage=max(coverage,smoothstep(.24,.61,arc)*smoothstep(.22,.5,a.r-a.b));
 if(m>10.5&&m<11.5){col=c;coverage=1.-bare(c);}
 if(m>11.5&&m<12.5){col=a;coverage=1.-bare(a);}
 if(m>12.5&&m<13.5){col=a;coverage=smoothstep(.166,.61,arc)*(1.-bare(a));}
 if(role==2.||role==3.)coverage*=1.-(1.-smoothstep(.13,.48,facingZ))*smoothstep(.16,.46,mismatch);
 if(role==1.&&m<.5){
   float k=smoothstep(.014,.39,abs(arc));
   coverage*=.13+.87*k;
 }
 if(role==1.&&m>6.5&&m<7.5&&arc<.32)coverage*=smoothstep(-.05,.32,arc);
 if(m>13.5&&m<14.5){col=a;coverage=(1.-bare(a))*(1.-smoothstep(.16,.34,distance(a,tint)));}
 if(role==1.&&m>10.5&&m<11.5)coverage*=1.-smoothstep(.19,.51,distance(c,tint));
 if(role==1.&&number==1.&&m>5.5&&m<6.5&&sideUV.y<154.&&sideUV.y>102.&&tint.r>.5&&tint.g<.52){
  float u=atan(p.z,p.x)*38.,v=sideUV.y+sin(u*.042)*3.6;
  float stripe=abs(fract(.0625*u+.0095*v)-.5);
  float across=abs(fract(v*.076+u*.002)-.5);
  ground*=1.193-.27*(1.-smoothstep(.056,.125,stripe))-.34*(1.-smoothstep(.044,.138,across))-.16*(1.-smoothstep(.013,.047,abs(across-.186)));
  coverage*=smoothstep(.43,.82,arc)*(1.-smoothstep(.29,.6,distance(tint,a)));
 }
 if(role==1.&&number==1.&&m<.5&&arc<0.&&sideUV.y>138.&&sideUV.y<266.&&sideUV.x>8.)coverage*=1.-smoothstep(.02,.23,col.r-col.b);
 if(role==1.&&number==1.&&m>5.5&&m<6.5&&sideUV.y<61.)coverage*=1.-smoothstep(.034,.17,col.r-col.b);
 if(role==1.&&m>5.5&&m<6.5&&arc<0.&&sleeve>.5){
  coverage=1.-smoothstep(.128,.45,distance(c,tint));col=c;
 }
 if(role==1.&&m>5.5&&m<6.5&&sleeve>.5&&abs(arc)<.57)coverage*=smoothstep(.049,.52,abs(arc));
 if(role==1.&&m>2.5&&m<3.5&&arc<.59){
   coverage*=smoothstep(.153,.523,arc);
   ground=mix(ground,tint*vec3(1.05,.923,.933),.73);
 }
 if(role==1.&&m>3.5&&m<4.5&&number!=4.&&arc<.13){
   col=c;coverage=.87*(1.-bare(c))*(1.-smoothstep(.175,.38,distance(c,tint)))*(1.-smoothstep(-.54,.13,arc));
 }
 if(m>14.5&&m<15.5){
   col=mix(c,a,smoothstep(-.2,.12,arc));
   coverage=(1.-smoothstep(.159,.38,distance(col,tint)))*(1.-smoothstep(.021,.114,col.r-col.b));
   coverage*=smoothstep(.07,.53,abs(arc));
 }
 if(face){
   col=a;coverage=clamp(arc,0.,1.);
   ground=tint*(.987+.026*hash(floor(sideUV*1.32)));
   if(number==6.||number==9.||number==5.||number==4.){
     float base=number==6.?66.:number==9.?28.:number==4.?74.:47.;
     float cutoff=base+max(0.,.073-p.z)*202.;
     vec3 tone=number==6.?vec3(.087,.096,.161):number==9.?vec3(.88,.818,.747):number==4.?vec3(.113,.086,.117):vec3(.647,.611,.585);
     ground=mix(tone,ground,smoothstep(cutoff-1.,cutoff+2.,sideUV.y));
   }
   if(number==7.&&abs(sideUV.x-3.9)>12.&&sideUV.y>48.){
    float d=abs(sideUV.x-3.9);
    coverage*=1.-smoothstep(12.42,16.85,d)*smoothstep(57.,63.,sideUV.y);
   }
 }
 if(role==1.&&m>3.5&&m<4.5&&number==7.)coverage*=1.-smoothstep(49.,62.,sideUV.y);
 if(role==1.&&m>3.5&&m<4.5&&number==6.)coverage*=1.-smoothstep(.055,.156,col.r-col.b);
 if(role==1.&&m>3.5&&m<4.5&&number==9.)coverage*=1.-smoothstep(.121,.249,col.r-col.g);
 if(face&&acting>.5&&arc>.18&&number!=15.){
    vec2 uv=(sideUV-facial.xy)/facial.zw;
    float x=abs(uv.x);
    float aa=clamp(fwidth(uv.y),.023,.126);
    float e=(x-.438)/.304;
    float y=uv.y+.072*e;
    float zone=(1.-smoothstep(.94,1.14,abs(e)))*(1.-smoothstep(.168,.249,abs(y)));
    float lid=mix(-.261,.201,expression.x)-.048*(1.-e*e);
    float cut=zone*(1.-smoothstep(lid-aa,lid+aa,y))*smoothstep(.01,.31,expression.x);
    col=mix(col,tint*vec3(.993,.902,.869),cut);
    float line=1.-smoothstep(.027,.032+aa,abs(y-lid));
    col=mix(col,tint*.19,line*zone*smoothstep(.05,.41,expression.x));
    float mad=expression.w;
    float brow=(1.-smoothstep(.073,.19,abs(uv.y+.291)))*(1.-smoothstep(.26,.44,abs(x-.407)));
    if(abs(brow*mad)>.003)col=texture2D(pigment,frontUV+vec2(0.,dFdy(frontUV.y)/max(.001,abs(dFdy(uv.y)))*mad*brow*(.115-.20*x))).rgb;
    float K=number==1.?.644:.607,mood=clamp(abs(expression.y)+2.*expression.z,0.,1.);
    float a=x/(.211+.061*expression.y);
    float v=uv.y-K+.079*a*a*expression.y;
    float h=(.03+.124*expression.z)*max(0.,1.-a*a);
    float mask=(1.-smoothstep(.092,.177,abs(uv.y-K)))*(1.-smoothstep(.266,.331,x));
    vec3 lip=mix(tint*.25,tint*vec3(.83,.361,.392),smoothstep(.02,.101,v));
    col=mix(col,mix(tint*vec3(1.05,1.,1.),lip,(1.-smoothstep(h-.011,h+aa,abs(v)))*(1.-smoothstep(.96,1.05,a))),mood*mask);
 }
 col=mix(ground,col,coverage);
 bool building=number==21.||number==22.||number==23.||number==41.;
 bool carriage=number==18.||number==19.||number==36.;
 bool hard=building||carriage||number==26.||number==28.||number==31.||number==32.||number==42.;
 vec2 uvp=vec2(.5-p.z/max(.01,widthRatio),1.-p.y);
 if(building)uvp.x=.5-p.z/(number==23.?.331:.421);
 vec3 profile=texture2D(pigment,profileWindow.xy+clamp(uvp,.01,.99)*profileWindow.zw).rgb;
 if(role==2.||role==3.){
  // The birds and quadrupeds have a sagittal rather than a frontal primary drawing.
  float fsign=facing*bn.x;
  float x=-p.z*facing;
  vec2  front=vec2(.5+x/widthRatio,1.-p.y);
  float faceY=front.y;
  if(number==12.)front.x=.5+x/(faceY<.35?.25:.346);
  if(number==11.)front.x=.5+x/(faceY<.36?.235:.31);
  if(number==13.)front.x=.5+x/(faceY<.22?.344:.454);
  vec3 chest=texture2D(pigment,profileWindow.xy+clamp(front,.001,.999)*profileWindow.zw).rgb;
  vec3 mantle=texture2D(pigment,reverseWindow.xy+clamp(vec2(1.-front.x,front.y),.001,.999)*reverseWindow.zw).rgb;
  float frontEdge=smoothstep(.34,.87,abs(fsign))*(1.-smoothstep(.35,.84,facingZ));
  if(role==3.&&m>7.5&&faceY<.222&&p.x*facing<.05){
    float rear=1.-smoothstep(-.046,.048,p.x*facing);
    col=mix(col,mantle,(1.-bare(mantle))*rear*.935);
  }
  if(number==11.&&p.x<.198&&p.y>.615&&p.y<.768&&m>7.5)col=mix(col,vec3(.49,.25,.118),smoothstep(.138,.183,p.x)*(1.-smoothstep(.01,.037,abs(p.z))));
  if(number==13.&&p.z<0.&&faceY<.328&&col.r>col.b&&m>7.5)
    col=mix(col,ground,smoothstep(.012,.1,col.r-col.b)*smoothstep(.016,.03,distance(vec2(-.12,.124),vec2(p.x,faceY))));
  if(role==3.&&m>7.5&&faceY<.77){
    float head=1.-smoothstep(.16,.29,faceY);
    if(abs(p.z)<.085)frontEdge=max(frontEdge,(1.-smoothstep(.01,.095,abs(p.z)))*head);
    if(faceY<.15)frontEdge*=1.-smoothstep(.032,.057,abs(p.z));
    float ahead=smoothstep(-.09,.051,p.x*facing);
    vec3 ink=mix(mantle,chest,ahead);
    if(faceY<.17&&ahead>.5&&abs(p.z)<.048&&chest.r<.2)ink=mix(ink,ground,.73);
    float crown=1.-smoothstep(.198,.263,faceY);
    if(number==14.)ink=mix(ink,mantle,crown*(1.-smoothstep(.04,.15,faceY)));
    if(ahead<.25)col=mix(col,mantle,crown*(1.-smoothstep(.032,.078,abs(p.z)))*(1.-bare(mantle)));
    if(ahead>.65&&abs(p.z)<.054&&faceY<.21){
     vec3 wash=number==14.?mix(vec3(.26,.344,.408),vec3(.67,.415,.434),smoothstep(.091,.192,faceY)):vec3(.051,.081,.115);
     col=mix(col,wash,(1.-smoothstep(.021,.055,abs(p.z)))*(1.-smoothstep(.168,.21,faceY)));
    }
    frontEdge*=smoothstep(.197,.339,faceY);
    col=mix(col,ink,frontEdge*(1.-bare(ink)));
  }
  if(role==2.&&m>7.5&&m<8.5&&faceY<.73){
    float ahead=smoothstep(-.02,.08,p.x*facing);
    vec3 ink=mix(mantle,chest,ahead);
    if(number==11.){
     frontEdge*=smoothstep(.406,.461,faceY);
     if(faceY<.41&&p.x>.282)col=mix(col,vec3(.19,.128,.121),.78*(1.-smoothstep(.018,.035,abs(p.z))));
     if(faceY<.343&&p.x<.18)col=mix(col,vec3(.411,.239,.174),.917*(1.-smoothstep(.027,.045,abs(p.z))));
    }
    if(number==12.){
      frontEdge*=smoothstep(.317,.401,faceY);
      float crest=smoothstep(.059,.115,faceY)*(1.-smoothstep(.278,.316,faceY));
      float blaze=1.-smoothstep(.005,.019,abs(p.z+.002));
      if(p.x<-.129&&abs(p.z)<.051)col=mix(col,mix(vec3(.114,.139,.184),vec3(.866,.751,.632),blaze),crest*(1.-smoothstep(.021,.046,abs(p.z))));
    }
    col=mix(col,ink,frontEdge*(1.-bare(ink)));
  }
 }
 // Remove the old rim and eye from the head, keeping a single raised
 // monocle and a single sculpted pupil in front of the coverts.
 if(number==13.&&m>7.5&&sideUV.y<176.){
   float r=distance(sideUV,vec2(-60.,62.));
   float w=max(smoothstep(-.044,.022,col.r-col.b),1.-smoothstep(11.,19.,r));
   w=max(w,smoothstep(.31,.615,col.g));
   w=max(w,smoothstep(.066,.095,p.x));
   if(sideUV.y<45.&&sideUV.x>3.)w=max(w,smoothstep(.139,.371,col.r));
   vec3 plume=ground*(.79+.111*cos(p.y*264.+p.x*52.));
   col=mix(col,plume,w);
 }
 if(hard){
  float w=smoothstep(.623,.879,ret)*(1.-smoothstep(.31,.735,facingZ));
  if(carriage)w*=1.-smoothstep(.814,.911,uvp.y);
  col=mix(col,mix(ground,profile,1.-bare(profile)),w);
  if(building)col=mix(col,ground,(1.-smoothstep(.18,.39,facingZ))*(1.-smoothstep(.465,.771,ret)));
 }
 if(number==29.&&ret>.5&&sideUV.y>75.&&sideUV.y<421.&&m<10.){
  col=mix(col,mix(ground,vec3(.56,.127,.089),.69),smoothstep(.45,.98,ret)*smoothstep(.092,.363,col.b));
 }
 if(number==37.&&m<.5)col=mix(col,vec3(.788,.87,.891),.199+.72*bare(a));
 if(number==24.||number==25.)col=mix(ground,a,1.-bare(a));
 if(number==27.)col=mix(col,a,.89*(1.-bare(a)));
 if(number==38.)col=lilySurface(a,c,eye,bn,m,arc);
 vec3 sun=normalize(vec3(-.58,.56,.76));
 float light=dot(n,sun),rim=1.-clamp(n.z,0.,1.),l=dot(col,vec3(.23,.66,.11));
 float k=(1.-frontal)*.87+.13;
 col*=mix(1.,.935+.113*light,k);
 col+=vec3(.091,.045,.024)*smoothstep(.64,.962,rim)*max(0.,light)*k;
 float detail=hash(floor(frontUV*2218.));
 if(finish==1.){
  float flame=sin(8.3*clockT)+.6*sin(11.6*clockT+1.)+.5*sin(15.8*clockT);
  float core=exp(-dot((p.xy-vec2(-.05,.38))*4.,(p.xy-vec2(-.05,.38))*4.));
  col+=vec3(.14,.071,.017)*motion*core*(.66+.15*flame);
 }else if(finish==2.||finish==3.){
  float a=dot(normalize(eye+vec3(.326,.352,.883)),vec3(.891,.401,-.201));
  float lamp=smoothstep(.16,.95,col.r)*smoothstep(.04,.18,col.r-col.b);
  if(finish==2.)lamp=max(lamp,.92*smoothstep(.047,.27,col.b-col.r));
  float ray=exp(-pow(abs((p.x+.49*p.y-a)*8.),2.));
  col+=lamp*vec3(.119,.106,.077)*ray*(.3+.7*k);
 }
 col+=(detail-.5)*.013;
 float val=.549+.316*max(-.56,light)+.051*n.y+.073*pow(rim,3.);
 vec3 plaster=vec3(1.,.949,.826)*val+vec3(.047,.077,.102)*(1.-max(light,.0));
 vec3 result=mix(col,plaster,clay);
 if(inBook>.5)result=pow(max(result,vec3(.001)),vec3(2.26))*(.75+.76*pow(l,3.))*(.907+.166*light);
 if(any(isnan(result))||any(isinf(result)))result=inBook>.5?a*a:a;
 gl_FragColor=vec4(clamp(result,0.,3.),1.);
}
