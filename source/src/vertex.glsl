varying vec3 P,N,L; varying vec2 U; varying vec3 albedo;
uniform float pageTurn,clockT;
uniform int kind;
uniform vec3 dye;
void main(){
 vec3 v=position,n=normal;
 U=uv; L=v;
 #ifdef USE_INSTANCING
 mat4 M=modelMatrix*instanceMatrix;
 albedo=instanceColor;
 #else
 mat4 M=modelMatrix;
 albedo=dye;
 #endif
 if(kind==4 || kind==5){
    // An inextensible ruled surface. Sum the unit tangent along a leaf.
    vec2 p=vec2(0.0); float a=0.;
    float f=kind==4 ? pageTurn : 1.-pageTurn;
    #ifdef FIXED_LEAF
    f=kind==4?0.:1.;
    #endif
    for(int i=0;i<18;i++){
      float u=uv.x*(float(i)+.5)/18.;
      a=f*3.14159265 + (1.-2.*f)*(.32*exp(-u*9.)-.038*u) + sin(f*3.14159265)*(.89*(.58-u)+.11*(uv.y-.5)+.065*sin(5.*u+5.*uv.y));
      p+=vec2(cos(a),sin(a));
    }
    v=vec3(p*uv.x*5.36/18.,(0.5-uv.y)*7.14);
    n=vec3(-sin(a),cos(a),0);
 }
 if(kind==16){
   // Rounded cheeks, eye sockets, bridge, button nose, muzzle and a short chin.
   vec2 q=position.xy;
   float fac=smoothstep(.1,.48,position.z);
   float cheek=exp(-dot((abs(q)-vec2(.495,.19))*vec2(4.,5.),(abs(q)-vec2(.495,.19))*vec2(4.,5.)))*step(q.y,.0);
   float eye=exp(-dot(vec2(abs(q.x)-.39,q.y-.01)*vec2(4.,4.6),vec2(abs(q.x)-.39,q.y-.01)*vec2(4.,4.6)));
   float bridge=exp(-q.x*q.x*97.-(q.y+.096)*(q.y+.096)*12.);
   float nose=exp(-q.x*q.x*66.-(q.y+.184)*(q.y+.184)*126.);
   v.x*=.873+.127*smoothstep(-.84,-.28,q.y);
   v.z+=fac*(cheek*.056-eye*.04+.063*bridge+.113*nose+.036*exp(-q.x*q.x*7.-(q.y+.35)*(q.y+.35)*28.));
 }
 if(kind==21)v.z+=.731*(sin(clockT*2.+M[3].x*4.)+.535*cos(clockT*1.316+M[3].z*5.))*max(v.y,0.)*max(v.y,0.);
 if(kind==7){
    float a=clockT*2.4+v.x*5.+v.z*3.,b=clockT*1.5-v.x*2.+v.z*8.;
    v.y+=.028*sin(a)+.012*sin(b);
    n=normalize(n+vec3(-.14*cos(a)+.024*cos(b),0.,-.084*cos(a)-.096*cos(b)));
 }
 if(kind==9) v.x+=v.y*v.y*(.12*sin(clockT*5.+position.y*3.)+.052*sin(clockT*11.));
 vec4 w=M*vec4(v,1.);
 P=w.xyz; N=normalize(transpose(inverse(mat3(M)))*n);
 gl_Position=projectionMatrix*viewMatrix*w;
}
