varying vec3 P,N,L,albedo; varying vec2 U;
uniform sampler2D leatherD,leatherN,fabricD,fabricN,snowD,snowN,woodD,woodN;
uniform sampler2D art,verso,shadowMapA;
uniform mat4 sun;
uniform int kind; uniform float clockT,ink,depthOnly;
uniform vec3 mood;uniform float memory;
vec3 emboss(vec3 normal,vec2 q,vec3 slope,float strength){
 vec3 s=dFdx(P),t=dFdy(P);
 vec2 x=dFdx(q),y=dFdy(q);
 vec3 a=cross(t,normal),b=cross(normal,s);
 vec3 u=a*x.x+b*y.x,v=a*x.y+b*y.y;
 float inv=inversesqrt(max(1e-18,max(dot(u,u),dot(v,v))));
 return normalize(normal+strength*inv*(u*slope.x+v*slope.y));
}
float hash(vec2 p){
 vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float shade(vec3 n){
 vec3 p=(sun*vec4(P+n*.008,1.)).xyz*.5+.5;
 if(max(abs(p.x-.5),abs(p.y-.5))>.497) return 1.;
 float s=0.; float a=hash(floor(gl_FragCoord.xy))*6.283;
 mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
 vec2 d=vec2(.00032,0);
 for(int i=0;i<10;i++){
    s+=step(p.z-.00036,texture2D(shadowMapA,p.xy+r*d*sqrt(float(i)+1.)).r);
    d=mat2(-.737,.675,-.675,-.737)*d;
 }
 return s*.1;
}
void main(){
 if(depthOnly>0.){gl_FragColor=vec4(1.);return;}
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(cameraPosition-P),l=normalize(vec3(-.65,1.,.27));
 vec3 h=normalize(l+v);
 vec3 c=albedo;
 vec2 q=U;
 float metal=0.,gloss=.04,shine=28.,emit=0.;
 vec2 basis=L.xz+L.y*vec2(.241,.831);
 float g=hash(gl_FragCoord.xy);
 float grain=noise(basis*245.);
 if(kind==14){
   vec2 b=U*2.-1.;
   float daylight=step(.17,c.r);
   float aurora=step(c.r,.021);
   vec3 sky=mix(c*2.1+vec3(.19,.31,.31),c,smoothstep(-.5,.74,b.y));
   float u=b.x*.95+.4*b.y;
   float cloud=noise(b*vec2(3.,6.)+clockT*.031)*.58+noise(b*vec2(6.,18.)+clockT*.06)*.27+noise(b*vec2(19.,35.))*.15;
   sky+=smoothstep(.29,.93,cloud)*vec3(.55,.27,.16)*(.16+.59*daylight);
   sky*=mix(vec3(.58,.62,.94),vec3(1.),daylight);
   for(int layer=0;layer<2;layer++){
     float k=float(layer);
     float s=u+.16*sin(2.9*b.x+clockT*.24+2.*k);
     float f=b.y-(.41+.24*k+.14*sin(s*5.+clockT*.4)-.24*cos(s*2.7-.24*clockT));
     float rays=.26+.68*noise(vec2(63.*s-clockT*1.34,k))+.28*noise(vec2(s*120.,clockT*.58));
     vec3 curtain=mix(vec3(.048,1.23,.73),vec3(.41,.17,1.47),smoothstep(.0,.36,f+.14*k));
     sky+=aurora*curtain*exp(-abs(f)*5.36)*smoothstep(-.047,.046,f)*rays*(1.-k*.52);
   }
   sky=mix(sky,sky*.73+mix(vec3(1.34,.48,.108),vec3(.145,.037,.153),smoothstep(-.1,.81,b.y)),memory*.79);
   vec2 j=b*27.;
   sky+=(1.-daylight)*step(.892,hash(floor(j)))*(1.-smoothstep(.0,.088,length(fract(j)-.5)))*(1.5+sin(clockT*2.+j.y));
   float dist=length(b-mix(vec2(.431,.495),vec2(.0,.568),ink));
   sky+=vec3(1.,.75,.37)*(.157*exp(-dist*4.2)+.42*exp(-dist*10.)+1.5*(1.-smoothstep(.123,.126,dist)));
   vec2 m=b-mix(vec2(.431,.495),vec2(.0,.568),ink);
   float rays=pow(abs(cos(atan(m.y,m.x)*24.-clockT*.24)),9.);
   float ring=(1.-smoothstep(.0,.004,abs(dist-.157)))+.39*rays*exp(-pow(abs(dist-.172)*49.,2.));
   sky+=ring*vec3(1.,.67,.22)*.5;
   for(int i=0;i<3;i++){
    float k=float(i);
    float x=b.x*4.+k*122.;
    float y=.34*noise(vec2(x,4.))+.124*noise(vec2(3.*x,4.))+.06*noise(vec2(8.*x,2.))-.23-.13*k;
    sky=mix(sky,mix(vec3(.116,.18,.221),vec3(.008,.026,.077),k*.5)+c*.125,1.-smoothstep(y-.007,y,b.y));
   }
   gl_FragColor=vec4(sky+.012*g,1.);return;
 }
 if(kind==15){
   float f=sin(L.x*5.+L.y*3.+clockT+noise(L.xy*5.+clockT*.29)*4.);
   c*=.38+.62*pow(f*.5+.5,3.);
   c+=vec3(.2,.48,.65)*(.3+.26*sin(n.x*8.+n.y*5.+L.y*5.+v.x*3.+clockT));
   gloss=.41;shine=84.;metal=.68;
 }
 if(kind==23){
   vec2 p=(U-.5)*vec2(12.,16.);
   vec3 sky=mix(vec3(.003,.012,.027),vec3(.041,.129,.17),exp(-2.75*dot(p,p)));
   gl_FragColor=vec4(sky+.002*g,1.);return;
 }
 if(kind==1){metal=1.;gloss=.62;shine=47.;}
 if(kind==2){ // old French polish, pores stretched along the board
    vec2 s=P.xz+vec2(P.z*.28,-P.x*.28);
    float f=s.y*3.+noise(s*.65)*.42+.24*noise(s*.19)+.055*noise(s*2.);
    float rings=.45*noise(vec2(s.x*1.1,f*13.))+.55*noise(vec2(s.x*.26,f*4.));
    c*=.36+rings*1.1+noise(s*vec2(6.,148.))*.32;
    vec2 uvw=s.yx*vec2(.103,.079)+.46;
    vec3 veneer=texture2D(woodD,uvw).rgb;
    n=emboss(n,uvw,texture2D(woodN,uvw).rgb*2.-1.,.74);
    c=mix(c,pow(veneer,vec3(2.25))*vec3(.64,.381,.222),.82);
    gloss=.011; shine=21.;;
    n=normalize(n+vec3(0,0,(rings-.4)*.067));
 }
 if(kind==3){ // foil stamped cloth, millimetre scale die and leather grain
    float mark=texture2D(art,q).r;
    vec2 o=vec2(.00063,0);
    vec2 e=vec2(texture2D(art,q+o).r-texture2D(art,q-o).r,texture2D(art,q+o.yx).r-texture2D(art,q-o.yx).r);
    float pebble=noise(q*510.)*.52+noise(q*155.)*.28+noise(q*805.)*.2;
    c=mix(c*(.55+.87*pebble+.15*noise(q*15.)),vec3(.98,.54,.13),mark);
    c*=1.-.35*exp(-abs(q.x-.043)*147.);
    n=normalize(n+vec3(-e.x,.0,e.y)*.65+(pebble-.5)*.24);
    vec2 hide=q*vec2(1.41,1.96);
    c*=mix(vec3(.47)+texture2D(leatherD,hide).rrr*1.27,vec3(1.),mark);
    n=emboss(n,hide,texture2D(leatherN,hide).rgb*2.-1.,.61*(1.-mark));
    metal=mark;gloss=.046+mark*.77; shine=33.;
    float gate=.58+.62*sin(.74*clockT-.99);
    emit=mark*(.21+2.3*exp(-pow(abs(q.x+.28*q.y-gate)*13.,2.)));
 }
 if(kind==4||kind==5||kind==6){
    if(!gl_FrontFacing)q.x=1.-q.x;
    vec3 printC=gl_FrontFacing?texture2D(art,q).rgb:texture2D(verso,q).rgb;
    c*=pow(printC,vec3(2.7));
    float side=kind==6?.5:U.x;
    c*=(.53+.47*smoothstep(0.,.094,side))*(.925+.083*noise(q*840.)+.053*noise(q*22.));
    gloss=.0002; emit=ink;
 }
 if(kind==7){
    float f=pow(1.-max(.0,dot(n,v)),3.);
    c=mix(c*(.74+noise(P.xz*6.+clockT*.08)*.5),vec3(.45,.85,1.),.08+f*.54);
    gloss=.77;shine=82.;emit=.08;
 }
 if(kind==8){
    float b=L.y*290.; c*=.61+.24*cos(b)+.18*hash(vec2(floor(b*.42)))+.27*grain;
    metal=.57;gloss=.24;
 }
 if(kind==9){gl_FragColor=vec4(c*7.,1.);return;}
 if(kind==16){
   // Blush follows the face in model space. No flat discs over the cheeks.
   vec2 xy=L.xy;
   float cheek=exp(-pow(abs(abs(xy.x)-.55)*4.1,2.)-pow(abs(xy.y+.239)*6.5,2.))*smoothstep(.32,.62,L.z);
   float nose=exp(-xy.x*xy.x*71.-(xy.y+.195)*(xy.y+.195)*92.)*step(.0,L.z);
   float sockets=exp(-pow(abs(abs(xy.x)-.375)*4.,2.)-pow(abs(xy.y-.07)*6.,2.))*step(.0,L.z);
   c=mix(c,c*vec3(1.17,.315,.38),.86*cheek+.66*nose);
   c*=1.-sockets*.65;
   float freckles=hash(floor(xy*33.));
   c*=1.-.36*cheek*step(.81,freckles)*(1.-smoothstep(.064,.236,length(fract(xy*33.)-.5)));
   n=normalize(mix(n,normalize(cross(dFdx(P),dFdy(P))),.442));
   gloss=.028;shine=31.;
 }
 if(kind==17){
   float strand=noise(vec2(257.*q.x,9.*q.y))*.71+.29*noise(vec2(641.*q.x,19.*q.y));
   c*=.67+.81*strand;
   n=normalize(n+vec3(strand-.5,0.,0.)*.27);
   gloss=.105;shine=46.;
 }
 if(kind==18){
   float ring=length(L.xy);
   float edge=smoothstep(.648,.977,ring);
   float s=noise(vec2(atan(L.x,L.y)*28.,ring*2.));
   c*=mix(1.8,.95,L.y*.5+.5)*(.463+s*.944)*(1.-edge*.89);
   c+=vec3(.11,.068,.013)*max(0.,-L.y)*(.61+s);
   gloss=.035;shine=92.;
 }
 if(kind==20){
    vec2 p=vec2(L.z*7.,-L.y*8.);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 f=fract(p);
    float line=f.y-.198*pow(f.x-.5,2.);
    c*=.821+.302*hash(floor(p));
    c*=.509+.491*smoothstep(.01,.19,line);
    c*=.71+.29*smoothstep(.0,.055,min(f.x,1.-f.x));
    n=normalize(n+vec3(0.,.082*f.y,.216*(f.x-.5)));
 }
 if(kind==21){gloss=.016;c*=.62+.48*U.y;}
 if(kind==22){
    vec3 r=reflect(-v,n);
    float grad=U.y;
    vec2 q=vec2(r.y*.384+r.x+P.x*.147,grad*1.47+r.z*.62);
    float veil=noise(q*2.+clockT*.103);
    float inclusion=noise(q*vec2(18.,4.)+veil*.82);
    float fres=pow(1.-abs(dot(v,n)),2.55);
    vec3 sky=mix(vec3(.026,.102,.279),vec3(.156,.719,.96),veil*inclusion+.42*grad);
    sky+=vec3(.225,.447,.541)*smoothstep(.38,.88,cos(11.*r.x+6.*r.y+3.*r.z))*smoothstep(.19,1.,grad);
    sky+=vec3(.396,.627,.904)*pow(max(0.,sin(grad*12.+r.z*3.1+veil*3.+clockT*.418)),9.)*.314;
    float rim=pow(min(1.,abs(U.x-.5)*2.),22.);
    sky=mix(sky,sky*.46+vec3(.978,.484,.193)*(.92+.43*r.y),memory*.55);
    c=mix(sky,vec3(.767,1.28,1.48),.597*rim+.39*fres);
    emit=.334;gloss=.622;shine=94.;metal=.37;
 }
 if(kind==10){c*=.8+.27*noise(basis*45.)+.16*grain;gloss=.022;}
 if(kind==11){gloss=.43;shine=68.;}
 if(kind==10&&c.g>.45){
   vec2 uvSnow=(basis+P.xz*.38)*.437;
   c*=.514+.559*texture2D(snowD,uvSnow).rgb;
   n=emboss(n,uvSnow,texture2D(snowN,uvSnow).rgb*2.-1.,.372);
 }
 if(kind==12||kind==19){
  vec2 thread=(P.xy+P.z*vec2(.68,.45))*198.;
  vec2 spun=q*vec2(164.,127.);
  float wool=noise(vec2(spun.x*.68,spun.y*.42))*.54+.46*noise(spun*vec2(2.,1.));
  vec2 fw=fwidth(spun);
  float visibility=1.-smoothstep(.41,2.1,max(fw.x,fw.y));
  float weave=sin(spun.x*3.14159+sin(spun.y*3.14159))*cos(spun.y*3.14159);
  float fuzz=mix(.52,wool+.117*weave,visibility);
  c*=.643+.64*fuzz+.05*g;
  n=normalize(n+vec3(fuzz-.5,.51-fuzz,0.)*.43);
  if(kind==19){
    vec2 uvf=q*vec2(2.4,1.32);
    vec3 silks=texture2D(fabricD,uvf).rgb;
    n=emboss(n,uvf,texture2D(fabricN,uvf).rgb*2.-1.,.86);
    c*=.533+silks.g*1.164;
    c+=vec3(.167,.068,.019)*smoothstep(.69,.906,silks.r);
  }
  gloss=.013;shine=36.;
 }
 if(kind==13){float s=1.-smoothstep(.025,.52,length(q-.5));gl_FragColor=vec4(c,s*s*.77);return;}
 float oc=shade(n);
 float nl=dot(n,l);
 float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float back=max(0.,dot(n,normalize(vec3(.42,.58,-.83))));
 vec3 bounce=mix(vec3(.39,.195,.127),vec3(.31,.46,.58),n.y*.5+.5);
 vec3 key=vec3(1.64,1.28,.84)*mood;
 vec3 lamp=vec3(-6.,1.82,-2.1)-P;
 vec3 nearC=vec3(1.,.388,.063)*(5.+.2*sin(7.*clockT))/(1.+dot(lamp,lamp));
 float isSet=smoothstep(.174,.33,P.y)*smoothstep(.05,.35,P.x)*(1.-smoothstep(5.16,5.56,P.x))*(1.-smoothstep(2.65,3.18,abs(P.z)));
 float night=1.-smoothstep(.935,1.07,mood.x);
 vec3 diffuse=bounce*.67+key*max(nl,0.)*(.06+.94*oc)+nearC*max(dot(normalize(lamp),n),0.)+vec3(.56,.45,.32)*back*back;
 if(isSet>.0){
   vec3 loc=P-vec3(2.69,.34,.37);
   // Broad skylight, book bounce, window bounce and an opposing backlight.
   vec3 pool=vec3(-1.72,1.86,2.13)-loc;
   vec3 rimDir=normalize(vec3(.67,.43,-1.));
   float rimN=max(0.,dot(n,rimDir));
   vec3 sky=mix(vec3(.125,.112,.155),vec3(.11,.227,.366),smoothstep(-1.,1.,n.y));
   vec3 moon=mix(vec3(2.63,1.09,.383),vec3(.28,1.01,2.25),night);
   float receive=mix(max(nl,0.),max(.0,(nl+.381)*.724),float(kind==16));
   float hotspot=.39+.79*exp(-.338*dot(loc.xz,loc.xz));
   float wrap=max(0.,(dot(normalize(pool),n)+.294)*.77);
   vec3 s=sky*.59+vec3(.045,.029,.039)+bounce*max(-n.y,0.)*.262;
   s+=mix(vec3(1.78,1.25,.716),vec3(.482,.703,1.063),night)*(.017+.983*oc)*receive*hotspot;
   s+=vec3(1.,.506,.239)*wrap*5.44/(1.+dot(pool,pool))*(.63+.57*night);
   s+=moon*pow(rimN,3.)*(.43+.6*rim);
   if(kind==16){
     s+=vec3(.441,.211,.121)*max(.073,.47+.53*dot(v,n));
     s+=vec3(.54,.169,.063)*rimN*(1.-oc);
   }
   diffuse=mix(diffuse,s,isSet);
 }
 if(kind==2)diffuse*=vec3(.14,.208,.29);
 if(kind==4||kind==5) c*=.77+.23*smoothstep(.1,1.7,abs(P.x));
 if(kind==4||kind==5)diffuse=mix(diffuse,vec3(1.16,1.1,1.),.39);
 float spec=pow(max(.0,dot(n,h)),shine);
 vec3 light=key*spec*oc*3.+nearC*pow(max(0.,dot(n,normalize(v+normalize(lamp)))),32.)*6.;
 vec3 ref=reflect(-v,n);
 float softbox=smoothstep(.68,1.,dot(ref,normalize(vec3(.6,.33,-.7))));
 light+=vec3(.63,.89,1.)*(softbox+.25*rim)*2.;
 light+=metal*(.37+1.13*pow(abs(ref.y),5.)+.23*cos(ref.x*7.+ref.z*4.));
 vec3 color=c*(diffuse*(1.-metal*.6)+emit)+gloss*light*mix(vec3(1.),c,metal);
 if(kind==2)color*=.5*exp(-max(0.,abs(P.z)-4.)*.86);
 if(isSet>.0){
    float r=pow(max(0.,dot(n,normalize(vec3(.623,.224,-1.)))),2.);
    vec3 edge=mix(vec3(1.,.542,.227),vec3(.46,.78,1.),night);
    color+=isSet*(r*rim*.69*edge+rim*rim*.041*edge);
    if(kind==12||kind==19||kind==17){
        color+=isSet*edge*(.05+.54*r)*pow(rim,.69)*(.6+.6*g);
    }
    color+=isSet*vec3(.025,.048,.09)*smoothstep(1.2,2.6,-P.z);
    if(kind==10&&c.g>.45){
       color+=vec3(.28,.67,.92)*max(.0,dot(h,n))*step(.992,hash(floor(basis*251.)))*(.5+.5*sin(clockT*2.+P.x*19.));
    }
 }
 
 if(kind!=2)color+=rim*(1.-metal)*(.018+.29*back)*vec3(1.,.84,.55);
 if(kind==2&&P.z<-4.){
   float haze=smoothstep(4.,11.,-P.z);
   vec2 env=normalize(P-cameraPosition).xy;
   vec3 dusk=vec3(.005,.013,.026);
   for(int i=0;i<3;i++){
     vec2 q=(env+vec2(1.86,1.52*float(i)))*vec2(12.+float(i)*4.);
     float b=hash(floor(q));
     float circle=length(fract(q)-.5);
     dusk+=mix(vec3(.018,.051,.093),vec3(.174,.064,.026),step(.85,b))*step(.79,b)*(1.-smoothstep(.12,.33,circle))*(.65+.23*sin(1.12*clockT+53.*b));
   }
   color=mix(color,dusk,haze);
 }
 vec3 linearColor=color*(.98+.04*g);
 if(any(isnan(linearColor))||any(isinf(linearColor)))linearColor=vec3(.115,.08,.052);
 gl_FragColor=vec4(clamp(linearColor,vec3(0.),vec3(5.)),1.);
}
