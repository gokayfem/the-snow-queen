// Pigment is fixed in object space. Only the velvet sheen and metallic
// catchlights change with the camera. The fibre chart is local to each petal.
vec3 lilySurface(vec3 a,vec3 back,vec3 eye,vec3 n,float m,float arc){
 vec2 uv=sideUV;
 vec3 col=tint;
 float grain=hash(floor(frontUV*vec2(3362.,935.)))-.5;
 float rough=hash(floor(p.xy*178.))-.5;
 vec3 lamp=vec3(-.416,.581,.7);
 float l=abs(dot(lamp,n));
 float glint=pow(abs(dot(normalize(lamp+eye),n)),13.);
 if(m>28.5){
   col=mix(vec3(.354,.318,.285),vec3(.964,.926,.812),.184+.672*l+.11*cos(62.832*uv.x));
   col+=.033*grain;
 }else if(m>20.5&&m<24.5){
   float width=abs(uv.x-.5)*2.;
   float line=1.-smoothstep(.004,.02,width);
   float stroke=sin(uv.x*187.+4.*sin(uv.y*2.5)+2.*rough);
   float frost=.022*stroke*pow(uv.y,1.33)+.042*grain+.015*rough;
   float edge=smoothstep(.862,.967,width)*.57;
   vec3 shade=vec3(.964,.922,.827)*(.741+.278*l+.062*sign(uv.x-.5));
   vec3 ink=vec3(.113,.217,.294);
   float low=1.-smoothstep(.0,.28,uv.y);
   shade=mix(shade,vec3(.26,.22,.165),.562*low);
   shade=mix(shade,ink,edge*.485);
   if(m<21.5)shade=mix(shade,ink,.273+.295*abs(sin(uv.y*3.14)));
   float level=smoothstep(.32,.688,a.g);
   float white=1.-smoothstep(.053,.168,a.r-a.g);
   float dark=1.-smoothstep(.035,.126,a.r-a.b);
   float w=smoothstep(.026,.74,abs(n.z));
   float front=level*white;
   vec2 chart=vec2(p.x*370.,(1.-p.y)*370.);
   float band=smoothstep(87.,117.,chart.y)*(1.-smoothstep(167.,213.,chart.y))*(1.-smoothstep(134.,159.,abs(chart.x)));
   if(m>21.5&&m<22.5)front*=1.-band;
   if(m<21.5||m>23.5)front=max(front,dark*smoothstep(.037,.152,a.b-a.r));
   if(m>22.5&&m<23.5)front*=smoothstep(.085,.37,uv.y);
   // Where the side fold turns away, use the blue return of the rear pattern.
   float backWeight=smoothstep(.029,.294,-p.z);
   float exterior=1.-smoothstep(-.3,.26,arc);
   vec3 inside=mix(shade,a,front*(.711+.221*w));
   vec3 reverse=mix(shade,back,.918*backWeight*(.376+.624*w));
   if(m<21.5)reverse=mix(ink,back,.874*(1.-bare(back)));
   if(m>22.5&&m<23.5)reverse=mix(shade,vec3(.861,.78,.632),.24);
   col=mix(inside,reverse,exterior);
   if(m>22.5&&m<23.5)col=mix(col,shade,.35*smoothstep(.55,.84,abs(n.x)));
   if(m<21.5)col=mix(col,ink,.39*low);
   col+=vec3(frost+.041*line);
   col*=.931+.069*smoothstep(.011,.53,uv.y);
 }else if(m>24.5&&m<25.5){
   float r=length(vec2((p.x+.005)*3.2,(p.z-.04)*3.89));
   float blocks=cos(uv.x*25.132741-.24+.441*r);
   float seam=pow(.5+.5*blocks,11.);
   float drape=.684+.157*(1.-seam)+.295*l;
   vec3 velvet=vec3(.542,.023,.072)*drape*(.738+.262*smoothstep(.026,.314,r));
   velvet+=vec3(.138,.031,.041)*glint;
   float allowed=smoothstep(.146,.302,a.r-a.g)*(1.-smoothstep(.149,.331,a.g));
   col=mix(velvet,a,allowed*(.15+.794*smoothstep(.033,.282,p.z)));
   col*=1.-.217*seam;
   col+=.046*grain+.031*rough;
 }else if(m>27.5){
   // Use the registered side drawing for the lateral folds only.
   vec2 side=vec2(.608-p.z*1.022,1.-p.y);
   vec3 wall=texture2D(pigment,profileWindow.xy+clamp(side,.003,.996)*profileWindow.zw).rgb;
   float mask=smoothstep(.23,.65,wall.g)*(1.-smoothstep(.089,.158,wall.r-wall.g));
   vec3 shell=mix(vec3(.482,.531,.553),vec3(.984,.941,.86),smoothstep(.0,.893,l));
   float weight=smoothstep(.138,.644,abs(n.x));
   vec3 enamel=mix(shell,wall,mask*(.448+.552*weight));
   if(p.z<-.031&&arc<0.)enamel=mix(enamel,back,.82*(1.-weight)*(1.-bare(back)));
   if(p.z>.038&&arc>0.)enamel=mix(enamel,a,(1.-weight)*smoothstep(.295,.837,a.g));
   col=enamel*(.954+.081*step(.5,uv.x))+.031*grain;
 }else if(m>25.5){
   float high=m>26.5?1.:0.;
   col=mix(vec3(.753,.499,.178),vec3(.969,.794,.457),high)*(.804+.265*l);
   col+=vec3(1.,.848,.58)*(.244*glint+.08*grain);
 }else{
   float facet=sin(uv.x*37.699);
   vec3 gold=mix(vec3(.255,.127,.031),vec3(.978,.712,.263),l*.588+.21*facet+.194);
   float avail=smoothstep(.056,.168,a.r-a.b)*(1.-smoothstep(.618,.849,a.b));
   vec3 metal=mix(gold,a,avail);
   col=mix(gold,metal,smoothstep(.06,.455,arc));
   col=mix(col,back,.88*(1.-smoothstep(-.642,.01,arc))*(1.-bare(back)));
   col+=.187*glint+.035*grain;
 }
 return col;
}
