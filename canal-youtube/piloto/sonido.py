"""Mezcla narración + música + efectos, todo sintetizado aquí (sin material de terceros). Uso: sonido.py DIR_AUDIO DIR_RENDER"""
import json,sys,wave,numpy as np
from pathlib import Path
A,O=map(Path,sys.argv[1:3]);D=json.loads((A/'tiempos.json').read_text());SR=44100;N=int(D['total']*SR)+SR
R=np.random.default_rng(7);T=lambda d:np.arange(int(d*SR))/SR
def nota(f,d,k=5,arm=(1,.35,.12),at=.004):
    t=T(d);x=sum(a*np.sin(2*np.pi*f*(i+1)*t)*np.exp(-t*k*(1+i*.8)) for i,a in enumerate(arm));return x*np.minimum(1,t/at)
def barre(f0,f1,d,k=0):
    t=T(d);f=f0*(f1/f0)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*k)*np.minimum(1,(d-t)/.02)
def ruido(d,lo,hi,env=None):
    n=int(d*SR);X=np.fft.rfft(R.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);X[(f<lo)|(f>hi)]=0;x=np.fft.irfft(X,n);x/=abs(x).max()+1e-9
    return x*(env(np.linspace(0,1,n)) if env else 1)
cae=lambda k:(lambda u:np.exp(-u*k));campana=lambda u:np.sin(np.pi*u)**1.5
def sec(*q):
    n=max(int(t*SR)+len(x) for t,x in q);y=np.zeros(n)
    for t,x in q:i=int(t*SR);y[i:i+len(x)]+=x
    return y
hz=lambda m:440*2**((m-69)/12)
def voces(d,f=(250,900),n=14,r=6):
    y=np.zeros(int(d*SR))
    for _ in range(n):
        t=T(d);p=R.uniform(*f);y+=np.sign(np.sin(2*np.pi*p*(1+.05*np.sin(t*R.uniform(8,14)))*t))*.2*np.maximum(0,np.sin(2*np.pi*R.uniform(r*.7,r*1.2)*t+R.uniform(0,6)))
    X=np.fft.rfft(y);q=np.fft.rfftfreq(len(y),1/SR);X*=np.exp(-((q-900)/900)**2);y=np.fft.irfft(X,len(y));return y/abs(y).max()*campana(np.linspace(0,1,len(y)))
FX={'paso':lambda:ruido(.09,80,900,cae(6))*.5,'tictac':lambda:sec(*[(i*.25,nota(1900-(i%2)*500,.06,60)*.5) for i in range(6)]),
'puerta':lambda:ruido(.25,60,500,cae(7))*.6,'pop':lambda:barre(320,900,.09,12)*.6,'risas':lambda:voces(3)*.38,
'portazo':lambda:sec((0,ruido(.5,30,700,cae(9))*1.2),(0,barre(130,40,.5,7)))*.95,'tension':lambda:sec((0,nota(hz(43),1.3,2)),(0,nota(hz(49),1.3,2)),(.0,ruido(.3,2000,7000,cae(9))*.2))*.45,
'boing':lambda:np.sin(2*np.pi*np.cumsum(260+160*np.exp(-T(.6)*4)*np.sin(T(.6)*60))/SR)*np.exp(-T(.6)*5)*.5,'ding':lambda:sec((0,nota(1568,1,5)),(.08,nota(2093,1,5)))*.35,
'pajaros':lambda:sec(*[(i*.33+R.uniform(0,.1),barre(2600,3800,.09)*.12) for i in range(9)]),'roce':lambda:ruido(.8,1500,6000,campana)*.22,
'caja':lambda:sec((0,ruido(.06,2000,9000,cae(6))*.6),(.09,nota(2349,1,5)*.45),(.12,nota(3136,1,5)*.35)),'subida':lambda:barre(260,1500,.75)*.22,
'splash':lambda:ruido(.9,400,6000,cae(5))*.45,'ladrido':lambda:sec(*[(i*.2,(barre(520,260,.12)+ruido(.12,300,1800))*np.exp(-T(.12)*12)[:int(.12*SR)]*.45) for i in(0,1)]),
'estadio':lambda:ruido(2.8,300,2600,campana)*.35,'multitud':lambda:ruido(3.4,250,2200,campana)*.25,'foto':lambda:sec((0,ruido(.03,2000,9000)),(.06,ruido(.04,1500,8000)))*.35,
'grave':lambda:barre(220,55,1.6,1.5)*.5,'grillos':lambda:sec(*[(i*.42+j*.05,nota(4300,.04,50)*.13) for i in range(9) for j in range(3)]),
'mensaje':lambda:sec((0,nota(1047,.4,9)),(.11,nota(1397,.5,8)))*.45,'teclas':lambda:sec(*[(i*.105,ruido(.025,1500,6000,cae(5))*.3) for i in range(17)]),'enviar':lambda:barre(500,1500,.18)*.3,
'timbre':lambda:sum(nota(f,1.2,2,(1,.6,.4)) for f in(880,932))*.2*(1+np.sign(np.sin(T(1.2)*160)))/2,'desvanece':lambda:sec(*[(i*.09,nota(hz(96-i*2),.7,6)*.16) for i in range(12)]),
'viento':lambda:ruido(2,200,900,campana)*.3,'piano':lambda:sec((0,nota(hz(45),2.5,1.3)),(0,nota(hz(52),2.5,1.5)))*.5,'respira':lambda:ruido(1.2,500,2500,campana)*.2,
'apagon':lambda:sec((0,barre(400,30,.7,3)),(0,ruido(.4,40,400,cae(8))))*.6,'alarma':lambda:sec(*[(b*.42+i*.05,nota(2100+(i%2)*400,.05,18)*.4) for b in range(5) for i in range(6)]),
'calido':lambda:sec(*[(i*.12,nota(hz(m),1.6,2.5)) for i,m in enumerate((60,64,67,72,76))])*.2,'final':lambda:sec(*[(i*.13,nota(hz(m),1.6,2.5)) for i,m in enumerate((60,67,72,76,79))])*.35}
voz=np.zeros(N);fx=np.zeros(N);mus=np.zeros(N)
def pon(b,t,x,v=1):
    i=int(t*SR);x=x[:max(0,N-i)];b[i:i+len(x)]+=x*v
for i,e in enumerate(D['escenas']):
    w=wave.open(str(A/f'{i}.wav'));x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;pon(voz,e['t'],x)
for t,n,v in json.loads((O/'sfx.json').read_text()):pon(fx,max(0,t),FX[n](),v)
E=D['escenas'];f=lambda i,p,n=0:[w['t'] for w in E[i]['w'] if w['w'].lower().startswith(p)][n]
def tramo(a,b,ac,pat,paso,k,v,mel=12):
    y=np.zeros(N);t=a;i=0
    while t<b:
        c=ac[(i//len(pat))%len(ac)];p=pat[i%len(pat)]
        if p is not None:pon(y,t,nota(hz(c[p%len(c)]+mel+12*(p//len(c))),1.6,k),.5)
        if i%len(pat)==0:pon(y,t,nota(hz(c[0]-12),2.2,1.6),.9)
        if i%(len(pat)//2)==len(pat)//2-1 and k>4:pon(y,t,ruido(.05,3000,9000,cae(6)),.12)
        t+=paso;i+=1
    n=np.arange(N)/SR;mus[:]+=y*np.clip((n-a)/.1+.5,0,1)*np.clip((b-n)/.6,0,1)*v
C,Am,F,G,Dm,Em=[60,64,67],[57,60,64],[53,57,60],[55,59,62],[50,53,57],[52,55,59]
g1=f(1,'golpe')-.1;ya=f(4,'ya');fin=E[-1]['t']+E[-1]['d']
tramo(0,g1,[C,F,Dm,G],[0,None,2,1,3,None,2,1],.17,7,.30)
tramo(E[2]['t'],E[3]['t'],[C,Am,F,G],[0,None,2,1,3,None,2,1],.17,7,.30)
tramo(E[3]['t'],ya,[C,G,Am,F],[0,2,3,1,4,2,3,1],.14,6,.32)
tramo(E[5]['t'],f(7,'corres'),[Am,F,C,Em],[0,1,2,3,2,1],.42,2,.30)
tramo(f(7,'claro'),E[8]['t'],[Am,F],[0,None,2,None],.55,1.6,.28)
tramo(E[8]['t'],f(8,'poder')+.2,[F,G],[0,1,2,3,4,3],.2,3,.30)
tramo(f(9,'tu'),fin+.4,[C,F,Am,G],[0,None,2,1,3,None,2,1],.18,5,.30)
env=np.convolve(abs(voz[::441]),np.ones(18)/18,'same');duck=1-.45*np.clip(np.repeat(env,441)[:N]/.05,0,1);duck=np.pad(duck,(0,N-len(duck)),'edge')
m=voz/abs(voz).max()*.85+fx*.5*(.6+.4*duck)+mus*.55*duck
m=np.tanh(m*1.05);m=(m/abs(m).max()*.95*32767).astype('<i2')[:int(D['total']*SR)]
with wave.open(str(O/'mezcla.wav'),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(m.tobytes())
