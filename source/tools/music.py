"""Score and effects for the performance films. All sources synthesized here."""
import numpy as np
from scipy.signal import butter, sosfilt, oaconvolve
from scipy.io.wavfile import write
from functools import lru_cache
from pathlib import Path
import sys
sr=32000
reel='--reel' in sys.argv
vertical='--vertical' in sys.argv
duration=24 if vertical else 60 if reel else 480
N=sr*duration
out=np.zeros((N,2),np.float32)
rng=np.random.default_rng(126)
def add(t,v,gain,pan):
    a=round(t*sr)
    if a<0:v=v[-a:];a=0
    if a>=N:return
    v=v[:N-a]
    out[a:a+len(v)]+=v[:,None]*np.sqrt([1-pan,pan])*gain
@lru_cache(maxsize=480)
def synth(key,mode,dur):
    t=np.arange(round(dur*sr))/sr
    w=t*(2*np.pi*440*2**((key-69)/12))
    if mode=='glass':
        v=np.sin(w)+.321*np.sin(2.002*w)*np.exp(-t*3)+.146*np.sin(3.98*w)*np.exp(-t*4)+.109*np.sin(6.21*w)*np.exp(-t*7)
        v*=np.exp(-2.2*t)*(1-np.exp(-t*220))
    elif mode=='felt':
        v=np.sin(w)+.398*np.sin(2.004*w+.24)*np.exp(-t*.93)+.152*np.sin(3.01*w+1.34)*np.exp(-t*1.81)+.08*np.sin(5.02*w+1)*np.exp(-t*4.31)
        v*=np.exp(-1.79*t)*(1-np.exp(-t*45))
    elif mode=='bow':
        v=0
        for d in [-.00203,0,.0018]:
            a=(1+d)*w+.102*np.sin(t*26+key*.348+d*700)
            v=v+np.sin(a)+.367*np.sin(a*2+.3)+.151*np.sin(a*3+.51)+.036*np.sin(a*5)
        v*=.361*np.sin(np.pi*t/dur)**1.37*(1+.073*np.sin(.08*key+t*3.1))
    elif mode=='bell':
        v=sum(np.sin(w*k)*np.exp(-t*(.625+k*.31))*g for k,g in [(.5,.324),(1,.91),(1.18,.34),(2,.318),(2.56,.17),(3.68,.16),(4.31,.08)])
        v*=1.-np.exp(-t*61)
    return (v*np.minimum(1,(dur-t)*6)).astype(np.float32)
def note(t,k,g,mode='felt',pan=.5,dur=2.1):
    if k:add(t,synth(k,mode,dur),g,pan)
def hiss(t,lo,hi,dur,g,pan=.5,att=.23,decay=2):
    x=np.linspace(0,1,round(dur*sr),endpoint=False)
    v=sosfilt(butter(2,[lo,hi],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(x)))
    v=v/(v.std()+.0001)*(1.-np.exp(-x/att))*(1-x)**decay
    add(t,v,g,pan)

harmony=[
 (38,53,57,64,65),(34,53,58,62,65),(41,53,57,60,64),(36,52,55,60,62),
 (31,50,55,58,62),(34,50,53,58,65),(33,52,55,57,62),(33,49,52,57,64),
 (38,53,57,62,69),(36,52,55,60,67),(34,50,53,58,65),(41,53,57,60,64),
 (43,55,58,62,69),(38,53,57,62,65),(33,52,55,61,64),(38,53,57,62,65)]
melody=[
 [81,0,0,77,76,74],[77,0,0,74,0,70],[72,0,0,69,72,76],[79,0,0,0,0,0],
 [74,0,0,70,74,77],[81,0,82,81,0,77],[76,0,0,74,0,0],[73,0,0,69,0,0],
 [74,0,77,81,0,86],[84,0,0,79,76,0],[77,0,74,70,0,0],[69,0,0,72,76,77],
 [79,0,0,82,81,79],[81,0,0,77,0,74],[76,0,73,69,0,73],[74,0,0,0,0,0]]
# Each scene is four 6/8 bars. The short cut uses two bars per shot.
beat=5/12 if reel else .5
shots=[20,4,6,11,16,18,26,32,35,36,37,40] if reel else list(range(1,41))
bars=2 if reel else 4
if vertical:
    shots=[]
    # A twelve-bar miniature. The bell figure from the mirror returns
    # on the thaw, now supported by major harmony.
    for j,idx in enumerate([0,1,8,7,4,5,11,6,1,9,2,7]):
        at=j*2
        h=harmony[idx]
        for b,k in enumerate(h[:4]):
            note(at-.31,k,[.065,.03,.036,.032][b],'bow',.21+b*.187,2.73)
        for b,v in enumerate([0,2,1,3,2,4]):
            t=at+b/3
            note(t,h[v],.128 if b==0 else .062,'felt',.37,2.41)
            if j in (1,2,5,6,7):note(t,h[v],.086 if b==0 else .04,'bow',.64,.53)
            m=melody[idx][b]
            if m:
                note(t,m,.103 if not b else .07,'glass',.61)
                note(t,m-12,.067,'felt',.52)
    for t in [.29,22.94]:
        hiss(t,380,4200,.827,.042,.33,.35,1.26)
        hiss(t+.37,120,765,.488,.048,.69)
    for at in [1.34,4.02,5.703,14.94,19.4]:
        for j in range(11):
            note(at+.005*j*j,[86,93,98,105][j%4],.022,'glass',rng.uniform(.15,.83),1.16)
    hiss(4.01,2200,11800,.46,.071,.39,.018,3)
    hiss(4.033,73,357,.51,.092,.49,.016,4)
    hiss(10.41,423,1880,.62,.035,.74,.083,2)
    hiss(10.62,217,1281,3.29,.018,.33,.32,1.1)
    for j in range(12):
        t=11.14+int(j/2)*.461+(j%2)*.15
        hiss(t,87,315,.18,.071,.42,.023,3.5)
        hiss(t,941,2782,.15,.026,.62,.04,4)
    note(19.42,79,.029,'bell',.58)
for scene,page in enumerate(shots):
    t0=scene*bars*beat*6
    cold=page in (2,3,5,6,8,9,10,22,24,25,30,31,32,33,34,35)
    major=page in (4,15,16,17,18,21,26,37,38,39,40)
    fast=page in (3,8,16,19,22,25,26,31,32,35,38)
    soft=page in (5,9,14,15,20,24,29,30,34,36)
    for bar in range(bars):
        i=scene*bars+bar
        idx=(i+([0,4,8,0,12,8,4][scene//6] if not reel else 0))%16
        if page==40:idx=(16-bars+bar)%16
        h=list(harmony[idx])
        final=page==40 and bar==bars-1
        if final:h=[38,54,57,62,66]
        t=t0+bar*beat*6
        gain=.83 if soft else 1.
        for j,k in enumerate(h[:4]):
            note(t-.59,k,[.068,.028,.027,.018][j]*gain,'bow',.235+.179*j,beat*9)
        if bar==0 or cold:
            note(t-.38,h[0]-12,.051*gain,'bow',.51,beat*8.6)
        if fast:
            for j,v in enumerate([0,3,2,0,4,1]):
                note(t+beat*j,h[v],.067 if j%3==0 else .032,'bow',.32,.54)
        for j,v in enumerate([0,2,1,3,2,4]):
            if final and j>1:continue
            if not soft or j in [0,2,3,5]:
                note(t+beat*j,h[v],(.135 if j==0 else .053)*gain,'felt',rng.uniform(.21,.73))
            m=melody[idx][j] if not final else (74 if j==0 else 0)
            if m:
                note(t+beat*j+.019,m if not cold else m-12,.107*gain if not j else .072*gain,'glass' if major or j==0 else 'felt',.639,2.79)
                if major or bar==2:note(t+beat*j,m-12,.057,'felt',.317,2.829)
            if (fast or major) and j%2:
                note(t+beat*(j+.5),h[v]+12,.031,'glass',.569)
        if bar==0 or soft:
            note(t+.188,h[3],.043,'bow',.239,beat*7)
    if not reel:
        hiss(t0+.167,129,1660,1.14,.045,.56)
        hiss(t0+.376,911,4873,.884,.017,.36)
        hiss(t0+1.12,68,364,.541,.037,.48,.044,4)
    start=t0+(0 if reel else 1.46)
    if page in [3,6,32,36,37]:
        strike=start+({3:2.,6:1.13 if reel else 1.935,32:3.21,36:2.28 if reel else 5.03,37:2.649 if reel else 6.58}[page])
        for j in range(17):
            note(strike+.009*j*j,int(rng.choice([86,88,89,93,98,101])),.027,'glass',rng.uniform(.13,.89),1.254)
        hiss(strike,2140,9200,.787,.027,.34,.04,3)
    if page in [11,12,13]:
        for j in range(4):
            hiss(start+.65*j,237,1540,2.14,.019,.64,.184,1.4)
    if page in [16,19,26,35,38]:
        gallop=page in [26,38]
        count=12 if gallop else 5
        for j in range(count):
            t=start+(0 if reel else .72)+j*(.346 if gallop else .529)
            hiss(t,78,322,.195,.069,.37+.24*(j%2),.023,3.3)
            hiss(t+.016,620,3461,.175,.018,.38,.04,3)
    if page==39:
        for j,k in enumerate([62,69,66,74]):note(start+1.43*j,k,.116,'bell',.56,4.5)
    if page in (2,9,10,26,30,31,33,34,35):
        hiss(start-.513,97,957,5.52,.013,.258,.18,1.42)
        hiss(start+.382,172,754,4.62,.013,.73,.19,1.31)
for k in range(2):
    t=np.arange(sr*3)/sr
    ir=sosfilt(butter(2,[141,4110],fs=sr,btype='bandpass',output='sos'),rng.normal(size=len(t))*np.exp(-t*2.29))
    ir[:836]=0
    ir=(ir/np.linalg.norm(ir)).astype(np.float32)
    out[:,k]+=.472*oaconvolve(out[:,k],ir)[:N]
fade=int(sr*.054) if vertical else sr
out[:fade]*=np.linspace(0,1,fade)[:,None]
out[-2*fade:]*=np.linspace(1,0,2*fade)[:,None]
out=np.tanh(out*2.286)
root=Path('film')/('vertical' if vertical else 'reel' if reel else 'book')
root.mkdir(parents=True,exist_ok=True)
write(root/'score.wav',sr,(out/np.max(abs(out))*29870).astype(np.int16))
print(root,'seconds',duration)

