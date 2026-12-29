"""Pista original sintetizada (120 BPM, 16 s). Uso: python3 make_music.py"""
import numpy as np, wave
SR=48000; D=16; N=SR*D; rng=np.random.default_rng(1)
L=np.zeros(N); R=np.zeros(N)
def put(t,s,g=1,pan=0):
    i=int(t*SR); s=s[:N-i]
    L[i:i+len(s)]+=s*g*(1-max(pan,0)); R[i:i+len(s)]+=s*g*(1+min(pan,0))
def T(d): return np.arange(int(d*SR))/SR
def hp(x): return np.diff(x,prepend=0)
def kick(d=.5,f=48,drive=2.5):
    t=T(d); ph=2*np.pi*(f*t+ (130/28)*(1-np.exp(-28*t)))
    return np.tanh(drive*np.sin(ph)*np.exp(-t*(3.2/d)))*np.minimum(1,(d-t)/.03)
def hat(d=.05): t=T(d); return hp(hp(rng.normal(size=len(t))))*np.exp(-t*90)*.3
def clap():
    t=T(.25); n=hp(rng.normal(size=len(t)))
    e=np.exp(-t*22)+sum((t>k)*np.exp(-(t-k).clip(0)*120) for k in(0,.012,.024))
    return n*e*.35
def impact():
    t=T(2.2); n=rng.normal(size=len(t)); k=np.ones(60)/60
    return np.tanh(2*np.sin(2*np.pi*(38*t+4*(1-np.exp(-14*t))))*np.exp(-t*1.8))+np.convolve(n,k,'same')*3*np.exp(-t*4)
def riser(d):
    t=T(d); return hp(rng.normal(size=len(t)))*(t/d)**3*.5
# pad oscuro en Fa menor
def pad(t0,d,fs,g):
    t=T(d); e=np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4)
    for j,f in enumerate(fs):
        for dt,p in((.997,-.5),(1.003,.5)):
            s=sum(np.sin(2*np.pi*f*dt*h*t+h*j)/h**1.8 for h in range(1,7)); put(t0,s*e,g,p)
F=[87.31,130.81,207.65]; Db=[69.30,138.59,207.65]; Eb=[77.78,155.56,196.0]
for t0,d,c in((0,4.1,F),(4,2.1,Db),(6,1.1,Eb),(7,2.1,F),(9,1.6,Db),(10.5,1.6,Eb),(12,4,F)): pad(t0,d,c,.045)
for t in(0,.5,1,2,2.5,3,3.5): put(t,kick(.4),.6)          # una palabra por golpe
put(1,clap(),.7); put(3,clap(),.7); put(3,riser(1),.6); put(6.5,riser(.5),.5); put(8,riser(1),.6); put(11,riser(1),.6)
for t in(4,7,9,12): put(t,impact(),.75)
for bar in(4,6,8,10):
    for b,f in((0,43.65),(.75,43.65),(1.25,51.9)):
        if bar+b not in(4,) : put(bar+b,kick(.6,f),.55)
    put(bar+.5,clap(),.6); put(bar+1.5,clap(),.6)
    for k in range(16):
        if k%2==0 or k in(7,13,15): put(bar+k*.125,hat(),.5 if k%4 else .75,.3 if k%4 else -.2)
for t in(12.75,13.25): put(t,kick(.6,43.65),.5)
for t in(12.5,13.5): put(t,clap(),.5)
x=np.stack([L,R],1); x=np.tanh(x*1.1); x*=.84/np.abs(x).max()
f=int(1.6*SR); x[-f:]*=(np.linspace(1,0,f)**1.5)[:,None]
w=wave.open('assets/music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x*32767).astype('<i2').tobytes())
