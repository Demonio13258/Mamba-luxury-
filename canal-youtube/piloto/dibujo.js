// Biblioteca de dibujo: personajes, objetos y escenarios. Lienzo lógico 1920x1080.
const W=1920,H=1080,OL='#2a1712',TAU=Math.PI*2;
let g;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const pop=(a,x,d=.35)=>{x=cl((x-a)/d);return x<=0?0:x>=1?1:1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2)};
const rnd=s=>{s=Math.sin(s*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const at=(x,y,s,r,f)=>{g.save();g.translate(x,y);if(r)g.rotate(r);if(Array.isArray(s))g.scale(...s);else g.scale(s,s);f();g.restore()};
const lin=(x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const rad=(x,y,r0,r,...c)=>{const q=g.createRadialGradient(x,y,r0,x,y,r);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const P=f=>{const p=new Path2D();f(p);return p};
const ell=(x,y,a,b,r=0)=>P(p=>p.ellipse(x,y,a,b,r,0,TAU));
const rr=(x,y,w,h,r)=>P(p=>p.roundRect(x,y,w,h,r));
const poly=(...q)=>P(p=>{q.forEach((v,i)=>i?p.lineTo(...v):p.moveTo(...v));p.closePath()});
const svg=d=>new Path2D(d);
function fs(p,c,lw=8,o=OL){if(c){g.fillStyle=c;g.fill(p)}if(lw){g.strokeStyle=o;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke(p)}}
function line(p,c,lw){g.strokeStyle=c;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke(p)}
function clip(p,f){g.save();g.clip(p);f();g.restore()}
function limb(pts,w,c,lw=8){const p=P(p=>{p.moveTo(...pts[0]);pts.length==3?p.quadraticCurveTo(pts[1][0]*1.35-(pts[0][0]+pts[2][0])*.175,pts[1][1]*1.35-(pts[0][1]+pts[2][1])*.175,...pts[2]):pts.slice(1).forEach(q=>p.lineTo(...q))});
 line(p,OL,w+lw*2);line(p,c,w);g.save();g.translate(-w*.2,-w*.12);line(p,'#ffffff30',w*.22);g.restore()}
function text(s,x,y,sz,c='#fff',o={}){g.font=`${o.w||900} ${sz}px ${o.f||'Inter Display, Inter'}`;g.textAlign=o.a||'center';g.textBaseline='middle';if(o.ol){g.strokeStyle=o.oc||OL;g.lineWidth=o.ol;g.lineJoin='round';g.strokeText(s,x,y)}g.fillStyle=c;g.fillText(s,x,y)}
function blurred(b,f){g.save();g.filter=`blur(${b}px)`;f();g.restore()}
function shadow(x,y,a,b,al=.35){g.fillStyle=`rgba(40,14,10,${al})`;blurred(10,()=>g.fill(ell(x,y,a,b)))}
const superE=(a,b,n=3.1)=>P(p=>{for(let i=0;i<=72;i++){const t=i/72*TAU,c=Math.cos(t),s=Math.sin(t);p.lineTo(a*Math.sign(c)*Math.abs(c)**(2/n),b*Math.sign(s)*Math.abs(s)**(2/n))}p.closePath()});
const HEAD=superE(128,116);

// ---------- pelo ----------
const PELO={
 rulos:c=>{const q=[[-118,-60,40],[-92,-104,48],[-42,-130,52],[14,-138,54],[68,-124,50],[108,-84,44],[124,-40,30],[-128,-22,26]];
  q.forEach(([x,y,r])=>fs(ell(x,y,r,r),c,16));q.forEach(([x,y,r])=>fs(ell(x,y,r,r),c,0));
  fs(svg('M-126-30Q-128-116 0-118Q128-116 126-30Q104-72 74-50Q56-84 24-56Q-6-88-34-54Q-66-84-88-48Q-112-66-126-30Z'),c,0);
  line(svg('M-126-30Q-112-66-88-48Q-66-84-34-54Q-6-88 24-56Q56-84 74-50Q104-72 126-30'),OL,7);
  q.slice(1,6).forEach(([x,y,r])=>line(P(p=>p.arc(x,y-2,r*.55,3.6,5.6)),'#ffffff3a',7))},
 gorra:c=>{fs(svg('M-130-8Q-138-60-122-70L-104-66L-112 4Z'),'#241513',6);fs(svg('M130-8Q138-60 122-70L104-66L112 4Z'),'#241513',6);
  fs(svg('M-134-46Q-132-158 0-160Q132-158 134-46Q0-86-134-46Z'),lin(0,-160,0,-50,'#ff7d6b',c),8);line(svg('M0-160Q-10-110 0-68M-64-146Q-88-100-82-58M64-146Q88-100 82-58'),'#0003',5);
  fs(svg('M-134-46Q0-86 134-46Q172-34 176-14Q90-54 0-50Q-90-54-138-22Z'),c,8);fs(ell(0,-162,15,9),c,7)},
 calvo:c=>{fs(svg('M-126-30Q-160-20-150 26Q-140 52-118 40Z'),c,7);fs(svg('M126-30Q160-20 150 26Q140 52 118 40Z'),c,7);line(svg('M-20-114Q-6-150 22-134M4-114Q20-142 44-124'),OL,6);g.fillStyle='#ffffff66';g.fill(ell(-52,-82,28,12,-.4))},
 chongo:c=>{fs(ell(0,-150,46,42),c);line(P(p=>p.arc(0,-150,22,.4,4.6)),'#ffffff44',7);fs(svg('M-130 20Q-144-122 0-124Q144-122 130 20Q118-52 30-74Q-80-70-104-24Q-116 0-130 20Z'),c);line(svg('M-70-104Q-96-70-104-40M40-112Q92-90 108-50'),'#ffffff33',6)},
 picos:c=>fs(svg('M-130-20L-152-74L-116-82L-124-136L-72-120L-50-172L-8-128L36-176L58-124L112-144L112-88L152-76L130-20L98-56L66-38L36-66L0-42L-34-66L-66-38L-98-58Z'),c),
 afro:c=>{fs(svg('M-134 10C-200-30-170-130-116-140C-90-200 90-200 116-140C170-130 200-30 134 10Q124-50 60-58Q0-40-60-58Q-124-50-134 10Z'),c);line(svg('M-110-110Q-70-160-10-162'),'#ffffff2a',10)},
 lacio:c=>fs(svg('M-132 100Q-166-126 0-128Q166-126 132 100Q112 60 116-10Q60-40 44-82Q0-26-114-22Q-112 60-132 100Z'),c)
};
const TU={piel:'#f2b98a',som:'#d98a63',pelo:'rulos',cp:'#5a3220',top:'#f6a51f',top2:'#fff1d0',pant:'#3e6b63',zap:'#d8452e',mochila:0};
const AMIGO={piel:'#a8663f',som:'#7e4429',pelo:'gorra',cp:'#e2503f',top:'#2fa39a',top2:'#fbe3a8',pant:'#6b4a3a',zap:'#f4ead8'};
const PROFE={piel:'#f6c7a4',som:'#dc9674',pelo:'calvo',cp:'#8d8078',top:'#7d8f4c',top2:'#fff6e4',pant:'#4f3a30',zap:'#33211b',corbata:1,bigote:1};
const EXTRA=[{piel:'#e7a877',som:'#c47b51',pelo:'chongo',cp:'#2f1d1a',top:'#e86f8a',top2:'#fff',pant:'#4a5a78',zap:'#fff'},
 {piel:'#7c4a30',som:'#5a321f',pelo:'afro',cp:'#241513',top:'#f2d04d',top2:'#fff',pant:'#7a3b3b',zap:'#fff'},
 {piel:'#f8d0b0',som:'#e09f80',pelo:'picos',cp:'#d96a2a',top:'#7aa85a',top2:'#fff',pant:'#4a4038',zap:'#fff'},
 {piel:'#c98a5c',som:'#a2643c',pelo:'lacio',cp:'#3b2320',top:'#c9563c',top2:'#fff',pant:'#4c6b6b',zap:'#fff'}];

// ---------- cara ----------
// f:{ojos:normal|medio|feliz|cerrados|abiertos|brillo, ceja:[ang,alto], boca, habla:0..1, x,y mirada -1..1, rubor, sudor}
function head(c,f,t){
 const lx=(f.x||0),ly=(f.y||0);
 fs(ell(-126+lx*-14,18,20,27),c.piel,7);fs(ell(126+lx*-14,18,20,27),c.piel,7);
 fs(HEAD,c.piel,9);
 clip(HEAD,()=>{g.fillStyle=lin(-40,-110,60,130,'#ffffff40','#ffffff00',c.som+'cc');g.fillRect(-140,-130,280,260);
  g.fillStyle=c.som+'70';g.fill(P(p=>{p.ellipse(0,0,150,140,0,0,TAU);p.ellipse(-16,-20,134,124,0,0,TAU,true)}));
  if(f.rubor!==0){g.fillStyle='#f0604c55';blurred(6,()=>{g.fill(ell(-76+lx*34,44+ly*12,26,16));g.fill(ell(76+lx*34,44+ly*12,26,16))})}});
 at(lx*36,ly*16+6,[1-Math.abs(lx)*.12,1],0,()=>{
  const bl=(t*1.0+(c.top.length+c.top.charCodeAt(2))*.37)%3.4<.13;let e=f.ojos||'normal';if(bl&&e!='feliz')e='cerrados';
  const big=e=='abiertos'?1.22:1;
  for(const s of[-1,1]){at(s*50,-2,1,0,()=>{
   if(e=='cerrados'){line(svg('M-24 2Q0 18 24 2'),OL,8);return}
   if(e=='feliz'){line(svg('M-24 10Q0-26 24 10'),OL,9);return}
   const E=ell(0,0,27*big,34*big);fs(E,'#fffdf6',6);
   clip(E,()=>{const px=lx*9,py=ly*10+2,r=e=='abiertos'?11:e=='brillo'?23:18;fs(ell(px,py,r*.9,r),'#3a1d14',0);
    g.fillStyle='#a8622f';g.fill(ell(px,py+r*.45,r*.55,r*.38));g.fillStyle='#fff';g.fill(ell(px-r*.35,py-r*.4,r*.32,r*.36));if(e=='brillo')g.fill(ell(px+8,py+9,5,5));
    if(e=='medio'){g.fillStyle=c.piel;g.fillRect(-40,-50,80,48);g.fillStyle=OL;g.fillRect(-40,-6,80,8)}});
   if(e=='medio')line(E,OL,6)});
  }
  line(svg('M-6 26Q4 34 10 26'),c.som,6);
  at(0,62,1,0,()=>{const b=f.boca||'sonrisa',m=f.habla||0;
   if(c.bigote)fs(svg('M0-22C-20-40-62-22-66 0C-42 4-16 4 0-8C16 4 42 4 66 0C62-22 20-40 0-22Z'),'#8d8078',6);
   if(m>.12||b=='grito'){const k=b=='grito'?1.5:m;const M=svg(`M-26-4Q0-12 26-4Q30 ${14+30*k} 0 ${18+32*k}Q-30 ${14+30*k}-26-4Z`);fs(M,'#6d1f1c',7);clip(M,()=>{g.fillStyle='#ef7466';g.fill(ell(0,24+30*k,22,16));g.fillStyle='#fff';g.fillRect(-20,-10,40,9)})}
   else if(b=='risa'){const M=svg('M-40-8Q0 4 40-8Q36 40 0 42Q-36 40-40-8Z');fs(M,'#6d1f1c',7);clip(M,()=>{g.fillStyle='#fff';g.fillRect(-40,-12,80,16);g.fillStyle='#ef7466';g.fill(ell(0,42,24,14))})}
   else if(b=='nervios'){const M=rr(-32,-8,64,24,10);fs(M,'#fff',7);line(svg('M-32 4H32M-14-8V16M2-8V16M18-8V16'),OL,3.5)}
   else line(svg({sonrisa:'M-24-2Q0 22 24-2',seria:'M-20 4H20',triste:'M-24 14Q0-10 24 14',picara:'M-20 6Q12 16 32-8',o:'M-9 4A9 11 0 1 0 9 4A9 11 0 1 0-9 4'}[b]),OL,8)})});
 g.save();g.translate(lx*7,0);PELO[c.pelo](c.cp);g.restore();
 at(lx*36,ly*16+6,[1-Math.abs(lx)*.12,1],0,()=>{const[a,h]=f.ceja||[0,0],big=f.ojos=='abiertos'?1.15:1;for(const s of[-1,1])at(s*52,-52*big-h*.7,1,-s*a,()=>line(svg('M-24 5Q0-9 24 5'),c.pelo=='calvo'?'#6b5f58':'#2a1512',12))});
 if(f.sudor)for(const[i,x,y]of[[0,-112,-20],[1,104,-44],[2,96,30]]){const k=(t*.9+i*.35)%1;g.globalAlpha=1-k*k;at(x,y+k*52,1,0,()=>{fs(svg('M0-18Q15 4 0 12Q-15 4 0-18Z'),'#9fe0ee',5)});g.globalAlpha=1}
}
function mano(x,y,r,c,tipo){at(x,y,1,r,()=>{fs(ell(0,8,21,22),c.piel,7);if(tipo=='punto')limb([[4,20],[6,50]],13,c.piel,6);if(tipo=='abierta')for(const a of[-.6,-.1,.4])at(0,8,1,a,()=>limb([[0,16],[0,36]],12,c.piel,6));if(tipo=='abierta')fs(ell(0,12,18,17),c.piel,0);fs(ell(-17,3,8,13,.5),c.piel,6);if(tipo=='pulgar')limb([[-8,-6],[-8,-34]],14,c.piel,6)})}
function ik(s,h,L=74,dir=1){const dx=h[0]-s[0],dy=h[1]-s[1],d=Math.min(Math.hypot(dx,dy),2*L-1)||1,k=Math.sqrt(L*L-d*d/4),ux=dx/Math.hypot(dx,dy),uy=dy/Math.hypot(dx,dy),e=[s[0]+ux*d,s[1]+uy*d];return[s,[(s[0]+e[0])/2-uy*k*dir,(s[1]+e[1])/2+ux*k*dir],e]}
// o:{x,y,s,flip,f,li:[x,y],ld:[x,y] manos relativas a la pelvis; paso; mi,md tipo mano; mochila; inclina; sinPiernas; cabeza}
function persona(c,o,t){at(o.x,o.y,[(o.flip?-1:1)*(o.s||1),(o.s||1)],0,()=>{
 const ph=o.paso,run=ph!=null,br=Math.sin(t*2.6+(o.x||0))*2.5,bob=run?-Math.abs(Math.sin(ph))*16:0;
 if(!o.sinSombra&&!o.sinPiernas)shadow(0,2,110,18);
 if(!o.sinPiernas)for(const s of[-1,1]){const k=run?Math.sin(ph+(s>0?Math.PI:0)):0,l=run?Math.max(0,Math.cos(ph+(s>0?Math.PI:0))):0,fx=s*30+k*58,fy=-12-l*30;
  limb([[s*30,-100+bob],[s*32+k*34+l*14,-56-l*10+bob/2],[fx,fy]],36,c.pant);fs(svg(`M${fx-24} ${fy+14}Q${fx-28} ${fy-16} ${fx} ${fy-14}Q${fx+38} ${fy-10} ${fx+36} ${fy+14}Z`),c.zap,7)}
 g.translate(0,bob);if(o.inclina){g.translate(0,-95);g.rotate(o.inclina);g.translate(0,95)}
 if(o.mochila){fs(rr(-92,-232,184,140,38),'#4f8a4a',8);}
 const sh=[[-62,-206+br],[62,-206+br]],li=o.li||[-88,-96],ld=o.ld||[88,-96];
 const arm=(s,h,tp,d)=>{const q=ik(s,h,70,d);limb(q,34,c.top);const a=Math.atan2(q[2][1]-q[1][1],q[2][0]-q[1][0])-Math.PI/2;at(q[2][0],q[2][1],1,a,()=>fs(rr(-21,-12,42,15,6),c.top2,6));mano(q[2][0],q[2][1],a,c,tp)};
 if(o.atras)arm(sh[0],li,o.mi,1);
 const B=svg(`M-66-226Q0-250 66-226Q86-150 82-92Q0-76-82-92Q-86-150-66-226Z`);g.save();g.translate(0,br);fs(B,c.top,9);
 clip(B,()=>{g.fillStyle=lin(-70,0,90,0,'#ffffff38','#fff0','#4a140a55');g.fillRect(-100,-260,200,200);
  if(c.corbata){fs(poly([-34,-240],[34,-240],[0,-130]),c.top2,6);fs(poly([-11,-228],[11,-228],[16,-160],[0,-136],[-16,-160]),'#a83232',5);for(const y of[-120,-100]){g.fillStyle=OL;g.fill(ell(0,y,5,5))}}
  else{fs(poly([-30,-250],[30,-250],[14,-196],[-14,-196]),c.top2,5);line(svg('M0-196V-80'),OL,5);if(c===TU){g.fillStyle=c.top2;g.fillRect(-100,-150,200,20);line(svg('M-100-150H100M-100-130H100'),OL,4)}line(svg('M-60-112Q-44-126-28-112M60-112Q44-126 28-112'),OL,5)}});
 line(B,OL,9);g.restore();
 if(o.mochila)for(const s of[-1,1])limb([[s*48,-228+br],[s*54,-180],[s*50,-128]],14,'#69a862',5);
 if(!o.atras)arm(sh[0],li,o.mi,1);
 arm(sh[1],ld,o.md,-1);
 if(o.antes)o.antes();
 at(0,-338+br*1.5,1,o.cabeza||0,()=>head(c,o.f||{},t));
 if(o.encima)o.encima();
})}
// ---------- avestruz ----------
function avestruz(o,t){at(o.x,o.y,[(o.flip?-1:1)*(o.s||1),o.s||1],0,()=>{const n=Math.sin(t*3)*8,ph=o.paso;
 shadow(0,4,150,22);
 for(const s of[-1,1]){const k=ph!=null?Math.sin(ph+(s>0?Math.PI:0))*50:0;limb([[s*34,-200],[s*34+26+k*.4,-110],[s*34+k,-8]],16,'#e9a08a');limb([[s*34+k-6,-4],[s*34+k+36,-2]],14,'#e9a08a',6)}
 for(let i=0;i<5;i++)at(-150,-300,1,-.5+i*.28+Math.sin(t*4+i)*.04,()=>fs(ell(-50,0,72,24),'#fff4e4',7));
 const N=[[92,-300],[190,-360],[128+n,-560]];limb(N,40,'#f0b49e');
 const B=ell(-20,-270,150,104,-.08);fs(B,'#4a332c',9);clip(B,()=>{g.fillStyle=lin(0,-380,0,-170,'#8a665466','#fff0','#1a0c0a88');g.fillRect(-200,-400,400,300);for(let i=0;i<26;i++)line(P(p=>p.arc(-140+(i%9)*32+(i/9|0)*12,-330+(i/9|0)*46,17,.4,2.7)),'#7d5d4f',6)});line(B,OL,9);
 for(const[x,y]of[[96,-338],[116,-314],[104,-290]])fs(ell(x,y,30,20),'#fff4e4',7);
 // mochila
 fs(svg('M-128-330Q-124-440-34-440Q56-440 58-330L52-250Q-34-232-122-250Z'),'#4f8a4a',9);g.fillStyle='#ffffff26';g.fill(ell(-70,-400,34,20,-.5));
 fs(rr(-92,-326,108,66,16),'#69a862',7);line(svg('M-92-304H16'),OL,5);fs(rr(-46,-310,16,24,6),'#f6a51f',5);line(svg('M-64-440Q-34-478-4-440'),OL,15);line(svg('M-64-440Q-34-478-4-440'),'#69a862',5);
 limb([[50,-400],[106,-330],[56,-262]],15,'#69a862',6);
 at(130+n,-590,1,(o.giro||0)+Math.sin(t*2)*.05,()=>cabezaAv(o,t))})}
function cabezaAv(o,t){for(let i=-2;i<3;i++)limb([[i*10,-54],[i*17,-92-(i==0)*12]],8,'#4a332c',5);
 fs(ell(0,0,70,62),'#f0b49e',9);clip(ell(0,0,70,62),()=>{g.fillStyle=lin(0,-60,0,66,'#ffffff50','#fff0','#b5523a77');g.fillRect(-90,-80,180,170)});
 const op=o.pico||0;fs(svg(`M22 ${22}Q90 ${26+op*10} 128 ${40+op*34}Q70 ${62+op*30} 18 48Z`),'#e07f1d',7);fs(svg('M18 4Q100 0 138 34Q80 42 18 38Z'),'#ffac38',8);g.fillStyle=OL;g.fill(ell(78,16,6,4));
 for(const[x,k]of[[-14,1],[38,.86]]){const gu=x<0?o.guino:0;if(gu>.5){line(svg(`M${x-26}-14Q${x} 8 ${x+26}-14`),OL,9);line(svg(`M${x-24}-10L${x-36} 0M${x}-3V12M${x+22}-10L${x+34} 0`),OL,6);continue}
  const E=ell(x,-22,29*k,34*k);fs(E,'#fffdf6',7);g.fillStyle='#2a1712';g.fill(ell(x+7,-20,16*k,19*k));g.fillStyle='#fff';g.fill(ell(x+1,-29,6,7));clip(E,()=>{g.fillStyle='#f0b49e';g.fillRect(x-40,-70,80,o.ojos=='abiertos'?0:34)});line(svg(`M${x-26}-46L${x-38}-60M${x-8}-56L${x-12}-72M${x+14}-54L${x+20}-70`),OL,6)}}
function perro(o,t){at(o.x,o.y,o.s||1,0,()=>{shadow(0,2,150,20);const w=Math.sin(t*14)*.4;at(-104,-90,1,-.6+w,()=>limb([[0,0],[-30,-34],[-44,-74]],24,'#e9b25c'));
 fs(svg('M-116-10Q-140-150-10-190Q100-180 96-8Z'),'#e9b25c',9);fs(ell(30,-84,46,64),'#fff1d6',0);for(const x of[10,74])limb([[x,-100],[x,-16]],34,'#e9b25c');fs(ell(-76,-22,56,28),'#e9b25c',8);for(const x of[14,78])fs(ell(x+4,-10,26,16),'#fff1d6',7);
 fs(rr(-26,-196,96,20,10),'#d8452e',7);fs(ell(24,-170,14,14),'#ffd257',6);
 at(24,-262,1,Math.sin(t*3)*.06,()=>{fs(superE(100,82,2.6),'#e9b25c',9);fs(svg('M-88-54Q-150-40-138 40Q-122 74-98 44Q-84 0-64-60Z'),'#a8662c',8);fs(svg('M88-54Q150-40 138 40Q122 74 98 44Q84 0 64-60Z'),'#a8662c',8);
  fs(ell(0,32,56,40),'#fff1d6',0);for(const s of[-1,1]){fs(ell(s*36,-14,15,19),'#2a1712',0);g.fillStyle='#fff';g.fill(ell(s*36-4,-21,5,6));line(svg(`M${s*36-16}-46Q${s*36}-58 ${s*36+16}-46`),OL,8)}
  fs(ell(0,14,18,13),'#2a1712',0);const m=o.habla||0;if(m>.1)fs(svg(`M-22 38Q0 44 22 38Q22 ${44+34*m} 0 ${48+36*m}Q-22 ${44+34*m}-22 38Z`),'#c43f38',7);else line(svg('M-24 38Q-12 52 0 38Q12 52 24 38'),OL,7)})})}
function globo(x,y,w,h,s,f,cola=[-60,60]){if(s<=0)return;at(x,y,s,0,()=>{const p=P(p=>{p.roundRect(-w/2,-h/2,w,h,46)});const q=poly([cola[0]*.3-26,h/2-14],[cola[0],h/2+cola[1]],[cola[0]*.3+30,h/2-14]);fs(q,'#fffaf0',9);fs(p,'#fffaf0',9);fs(q,'#fffaf0',0);f()})}
function billete(x,y,r,s=1){at(x,y,s,r,()=>{fs(rr(-120,-56,240,112,10),lin(-120,0,120,0,'#c98bc0','#e9b0cf','#b77cc0'),7);line(rr(-106,-43,212,86,6),'#7c437f88',4);fs(ell(-46,0,30,34),'#f7dbea',4,'#7c437f');line(svg('M-60 18Q-46-4-32 18M-46-16A9 9 0 1 0-45-16'),'#7c437f',5);text('500',50,0,48,'#6b3270')})}

// ---------- escenarios (cacheados) ----------
function madera(y,h,a,b){g.fillStyle=lin(0,y,0,y+h,a,b);g.fillRect(0,y,W,h);for(let r=0,yy=y;r<7;r++){const hh=h*(.07+r*.026)*1.02;line(P(p=>{p.moveTo(0,yy);p.lineTo(W,yy)}),'#5a2a1444',3);for(let i=-3;i<14;i++){const x=i*190+(r%2)*95,k=(yy-y)/h;line(P(p=>{p.moveTo(960+(x-960)*(1+k*.5),yy);p.lineTo(960+(x-960)*(1+(k+hh/h)*.5),yy+hh)}),'#5a2a1433',3)}yy+=hh}}
function arbol(x,y,s,c='#5f9a3f',c2='#8cc152'){at(x,y,s,0,()=>{g.fillStyle='#7a4a2c';g.fill(poly([-18,0],[18,0],[12,-160],[-12,-160]));for(const[a,b,r]of[[-60,-190,70],[60,-190,70],[0,-250,86],[0,-170,70]]){g.fillStyle=rad(a-r*.3,b-r*.4,4,r*1.3,c2,c,'#33602f');g.fill(ell(a,b,r,r))}})}
function cielo(a,b,c){g.fillStyle=lin(0,0,0,H*.75,a,b,c);g.fillRect(0,0,W,H)}
function nube(x,y,s){at(x,y,s,0,()=>{for(const[a,b,r]of[[-70,0,46],[0,-26,66],[74,0,50],[20,12,50],[-30,14,46]]){g.fillStyle=rad(a-10,b-20,4,r,'#fff','#fff','#f4e4d8');g.fill(ell(a,b,r,r))}})}
function pasto(y,a='#8fc54a',b='#4d8a2f'){g.fillStyle=lin(0,y,0,H,a,b);g.fillRect(0,y,W,H-y);for(let i=0;i<900;i++){const k=rnd(i+3),yy=y+k*k*(H-y)+6,x=rnd(i*7)*W,s=6+k*22;line(P(p=>{p.moveTo(x,yy);p.quadraticCurveTo(x+2,yy-s*.6,x+(rnd(i)-.5)*s,yy-s)}),rnd(i+9)>.5?'#b8dc6a66':'#3a702a66',2+k*2)}for(let i=0;i<46;i++){const k=rnd(i*3.3),x=rnd(i*5.1)*W,yy=y+30+k*(H-y);g.fillStyle='#fff8e0';g.fill(ell(x,yy,4+k*5,3+k*4));g.fillStyle='#ffb92e';g.fill(ell(x,yy,2+k*2,2+k*2))}}
function sol(x,y,r,c='255,214,130',a=.75){g.save();g.globalCompositeOperation='screen';g.fillStyle=rad(x,y,0,r,`rgba(${c},${a})`,`rgba(${c},0)`);g.fillRect(0,0,W,H);g.restore()}
function ventana(x,y,w,h,noche){g.save();g.shadowColor='#3008';g.shadowBlur=24;g.shadowOffsetY=10;g.fillStyle='#fff4dd';g.fillRect(x-18,y-18,w+36,h+36);g.restore();clip(rr(x,y,w,h,4),()=>{g.fillStyle=noche?lin(0,y,0,y+h,'#101b48','#35448a'):lin(0,y,0,y+h,'#7cc7e8','#e9f3d8');g.fillRect(x,y,w,h);
  if(noche){for(let i=0;i<30;i++){g.fillStyle='#fff';g.globalAlpha=rnd(i);g.fill(ell(x+rnd(i*2)*w,y+rnd(i*3)*h,2.5,2.5))}g.globalAlpha=1;g.fillStyle='#fff3c8';g.fill(ell(x+w*.68,y+h*.3,44,44));g.fillStyle='#e9d59a';g.fill(ell(x+w*.68+12,y+h*.3-8,9,9));g.fill(ell(x+w*.68-14,y+h*.3+14,7,7))}
  else{nube(x+w*.3,y+h*.25,.6);g.fillStyle='#7fb065';g.fill(ell(x+w*.2,y+h*1.1,w*.6,h*.4));arbol(x+w*.8,y+h*1.02,.75);arbol(x+w*.12,y+h*1.05,.6,'#d98a2f','#ffc95a')}});
 g.fillStyle='#fff4dd';g.fillRect(x+w/2-7,y,14,h);g.fillRect(x,y+h*.45,w,12);g.fillStyle=lin(0,y+h+18,0,y+h+44,'#fff7e6','#d8b890');g.fillRect(x-34,y+h+16,w+68,24)}
function pared(a,b,z1,z2,y=700){g.fillStyle=lin(0,0,0,y,a,b);g.fillRect(0,0,W,y);g.fillStyle=lin(0,y-190,0,y,z1,z2);g.fillRect(0,y-190,W,190);for(let x=0;x<W;x+=74)line(svg(`M${x} ${y-180}V${y}`),'#00000018',4);g.fillStyle='#fff1d8';g.fillRect(0,y-202,W,16);g.fillRect(0,y-20,W,24);g.fillStyle='#0002';g.fillRect(0,y-186,W,6)}
const BG={
 salon(){pared('#f3cf8a','#f0b96c','#4fa095','#38786f');ventana(110,110,400,300);
  g.save();g.shadowColor='#3009';g.shadowBlur=26;g.shadowOffsetY=12;g.fillStyle='#a5673a';g.fillRect(640,90,690,370);g.restore();g.fillStyle=lin(640,90,1330,460,'#2f6b52','#24523f');g.fillRect(660,110,650,330);
  g.globalAlpha=.8;text('HISTORIA',850,175,54,'#eaf4e4',{f:'Inter'});line(svg('M730 215H970M730 270H1100M730 310H1040M730 350H1120'),'#eaf4e499',5);line(svg('M1180 330L1230 220L1280 330ZM1130 330H1300'),'#ffe08a',5);g.globalAlpha=1;g.fillStyle='#c98b52';g.fillRect(640,455,690,18);
  g.fillStyle='#fff';g.fillRect(700,446,44,12);g.fillStyle='#e2503f';g.fillRect(1210,440,66,17);madera(700,380,'#d99a5a','#a4602f');
  g.save();g.globalCompositeOperation='screen';g.fillStyle=lin(300,400,700,1000,'#ffd98a88','#ffd98a00');g.fill(poly([110,400],[510,400],[1060,1080],[420,1080]));g.restore();sol(300,240,900)},
 pasillo(){pared('#f6dcae','#eec184','#e9a95f','#cc8242',720);for(let i=0;i<13;i++){const x=-20+i*154,c=['#d9583f','#e07a3a'][i%2];g.fillStyle=lin(x,0,x+146,0,c,'#ffffff30',c);g.fillStyle=c;g.fillRect(x,220,146,490);g.fillStyle=lin(x,0,x+146,0,'#ffffff44','#fff0','#50100033');g.fillRect(x,220,146,490);line(rr(x+4,224,138,482,8),'#7a2a1c',5);for(let k=0;k<4;k++)line(svg(`M${x+38} ${262+k*17}H${x+108}`),'#7a2a1c99',6);g.fillStyle='#ffe0a0';g.fill(rr(x+112,440,14,52,6));}
  g.fillStyle='#0003';g.fillRect(0,706,W,14);g.fillStyle=lin(0,720,0,H,'#f2ddb8','#c99f6c');g.fillRect(0,720,W,360);for(let i=-9;i<20;i++)line(P(p=>{p.moveTo(960+(i*180-900)*.8,720);p.lineTo(960+(i*180-900)*1.9,H)}),'#8a5a3044',4);for(const y of[760,820,910,1030])line(svg(`M0 ${y}H${W}`),'#8a5a3044',4);
  g.save();g.globalCompositeOperation='screen';for(const x of[200,820,1440]){g.fillStyle=lin(x,720,x+100,H,'#ffe6a899','#ffe6a800');g.fill(poly([x,720],[x+240,720],[x+420,H],[x+60,H]))}g.restore();sol(1500,60,1100,'255,220,150',.55)},
 patio(){cielo('#58b7e0','#a6dcea','#fff0cc');nube(300,170,1.3);nube(1250,120,1);nube(1700,260,.8);g.fillStyle='#8dbb78';g.fill(ell(300,720,700,210));g.fillStyle='#79ab66';g.fill(ell(1500,740,800,190));
  g.fillStyle=lin(0,250,0,660,'#f4a866','#dc7f47');g.fillRect(620,280,760,380);g.fillStyle='#b3472f';g.fill(poly([580,290],[1000,150],[1420,290]));g.fillStyle='#fff3d6';g.fill(ell(1000,232,36,36));line(svg('M1000 232V210M1000 232L1014 240'),'#5a2a14',5);for(let r=0;r<2;r++)for(let i=0;i<6;i++)if(!(r&&(i==2||i==3))){g.fillStyle='#fff3d6';g.fillRect(660+i*118,320+r*160,86,104);g.fillStyle=lin(0,320+r*160,0,424+r*160,'#6db6cf','#c8e8e4');g.fillRect(668+i*118,328+r*160,70,88)}g.fillStyle='#8a4a2a';g.fillRect(912,500,176,160);line(svg('M1000 500V660'),'#5a2a14',6);
  pasto(650);g.fillStyle=lin(0,650,0,H,'#f0d6a4','#d6ab70');g.fill(svg('M920 652H1080Q1140 820 1500 1080H480Q880 820 920 652Z'));arbol(330,730,1.5);arbol(1640,740,1.7,'#d98a2f','#ffc95a');arbol(90,700,1);sol(1500,50,1200)},
 alberca(){cielo('#3fa9dd','#9adcee','#fff2d2');nube(1500,150,1.2);nube(240,220,.9);for(let i=0;i<9;i++)arbol(i*240,640,1.1+rnd(i)*.4,'#4a8f4a','#83bf5a');
  g.fillStyle=lin(0,190,0,640,'#fffaf0','#f0d9b8');g.fillRect(480,250,1000,390);g.fillStyle='#fffaf0';g.fillRect(620,110,560,150);g.fillStyle='#c96a3c';g.fillRect(450,235,1060,26);g.fillRect(590,92,620,24);for(const[x,y,w,h]of[[530,310,250,200],[840,310,280,330],[1180,310,250,200],[680,140,180,100],[940,140,180,100]]){g.fillStyle=lin(x,y,x+w,y+h,'#7cc4d8','#e2f4ea','#74b4cc');g.fillRect(x,y,w,h);line(rr(x,y,w,h,2),'#b98a5a',8)}
  pasto(630,'#a2cf5a','#5f9a3a');g.fillStyle='#f4e2c0';g.fill(ell(960,900,900,250));g.fillStyle=lin(0,700,0,1080,'#6fe0e8','#1c9cc4');g.fill(ell(960,900,820,205));for(let i=0;i<34;i++){const x=300+rnd(i*3)*1320,y=770+rnd(i*5)*270;line(svg(`M${x} ${y}q30-14 60 0t60 0`),'#ffffff77',5)}sol(300,60,1100)},
 jardin(){cielo('#58b7e0','#a6dcea','#fff0cc');nube(500,160,1.2);arbol(200,620,1.8);arbol(1750,620,1.6,'#d98a2f','#ffc95a');for(let i=0;i<22;i++){const x=i*92-20;g.fillStyle=lin(x,0,x+82,0,'#fbe6c0','#e0b880');g.fill(poly([x,400],[x+41,360],[x+82,400],[x+82,680],[x,680]))}g.fillStyle='#d6a868';g.fillRect(0,460,W,26);g.fillRect(0,590,W,26);pasto(660);
  shadow(1400,850,300,40);g.fillStyle=lin(1180,0,1620,0,'#e2664a','#b8432e');g.fillRect(1190,560,420,290);for(let i=1;i<6;i++)line(svg(`M1190 ${560+i*48}H1610`),'#7a2a1c55',5);g.fillStyle='#5a3a2a';g.fill(poly([1140,580],[1400,390],[1660,580],[1660,620],[1400,440],[1140,620]));g.fillStyle='#2a1510';g.fill(svg('M1300 850V710Q1400 600 1500 710V850Z'));g.fillStyle='#fff3d6';g.fill(rr(1320,570,160,48,10));text('FIRULAIS',1400,595,30,'#7a2a1c');sol(300,60,1000)},
 estadio(){g.fillStyle=lin(0,0,0,700,'#1c2350','#5a4a8a','#d98a6a');g.fillRect(0,0,W,H);g.fillStyle=lin(0,240,0,690,'#4a3a5c','#7a4a50');g.fill(svg('M0 200Q960 330 1920 200V700H0Z'));for(let i=0;i<2600;i++){const x=rnd(i)*W,k=rnd(i*3+1),y0=200+130*(1-Math.pow((x-960)/960,2));g.fillStyle=['#f6a51f','#e2503f','#fff1d0','#2fa39a','#f2b98a'][i%5];g.globalAlpha=.55+k*.4;const y=y0+20+k*(610-y0);g.fill(ell(x,y,5+k*4,7+k*5))}g.globalAlpha=1;g.fillStyle='#fff1d0';g.fillRect(0,630,W,70);for(let i=0;i<9;i++)text(['¡GOL!','MÉXICO','★★★'][i%3],110+i*220,666,42,['#d8452e','#2f7a52','#e08a1f'][i%3]);
  for(let i=0;i<10;i++){g.fillStyle=lin(0,700,0,H,...(i%2?['#6fb24a','#438a35']:['#82c456','#549a3e']));const a=(i-5)*260,b=(i-4)*260;g.fill(poly([960+a*.8,700],[960+b*.8,700],[960+b*1.7,H],[960+a*1.7,H]))}line(svg('M0 760H1920'),'#ffffffcc',8);for(const x of[260,1660]){sol(x,90,620,'255,244,214',.95);for(let i=0;i<8;i++){g.fillStyle='#fff';g.fill(ell(x-66+(i%4)*44,66+(i/4|0)*44,17,17))}}},
 ciudad(){g.fillStyle=lin(0,0,0,800,'#2a1d4e','#7a3f6e','#f0905a');g.fillRect(0,0,W,H);for(let i=0;i<15;i++){const x=i*140-40,h=260+rnd(i*4)*380;g.fillStyle=lin(0,800-h,0,800,'#3d2a55','#6a3b58');g.fillRect(x,800-h,128,h+280);for(let a=0;a<4;a++)for(let b=0;b<h/50;b++)if(rnd(i*31+a*7+b*3)>.45){g.fillStyle='#ffd880';g.fillRect(x+14+a*28,820-h+b*50,16,26)}}g.fillStyle=lin(0,790,0,H,'#c8473a','#7a2230');g.fillRect(0,790,W,290);for(let i=0;i<26;i++)sol(rnd(i*2)*W,rnd(i*5)*760,30+rnd(i)*80,['255,200,110','255,130,110','150,230,220'][i%3],.35)},
 bano(){g.fillStyle=lin(0,0,0,H,'#8ec4b8','#5b968e');g.fillRect(0,0,W,H);for(let x=0;x<W;x+=120)for(let y=0;y<H;y+=120){g.fillStyle=`rgba(255,255,255,${.05+rnd(x+y*3)*.12})`;g.fill(rr(x+4,y+4,112,112,8))}g.save();g.shadowColor='#1338';g.shadowBlur=40;g.shadowOffsetY=14;g.fillStyle='#e0a556';g.fill(rr(500,50,920,800,60));g.restore();g.fillStyle=lin(540,90,1380,810,'#cfeae4','#9fcfca','#d8efe6');g.fill(rr(540,90,840,720,36));g.fillStyle='#fff6e4';g.fillRect(0,900,W,180);g.fillStyle=lin(0,900,0,940,'#0003','#0000');g.fillRect(0,900,W,40);sol(960,0,900,'255,236,190',.5)},
 cuarto(){pared('#2b3566','#384680','#28305c','#1f264c');ventana(1240,90,430,350,1);madera(700,380,'#3b3560','#231f42');
  g.fillStyle='#46528e';g.fillRect(180,120,190,250);g.fillStyle='#c86a4a';g.fill(ell(275,230,60,60));text('ROCK',275,325,44,'#e8d9b8');g.fillStyle='#5a4a72';g.fillRect(460,300,380,20);['#7a5aa0','#a0556a','#4a8a90','#c08a4a','#5a6ab0','#8a5a5a'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(480+i*36,200+(i%3)*14,30,100-(i%3)*14)});g.fillStyle='#4c8a62';g.fill(ell(770,250,44,40));g.fillStyle='#a8623f';g.fillRect(740,268,60,34);
  g.fillStyle='#4a3458';g.fill(rr(340,420,1240,420,40));g.fillStyle=lin(0,640,0,1080,'#5a78b8','#35488a');g.fill(rr(300,640,1320,440,60));for(let i=0;i<8;i++)line(svg(`M${360+i*165} 660V1080`),'#ffffff14',22);
  g.save();g.globalCompositeOperation='screen';g.fillStyle=lin(1400,400,700,1080,'#8aa4ff55','#8aa4ff00');g.fill(poly([1240,440],[1670,440],[1300,1080],[400,1080]));g.restore()},
 rayos(){g.fillStyle=rad(960,540,50,1100,'#ffe27a','#f6a51f','#d8452e');g.fillRect(0,0,W,H);g.fillStyle='#fff6';for(let i=0;i<18;i++){const a=i/18*TAU,b=a+.17;g.fill(poly([960,540],[960+1400*Math.cos(a),540+1400*Math.sin(a)],[960+1400*Math.cos(b),540+1400*Math.sin(b)]))}},
 tela(){g.fillStyle=lin(0,0,W,H,'#f6d9a4','#e89a58');g.fillRect(0,0,W,H);for(let i=0;i<18;i++){g.fillStyle=['#fff3','#f9c84a55','#7fb06555'][i%3];blurred(24,()=>g.fill(ell(rnd(i)*W,rnd(i*4)*H*.7,60+rnd(i*2)*130,60+rnd(i*2)*130)))}}
};
const cache={};
function fondo(k,b=0){const id=k+b;if(!cache[id]){const c=document.createElement('canvas');c.width=W*1.25;c.height=H*1.25;const old=g;g=c.getContext('2d');g.scale(1.25,1.25);BG[k]();if(b){const d=document.createElement('canvas');d.width=c.width;d.height=c.height;const q=d.getContext('2d');q.filter=`blur(${b}px)`;q.drawImage(c,-b*2,-b*2,c.width+b*4,c.height+b*4);cache[id]=d}else cache[id]=c;g=old}
 g.drawImage(cache[id],0,0,W,H)}
function pupitre(x,y,s=1){at(x,y,s,0,()=>{limb([[-120,20],[-130,190]],14,'#8a9aa0',6);limb([[120,20],[130,190]],14,'#8a9aa0',6);fs(rr(-170,-14,340,40,12),lin(0,-14,0,26,'#f0b877','#c47c42'),8);fs(rr(-140,26,280,60,10),'#b06a36',7)})}
function puerta(k){// k 0 cerrada..1 abierta
 const x=1480,y=170,w=290,h=540;fs(rr(x-22,y-22,w+44,h+24,8),'#8a4a2a',8);fs(rr(x,y,w,h,2),lin(x,0,x+w,0,'#fff3c4','#ffd98a'),6);const ww=w*(1-k*.86);fs(poly([x+w,y],[x+w-ww,y-k*26],[x+w-ww,y+h+k*30],[x+w,y+h]),lin(x,0,x+w,0,'#d2793f','#a9572b'),8);if(k<.5){fs(rr(x+60,y+60,170*(1-k),150,8),'#bfe4e4',7);fs(ell(x+40,y+300,15,15),'#ffd257',6)}}
