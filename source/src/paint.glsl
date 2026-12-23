precision highp float;
uniform sampler2D sheet;
uniform float clay,clockT,piece,blink,lean;
uniform vec3 base;
uniform vec4 expression;
uniform float inBook;
varying vec3 normalV,local,eyeAxis;
varying vec2 atlas;
// A three-view pigment atlas in drawing coordinates, fixed to the rest surface.
vec3 swatch(vec2 p){
 return texture2D(sheet,(p+vec2(1190.,303.))/vec2(3584.,2016.)).rgb;
}
float hash(vec2 p){vec3 h=fract(p.xyx*.1031);h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
float fillAA(float d,float px){return clamp(0.5-d/max(px,.001),0.,1.);}
float strokeAA(float d,float hw,float px){return fillAA(abs(d)-hw,px);}
float paper(vec3 c){return smoothstep(.881,.975,c.r)*smoothstep(.827,.93,c.g)*smoothstep(.733,.875,c.b);}
vec3 surface(vec2 q){
 vec3 a=swatch(q);
 if(piece==1.){
    // A narrow painted upper eyelid follows the shape of each eye and sweeps over its iris.
    float s=sign(q.x-288.);
    float brow=expression.w*(1.-smoothstep(4.,18.,abs(q.y-217.)))*(1.-smoothstep(28.,45.,abs(abs(q.x-289.)-52.)));
    if(abs(brow)>.001)a=swatch(q+vec2(0.,brow*clamp(11.6-.156*abs(q.x-289.),-5.,10.)));
    vec2 e=vec2((q.x-(s>0.?341.:237.))*s,q.y-(s>0.?251.5:255.));
    e.y+=.222*e.x;
    float g=1.-pow(clamp(abs(e.x)/29.,0.,1.),2.);
    float lo=2.+16.*g,hi=3.-22.*sqrt(g);
    float loc=mix(hi-5.,lo+2.,blink);
    float w=clamp(fwidth(q.y),.66,2.);
    float zone=fillAA(max(max(abs(e.x)-31.,e.y-lo-3.),hi-e.y-6.),w);
    vec3 skin=swatch(vec2(q.x,q.y-e.y+hi-6.));
    skin=mix(skin,vec3(.949,.623,.436),.52);
    float mask=fillAA(e.y-loc,w)*zone*smoothstep(.0,.12,blink);
    a=mix(a,skin,mask);
    a=mix(a,vec3(.15,.059,.061),strokeAA(e.y-loc,2.68,w)*zone*smoothstep(.0,.155,blink));
    float emotion=clamp(abs(expression.y)+expression.z*1.55,0.,1.);
    if(emotion>.002&&abs(q.y-311.)<24.&&abs(q.x-290.)<39.){
     float width=21.+5.*expression.y;
     float x=(q.x-290.)/width,y=q.y-310.+2.1*expression.y;
     float d=y+x*x*expression.y*7.2;
     float zone=(1.-smoothstep(.95,1.51,abs((q.x-290.)/22.)))*(1.-smoothstep(9.,18.,abs(q.y-311.)));
     vec3 cheek=mix(swatch(vec2(q.x,302.)),swatch(vec2(q.x,326.)),.52);
     float edge=1.-x*x;
     float lips=2.25+10.9*expression.z;
     vec3 mouth=mix(vec3(.344,.072,.065),vec3(.898,.351,.25),smoothstep(.31,.88,d/lips)*expression.z);
     if(expression.y>.12)mouth=mix(mouth,vec3(1.,.89,.71),expression.z*fillAA(d+1.,w));
     vec3 colour=mix(cheek,mouth,fillAA(max(abs(x)-1.,abs(d)-lips*edge),w));
     a=mix(a,colour,zone*emotion);
    }
 }
 return a;
}
void main(){
 vec3 n=dot(normalV,normalV)>1.e-14?normalize(normalV):vec3(0.,0.,1.);if(n.z<0.)n=-n;
 vec3 view=normalize(eyeAxis);
 vec3 col=surface(atlas);
 float lum=dot(col,vec3(.23,.63,.14));
 float dx=local.x-289.;
 vec2 side=vec2(774.-local.z,local.y);
 float f=abs(view.x);
 float profile=smoothstep(.831,.993,f);
 // The face, underjaw, ears, collar and hood use camera-independent pigment.
 if(piece==1.){
    // Carry a continuous wash of cheek pigment around the temple.
    float oorbit=length((local.xy-vec2(289.+sign(dx)*54.,255.))/vec2(33.,29.));
    float edge=(1.-smoothstep(56.,104.,local.z))*smoothstep(221.,262.,local.y);
    edge*=smoothstep(.95,1.22,oorbit);
    float glow=exp(-pow(abs(local.y-290.)*.038,2.));
    vec3 blush=mix(vec3(.991,.729,.494),vec3(.953,.471,.292),glow*.66);
    float hair=(1.-smoothstep(243.,274.,local.y))*smoothstep(69.,91.,abs(dx));
    blush=mix(blush,vec3(.506,.189,.104),hair);
    col=mix(col,blush,edge);
 }
 if(piece==14.){
   float shade=smoothstep(0.,1.,(local.y-252.)/48.);
   col=mix(vec3(.987,.574,.359),vec3(.74,.258,.173),shade*.64);
   float concha=length(vec2((local.z-47.)*.067,(local.y-272.)*.055));
   col*=.96-.139*(1.-smoothstep(.28,1.12,concha));
   col-=vec3(.05,.088,.081)*(1.-smoothstep(.02,.18,abs(concha-.63)))*smoothstep(.1,.8,(275.-local.y)*.18);
   col+=.048*(lum-.5);
 }
 if(piece==15.)col=vec3(.437,.052,.048)*(.846+.32*lum);
 if(piece==16.)col=vec3(.978,.604,.402)*(.903+.17*lum);
 if(piece==17.)col=vec3(.473,.04,.063)*(.92+.23*lum);
 if(piece==2.)col=mix(col,base,smoothstep(.285,.54,col.g));
  if(piece==5.){
   vec2 sq=vec2(780.-local.z*.965,local.y);
   vec3 other=swatch(sq);
   float isBlue=step(other.r+.049,other.b)*step(other.r,other.g);
   col=mix(col,other,isBlue*smoothstep(.89,.999,f)*smoothstep(.15,.65,1.-abs(view.z))*(1.-smoothstep(788.,820.,local.y)));
 }
 if(piece==7.){
  col=mix(base,col,smoothstep(.254,.498,col.g)*(1.-paper(col)));
  if(local.y>648.&&local.y<737.)col=mix(base,col,smoothstep(.157,.286,col.r-col.g));
 }
 if(piece==6.){
   vec3 rawSleeve=col;
   col=mix(base*.846,col,smoothstep(.22,.46,col.g)*(1.-smoothstep(.2,.42,col.r-col.g)));
   if(abs(dx)>70.){
     if (local.y<552. && rawSleeve.g<.279 && rawSleeve.r>rawSleeve.g+.16) col=mix(col,rawSleeve,smoothstep(.22,.59,rawSleeve.r-rawSleeve.g));
     vec2 uv=vec2(762.-(local.z-36.)*.77,local.y+41.);
     vec3 p=swatch(uv);
     col=mix(col,p,profile*smoothstep(.271,.548,p.g)*(1.-paper(p)));
   }
 }
 if(piece==8.){
   col=mix(base*.676,col,1.-smoothstep(.14,.408,col.g));if(local.y<1060. && atlas.y>1027.)col=mix(col,swatch(atlas),step(.166,swatch(atlas).r-swatch(atlas).b));
   vec3 p=swatch(vec2(770.-local.z*.905,local.y));
   col=mix(col,p,profile*(1.-smoothstep(.18,.396,p.g)));
 }
 if(piece==3.){
   vec3 reverse=swatch(local.xy);
   float interior=1.-smoothstep(-.12,.56,-view.z);
   vec3 hem=mix(vec3(.384,.037,.044),vec3(.598,.102,.074),.28+hash(floor(atlas*.18))*.141+.2*sin(atlas.x*.072+local.y*.024));
   float copyRed=(1.-smoothstep(534.,564.,local.y))*(1.-smoothstep(.18,.35,reverse.g))*smoothstep(.115,.27,reverse.r-reverse.g);hem*=.871+.199*clamp(abs(dx)/249.,0.,1.);
   col=mix(col,mix(hem,reverse,copyRed),interior);
   float thread=step(.345,col.g)*step(.12,col.r-col.g);
   if(local.y<734. && local.y>466. && abs(dx)>56.)col=mix(col,vec3(.64,.12,.087),thread);
   if(local.y<462. && col.g>.24)col=vec3(.49,.04,.046);
   if(local.y>730.&&interior>.5)col=mix(hem,reverse,copyRed);
 }
 if(piece==9.){
   col=mix(base*(.68+.6*lum),col,(1.-smoothstep(.331,.524,col.g))*smoothstep(.117,.241,col.r)*smoothstep(.08,.25,col.r-col.g));
 }
 if(piece==2.||piece==3.||piece==4.||piece==12.){
   float red=smoothstep(.043,.151,col.r-col.g)*(1.-smoothstep(.68,.891,col.g));
   col=mix(base*(.82+.21*lum),col,red);
 }else if(piece==5.){float embroidery=smoothstep(822.,848.,local.y)*step(col.b+.024,col.g)*smoothstep(.382,.74,col.r)*(1.-smoothstep(.253,.37,col.r-col.b))*(1.-paper(col));col=mix(base*(.63+.74*lum),col,max(embroidery,smoothstep(.005,.064,col.b-col.r)));}
 else if(piece<14.&&piece!=1.&&piece!=6.&&piece!=7.) col=mix(col,base,paper(col));
 if(piece==5.&&local.y<824.&&col.r>col.b+.08)col=base*.85;
 if(piece==2.)col=mix(col,base,smoothstep(.245,.367,col.g));
 if(piece==4. && atlas.x>1080. && atlas.y>513. && abs(atlas.x-1293.)<23.)col=swatch(atlas);
 if(piece==4.){
   float u=clamp((local.y-367.)/116.,0.,1.);
   vec3 pl=swatch(vec2(1195.+local.z*.512,383.+u*104.));
   if(pl.r>pl.g+.12)col=mix(col,pl,(1.-smoothstep(.0,68.,abs(local.z)))*.86);
 }
 if(piece==5.&&abs(dx)>168.&&local.y>754.){
   float q=(abs(dx)-168.)/55.;
   vec2 uv=vec2(769.-local.z*.91,local.y+8.);
   vec3 alt=swatch(uv); 
   float amt=smoothstep(.082,.83,q)*smoothstep(.29,.87,f)*(1.-smoothstep(.033,.15,alt.r-alt.b))*(1.-paper(alt))*smoothstep(802.,858.,local.y);
   col=mix(col,alt,amt);
 }
 if(piece==8.&&col.g>.55)col=base;float grain=hash(floor(atlas*1.41));
 vec3 key=normalize(vec3(-.57,.62,.69));
 float light=dot(n,key),rim=1.-clamp(n.z,0.,1.);
 float sideLight=1.-pow(abs(view.z),8.);
 float fac=(.967+.069*light);
 col*=mix(1.,fac,.37+.58*sideLight);
 col+=vec3(.086,.041,.012)*smoothstep(.64,.962,rim)*max(0.,light)*sideLight;
 col+=(grain-.5)*.019;
 // Orthographic plaster inspection uses only the mesh and its tangents.
 float clayD=.56+.317*max(-.46,light)+.048*n.y+.082*pow(rim,3.);
 vec3 plaster=vec3(1.,.937,.822)*clayD+vec3(.055,.087,.108)*(1.-max(light,.0));
 vec3 result=mix(col,plaster,clay);
 if(inBook>.5)result=pow(max(result,vec3(.001)),vec3(2.26))*(.75+.76*pow(lum,3.))*(.907+.166*light);
 if(any(isnan(result))||any(isinf(result)))result=inBook>.5?base*base:base;
 gl_FragColor=vec4(clamp(result,0.,3.),1.);
}
