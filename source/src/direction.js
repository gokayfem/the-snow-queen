// Time of the dramatic accent, its material and origin on the little stage,
// camera push, signed arc and final point of interest (relative to centre).
const score = [
 [2.15,'spell',.77,1.56,2.9, .34,-.04,.07],
 [6.45,'wind',.04,2.1,1.84,-.32,0,.54],
 [2.02,'break',.04,.98,2.1,.33,.1,-.11],
 [5.78,'petal',0,.61,3.92,-.38,0,.06],
 [4.53,'spell',.74,1.81,2.21,.34,.11,.29],
 [1.93,'break',.41,1.54,4.06,-.29,.12,.12],
 [3.26,'frost',.02,1.49,3.75,.41,-.1,.19],
 [3.87,'wind',.49,.36,2.17,-.35,.22,-.02],
 [5.17,'frost',.17,1.49,3.82,.38,0,.18],
 [4.36,'wind',.21,.97,2.58,-.32,.14,.27],
 [3.56,'water',.58,.12,2.63,.34,-.08,-.38],
 [5.14,'water',.97,.12,2.51,-.29,.31,-.32],
 [2.79,'honey',-.34,1.41,3.55,.26,.01,.06],
 [4.49,'spell',-.42,1.55,3.37,-.33,-.04,.14],
 [5.65,'petal',.16,.33,3.05,.34,-.09,-.21],
 [4.73,'wind',.1,.56,2.21,.37,.18,-.04],
 [3.86,'feather',.37,.41,3.55,-.37,-.09,-.26],
 [4.88,'honey',-.54,1.5,3.88,.39,0,.19],
 [4.7,'feather',.72,1.71,2.29,-.27,.19,.33],
 [4.22,'honey',.42,1.27,2.67,.27,.11,.14],
 [5.7,'feather',.54,1.85,2.25,-.38,-.11,.01],
 [3.29,'strike',.54,.87,3.22,.31,.03,.0],
 [2.29,'honey',.25,1.14,3.53,-.38,.03,.06],
 [3.67,'feather',-.69,2.26,2.75,.33,-.17,.36],
 [3.39,'strike',-.05,.83,2.89,-.35,.05,-.12],
 [4.79,'wind',.07,1.63,3.11,.22,0,.13],
 [3.18,'honey',-.11,1.47,3.61,-.33,0,.14],
 [6.19,'ember',-.12,.42,3.28,.39,-.07,-.11],
 [3.03,'honey',.38,1.1,3.66,-.3,-.01,.09],
 [3.46,'frost',.23,1.32,3.93,.3,.07,.15],
 [4.37,'wind',0,.65,2.87,-.31,0,.07],
 [3.75,'spell',0,1.51,2.25,.26,0,.25],
 [3.84,'spell',0,1.73,3.68,-.41,0,.31],
 [5.89,'frost',.02,.91,3.16,.29,0,-.21],
 [3.54,'frost',.21,1.24,4.59,-.29,.16,.13],
 [5.03,'heart',.25,1.24,5.34,.29,.2,.19],
 [6.58,'bell',0,.74,1.89,-.28,0,-.18],
 [4.59,'wind',.26,1.19,1.67,.28,.33,.03],
 [5.49,'bell',0,2.34,2.92,-.29,0,.21],
 [5.46,'petal',0,1.06,3.76,.31,0,-.12]
]
export const cues=score.map(([time,kind,x,y,push,arc,dx,dy])=>({time,kind,x,y,push,arc,dx,dy}))
const S=x=>(x=Math.max(0,Math.min(1,x)),x*x*x*(10+x*(-15+6*x)))
const bump=x=>Math.exp(-x*x)

// Every shot opens on the entire miniature, picks up the gesture, then
// settles back for reading. Time-based so a seek reconstructs the same shot.
export function shot(n,t,aspect){
 const c=cues[n-1],s=S(t/(c.time+.37)),e=S((t-Math.max(6.35,c.time+.69))/(10.5-Math.max(6.35,c.time+.69)))
 const weight=s*(1-e)
 const tracking=n===26?.89*(S(t/9)-.5):n===35?-.65*(1-S(t/3.1)):n===16?.69*(S(t/8)-.5):0
 const arc=c.arc*(S(t/8.8)-.43)*(1-.62*e)
 // Preserve the ensemble in narrow windows. Keep the hand-off centred.
 const push=c.push*Math.min(1,aspect<1.14?.8:1)
 return {drift:.58*(1-weight)-push*weight,
 yaw:arc+(n===36?.128*weight:0),pitch:weight*(c.dy>0?-.052:.043),
 x:(c.dx+tracking)*weight,y:c.dy*weight}
}

// Anticipation, recoil and recovery. Accents are strongest on the nearest
// figure. Palms, linked props and gripping poses keep their original marks.
export function react(n,t,d){
 const c=cues[n-1],kind=c.kind,dist=Math.abs(d.x-c.x)
 const sudden=kind==='break'||kind==='strike',tender=n>=35&&n<=37||n===30||n===9
 const dt=t-c.time-Math.min(.34,dist*.145)
 const weight=(tender?.34:1)*(1-.78*(d.shut||0))
 const response=weight*(bump((dt-.18)/(sudden?.18:.38))-.48*bump((dt+.32)/.285)-.24*bump((dt-.84)/.39))
 const sign=d.x<c.x?1:-1
 d.accent=response
 d.nod=(d.nod||0)+(sudden?-10:c.y>d.h*.72?-5:5)*response
 d.cant=(d.cant||0)+sign*(sudden?5.4:3.2)*response
 d.brow=Math.max(-1,Math.min(1,(d.brow||0)+response*.28))
 if(sudden)d.shut=Math.max(d.shut||0,bump((dt-.072)/.082))
 d.seed=(d.seed||0)+n*.423
}
