import {PI,sin,cos,mix,smooth} from './kestrel/math.mjs'
import {tau,both} from './carver'

// The bed is an open fan with a scalloped front, not a radial flower.
// All stations are measured in the original front elevation, scaled to 500.
// The side elevation fixes the rise of the petals and the pitch of the seat.
function rail(p,t){
 const v=t*(p.length-1),j=Math.min(p.length-2,Math.floor(v)),f=v-j
 const a=p[Math.max(0,j-1)],b=p[j],c=p[j+1],d=p[Math.min(p.length-1,j+2)]
 return b.map((q,k)=>mix(q,c[k],f*f*(3.-2*f))+.426*f*(1-f)*((c[k]-a[k])*(1-f)-(d[k]-q)*f))
}
export function lily(g){
 const {surface,cord,oval}=g
 // Foot, neck, two rolled gold rims, fluted socket and the seat cup.
 const gilt=[0xb57827,20],brass=[0x986328,20]
 const foot=[[0,368],[71,367],[80,363],[82,356],[76,349],[69,346],[57,343],[32,335],[22,326],[20,316],[25,310],[56,301],[81,288],[97,268],[98,248],[88,232],[0,229]]
 surface(gilt,96,72,(u,v)=>{
  const [r,y]=rail(foot,v),a=u*tau
  const x=r*sin(a),z=r*cos(a)
  return [x-3,y,z,cos(a),x-3,y+.094*z,1,0,u,v]
 })
 for(let [y,r,h] of [[316,22,2],[346,70,2],[353,80,1.2],[359,81,1.1]]){
  surface(brass,92,8,(u,v)=>{
   let a=u*tau,t=v*tau,x=(r+h*cos(t))*sin(a)-3,z=(r+h*cos(t))*cos(a)
   return [x,y+h*sin(t),z,cos(a),x,y+z*.094,1,0,u,v]
  })
 }
 for(let j=0;j<12;j++){
  let a=j*tau/12
  surface(gilt,16,19,(u,v)=>{
   const r=28+78*v,l=a+(u-.5)*.7*Math.pow(Math.max(.001,sin(v*PI)),.68)
   let x=r*sin(l)-3,z=r*cos(l),y=307-49*v+6*sin(v*PI)+.103*z
   return [x,y,z,cos(l),x,y,1,0,u,v]
  })
 }

 // A pale joined calyx cradles the underside of the velvet.
 const calyx=[[0,301],[.35,293],[.76,267],[.965,251],[1,237],[.993,227],[.961,225],[.898,238],[.672,263],[.25,274],[0,277]]
 surface([0xe5d8bd,29],86,47,(u,v)=>{
  let [r,y]=rail(calyx,v),a=tau*u
  let x=r*109*sin(a),z=29+92*r*cos(a)
  return [x,y+6*r*cos(a)+2.8*r*cos(10*a),z,cos(a),x,y,1,0,u,v]
 })
 // The two edges are independent cubics. A third cubic describes each fold.
 // A creased paper edge curls inward, so the lip always has thickness in profile.
 function petal(kind,left,ridge,right,roll=0,shade=1){
  let raw=(a,t)=>{
   let u=2*a-1,v=Math.abs(u),c=rail(ridge,t),p=rail(u<0?left:right,t)
   let l=v*.58+v*v*.42
   const [x,y,z]=c.map((q,i)=>mix(q,p[i],l))
   const q=sin(PI*t)*(1-u*u)
   return [x,y+roll*q*.18,z+roll*q]
  }
  const mode=kind==='outer'?21:kind==='back'?22:kind==='front'?23:kind==='flank'?28:24
  // Faces and the dark return share the same transverse rim.
  surface([0xf0e5cc,mode],60,52,(a,t)=>{
   let u=a*2,up=u<=1,u0=up?u:2-u
   let [x,y,z]=raw(u0,t),thick=2.12*sin(PI*t)*Math.pow(Math.max(0,sin(PI*u0)),.23)
   if(!up){
    if(kind==='outer')y+=thick
    else if(kind==='flank')x-=Math.sign(x)*thick
    else z-=thick
   }
   if(z<0.)z*=.826
   else if(kind==='front'||kind==='outer'||kind==='side')z*=1.133
   return [x,y,z,up?1:-1,x,y,shade,0,u0,t]
  })
 }
 // Tall crown, imperfectly spaced like the painted sheet.
 petal('back',[[7,289,-16],[-12,222,-103],[-10,106,-153],[22,45,-173],[85,7,-176]],
  [[7,289,-16],[32,216,-99],[53,137,-147],[68,49,-181],[85,7,-176]],
  [[7,289,-16],[80,226,-81],[124,129,-102],[113,47,-134],[85,7,-176]],9,.91)
 petal('back',[[-3,292,-13],[-90,241,-62],[-150,158,-83],[-165,97,-101],[-148,49,-109],[-145,23,-114]],
  [[-3,292,-13],[-68,236,-83],[-94,163,-88],[-113,95,-112],[-128,55,-111],[-145,23,-114]],
  [[-3,292,-13],[-9,202,-95],[-38,102,-102],[-76,55,-113],[-127,32,-111],[-145,23,-114]],11,.926)
 petal('back',[[8,291,-26],[34,204,-99],[39,120,-126],[70,69,-137],[144,27,-103]],
  [[8,291,-26],[82,204,-84],[103,117,-131],[119,56,-114],[144,27,-103]],
  [[8,291,-26],[112,214,-62],[156,143,-80],[157,93,-96],[144,27,-103]],7)
 // The large central petal covers the inner roots of its neighbours.
 petal('back',[[0,286,-19],[-58,222,-68],[-69,136,-101],[-70,84,-136],[-56,51,-147],[-23,22,-162],[0,0,-173]],
  [[0,286,-19],[-14,190,-89],[-5,134,-107],[-1,97,-136],[1,61,-155],[0,30,-178],[0,0,-173]],
  [[0,286,-19],[48,219,-74],[65,141,-106],[65,89,-124],[47,48,-141],[19,19,-163],[0,0,-173]],10)
 // The tips on the low tiers curl in opposite directions.
 for(let s of both){
  const side=(type,l,m,r,roll,shade=1)=>{
   let f=p=>p.map(([x,y,z])=>[s*x,y+(s>0&&x>160?6:0),z])
   petal(type,f(l),f(m),f(r),roll,shade)
  }
  side('outer',[[0,292,17],[72,266,12],[156,238,28],[207,243,57],[245,252,75]],
   [[0,292,17],[80,289,72],[142,279,96],[190,261,99],[245,252,75]],
   [[0,292,17],[78,308,78],[154,297,91],[210,267,103],[245,252,75]],2,.806)
  side('outer',[[0,292,22],[47,269,87],[103,270,138],[144,286,131],[s>0?172:163,310,157]],
   [[0,292,22],[33,299,103],[82,303,143],[137,302,144],[s>0?172:163,310,157]],
   [[0,292,22],[43,304,128],[95,315,141],[143,314,147],[s>0?172:163,310,157]],-9)
  // In profile these two closed folds form the arm and the high side wall.
  // The near crest grows from the same socket as the back fan.
  side('flank',[[21,290,9],[113,242,48],[132,153,28],[123,79,3],[100,58,-17]],
    [[21,290,9],[124,236,-28],[145,174,-49],[127,96,-52],[100,58,-17]],
    [[21,290,9],[89,260,-98],[118,181,-146],[119,105,-98],[100,58,-17]],0,.921)
  side('flank',[[18,291,22],[95,268,64],[138,226,59],[144,169,43],[177,130,5]],
    [[18,291,22],[122,248,10],[151,210,-2],[166,169,5],[177,130,5]],
    [[18,291,22],[86,256,-70],[129,189,-78],[146,152,-18],[177,130,5]],0,1.032)
  side('side',[[8,284,-3],[75,209,-34],[135,131,-49],[188,103,-62],[249,94,-65]],
   [[8,284,-3],[86,244,-5],[150,174,-13],[203,116,-33],[249,94,-65]],
   [[8,284,-3],[99,273,32],[179,223,18],[223,137,-11],[249,94,-65]],9,.948)
  side('side',[[4,288,14],[53,223,38],[108,192,26],[154,149,13],[s>0?178:198,149,7]],
   [[4,288,14],[62,257,66],[131,236,55],[162,198,22],[s>0?178:198,149,7]],
   [[4,288,14],[80,282,85],[139,243,77],[178,206,40],[s>0?178:198,149,7]],15)
 }
 // Two asymmetric, low, crossing petals. The seam stops below the button.
 petal('front',[[9,288,45],[-52,293,125],[-98,271,122],[-121,235,104],[-131,201,93]],
  [[9,288,45],[-38,280,146],[-65,250,153],[-100,222,132],[-131,201,93]],
  [[9,288,45],[-5,265,149],[-38,238,161],[-76,219,142],[-131,201,93]],16)
 petal('front',[[-7,292,48],[21,260,154],[59,228,151],[98,211,139],[147,191,74]],
  [[-7,292,48],[44,273,153],[91,231,153],[121,218,117],[147,191,74]],
  [[-7,292,48],[65,294,124],[108,267,108],[137,223,87],[147,191,74]],19)

 // Velvet with a central pulled tuft. Radius, height and relief vary together,
 // giving the seam an actual recess and keeping the four lobes rounded.
 const textile=[[0,185],[.075,174],[.324,155],[.603,149],[.812,158],[.952,172],[1,196],[.95,216],[.805,230],[.488,236],[0,239]]
 surface([0x89091a,25],132,75,(u,v)=>{
  let [r,y]=rail(textile,v),a=tau*u-.06
  let crease=Math.pow(.5+.5*cos(4*a+.46*r),13.)
  let inset=1-.028*crease*r
  let x=-2+113.5*sin(a)*r*inset,z=41+110*cos(a)*r*inset
  y+=(z-29)*.121+2.65*crease*sin(r*PI)*(1.-smooth(.342,.573,v))
  return [x,y,z,cos(a),x,y,.94+.1*sin(4*a),0,u,v]
 })
 // Two arcs of separate brass stamens. Centres are staggered. The near
 // pollen heads clear the velvet while the roots disappear under the lip.
 for(let j=0;j<=32;j++){
  let a=PI*(.022+.956*j/32),s=-cos(a),c=sin(a)
  let x=s*143+1.7*sin(7*j),z=-c*49+2
  let y=183-c*68+5.1*sin(5.61*j)+5.8*cos(j*3.1)
  const ink=[0xbe8c38,26]
  cord(ink,[[x*.58,264,z*.61,1.92],[x*.869,mix(241,y,.579),z*.9,1.82],[x,y,z,1.39]],{m:12,n:16})
  oval(ink,x,y,z,3.77+.687*sin(j),4.73,3.81,{angle:s*.574,m:15,n:11})
 }
 for(let j=0;j<18;j++){
  let s=(j-8.5)/8.5,x=s*137,z=53+Math.sqrt(Math.max(0.,1-s*s))*112
  let y=185+46*(1-Math.abs(s))+3.2*sin(11.3*j)
  let ink=[0xe7c580,27]
  cord(ink,[[x*.63,280,z*.69,1.764],[x*.9,244,z*.937,1.51],[x,y,z,1.47]],{m:12,n:15})
  oval(ink,x,y,z,3.72,4.88,3.84,{angle:s*.45,m:15,n:10})
 }
}

