// Montaje: lista de planos sincronizados con las palabras de la narración.
let D,SH=[],SFX=[];
const nz=s=>s.normalize('NFD').replace(/[^a-zA-Z0-9]/g,'').toLowerCase();
function cue(i,w,n=0){const q=D.escenas[i].w.filter(x=>nz(x.w)==nz(w));if(!q[n])throw Error(`cue ${i} ${w} ${n}: `+D.escenas[i].w.map(x=>x.w));return q[n].t}
const ini=i=>D.escenas[i].t;
let HAB=[];                                   // tramos en que habla un personaje
const di=(i,a,na,b,nb)=>{const e=D.escenas[i].w.filter(x=>nz(x.w)==nz(b))[nb||0];HAB.push([cue(i,a,na),e.t+e.d])};
function boca(t){if(!HAB.some(([a,b])=>t>=a&&t<=b))return 0;for(const e of D.escenas)for(const w of e.w)if(t>=w.t&&t<=w.t+w.d)return .35+.65*Math.abs(Math.sin((t-w.t)*17));return 0}
function cam(z,cx,cy,f,r=0){if(!r&&z>=1){cx=cl(cx,W/2/z,W-W/2/z);cy=cl(cy,H/2/z,H-H/2/z)}g.save();g.translate(W/2,H/2);g.scale(z,z);g.rotate(r);g.translate(-cx,-cy);f();g.restore()}
const plano=(t,f)=>SH.push({t,f}), son=(t,n,v=1)=>SFX.push([t,n,v]);
// capa: fondo con paralaje + personajes
function toma(bg,b,z0,z1,cx,cy,k,f,dx=0){const z=lerp(z0,z1,k*k*(3-2*k)*.6+k*.4),x=cx+dx*k;cam(1+(z-1)*.7,960+(x-960)*.8,540+(cy-540)*.8,()=>fondo(bg,b));cam(z,x,cy,f)}
function vineta(a=.3,c='50,16,8'){g.fillStyle=rad(960,520,560,1220,`rgba(${c},0)`,`rgba(${c},${a})`);g.fillRect(0,0,W,H)}
function polvo(t,c='#fff2c8'){for(let i=0;i<26;i++){const x=(rnd(i)*W+t*14*(1+rnd(i*2)))%W,y=(rnd(i*3)*H+Math.sin(t*.7+i)*26-t*8+H*9)%H;g.globalAlpha=.25+.3*Math.sin(t+i);if(g.globalAlpha>0){g.fillStyle=c;g.fill(ell(x,y,3+rnd(i)*3,3+rnd(i)*3))}}g.globalAlpha=1}
function lineas(t,c='#fff'){g.fillStyle=c;for(let i=0;i<40;i++){const a=rnd(i+Math.floor(t*12)*7)*TAU,r=560+rnd(i*3)*240;g.fill(poly([960+r*1.25*Math.cos(a),540+r*.8*Math.sin(a)],[960+1500*Math.cos(a-.012),540+1500*Math.sin(a-.012)],[960+1500*Math.cos(a+.012),540+1500*Math.sin(a+.012)]))}}
function destello(t,t0,d=.22){if(t>=t0&&t<t0+d){g.fillStyle=`rgba(255,250,235,${1-(t-t0)/d})`;g.fillRect(0,0,W,H)}}
function sacude(t,t0,a=22,d=.45){const k=1-(t-t0)/d;if(t>=t0&&k>0)g.translate(Math.sin(t*90)*a*k,Math.cos(t*77)*a*k)}
function chispas(x,y,t,n=9,R=190){for(let i=0;i<n;i++){const k=(t*.8+i/n)%1,a=i/n*TAU+.4;at(x+Math.cos(a)*R*(.6+k*.6),y+Math.sin(a)*R*(.6+k*.6),Math.sin(k*Math.PI)*1.1,k,()=>fs(svg('M0-26Q4-4 26 0Q4 4 0 26Q-4 4-26 0Q-4-4 0-26Z'),'#fff0a8',5))}}
function iris(x,y,r){if(r>1500)return;g.fillStyle='#140a0c';g.fill(P(p=>{p.rect(-50,-50,W+100,H+100);p.arc(x,y,Math.max(r,0),0,TAU,true)}))}
function reloj(x,y,s,h,m,b=0){at(x,y,s,b,()=>{shadow(6,14,92,90,.3);fs(ell(0,0,92,92),'#d8452e',9);fs(ell(0,0,72,72),'#fff8e6',6);for(let i=0;i<12;i++)at(0,0,1,i/12*TAU,()=>line(svg('M0-62V-54'),OL,5));at(0,0,1,h,()=>line(svg('M0 6V-36'),OL,10));at(0,0,1,m,()=>line(svg('M0 8V-54'),OL,7));fs(ell(0,0,7,7),'#f6a51f',4)})}
function clase(t,f,x0=0){[[0,380],[1,790],[2,1200],[3,1610]].forEach(([i,x])=>{const F=f(i);persona(EXTRA[i],{x:x+x0,y:1130+(F.salta||0),s:.92,sinPiernas:1,f:F,li:F.li||[-60,-110],ld:F.ld||[60,-110],cabeza:F.cab||0},t);pupitre(x+x0,1000,1)})}

function montar(d){D=d;let c;
 // ===== 1 =====
 plano(0,(t,k,c)=>{toma('pasillo',0,1.12,1.2,960,520,k,()=>{reloj(960,120,1,4.2+t*.01,1.2+t*.1,Math.sin(t*20)*.03);persona(TU,{x:lerp(330,1250,k),y:930,s:1.12,paso:t*13,inclina:.16,mochila:1,li:[-70+Math.sin(t*13)*70,-120],ld:[60-Math.sin(t*13)*70,-120],f:{ojos:'abiertos',ceja:[-.3,8],boca:'grito',x:.7,sudor:1},cabeza:.05},t);for(let i=0;i<4;i++){const q=(t*3+i/4)%1;g.globalAlpha=1-q;fs(ell(lerp(330,1250,k)-120-q*130,920-q*40,16+q*26,12+q*20),'#fff1d8',5);g.globalAlpha=1}},120);vineta();polvo(t)});
 for(let i=0;i<8;i++)son(.05+i*.24,'paso',.5);
 c=cue(0,'Otra');son(c,'tictac');
 plano(c,(t,k,c)=>{cam(1.25+k*.15,960,430,()=>fondo('pasillo',8));reloj(960,520,4.3+k*.35,4.25,1.2+Math.floor(t*4)*.05);vineta(.45)});
 c=cue(0,'Y');son(c,'puerta',.6);
 plano(c,(t,k,c)=>{toma('salon',0,1.1,1.2,1080,560,k,()=>{puerta(1);persona(TU,{x:1400,y:950,s:1.02,mochila:0,li:[-50,-130],ld:[40,-140],f:{ojos:'abiertos',ceja:[-.35,6],boca:'nervios',x:-.7,sudor:1}},t);persona(PROFE,{x:830,y:960,s:1.22,li:[40,-150],ld:[-44,-160],f:{ojos:'medio',ceja:[.35,-8],boca:'seria',x:.7}},t)});vineta();polvo(t)});
 di(0,'Profe',0,'mochila',0);c=cue(0,'Profe');son(c,'pop',.5);
 plano(c,(t,k,c)=>{toma('salon',9,1.7,1.85,960,700,k,()=>{persona(TU,{x:760,y:1060,s:1.12,li:[-70,-130],ld:[96,-215],md:'punto',f:{ojos:'normal',ceja:[-.25,6],boca:'nervios',habla:boca(t),x:.25,y:-.1,sudor:1},cabeza:Math.sin(t*5)*.05},t);
   const q=pop(cue(0,'avestruz')-.12,t);globo(1215,610,360,300,q,()=>{clip(rr(-170,-142,340,284,40),()=>{g.fillStyle=lin(0,-140,0,140,'#a6dcea','#fff0cc');g.fillRect(-200,-150,400,300);g.fillStyle='#8fc54a';g.fillRect(-200,96,400,60);avestruz({x:10,y:118,s:.36,paso:t*14},t)})},[-190,46])});vineta()});
 son(cue(0,'avestruz')-.1,'pop');
 // ===== 2 =====
 c=ini(1);son(c+.05,'risas');
 plano(c,(t,k,c)=>{toma('salon',4,1.06,1.16,960,600,k,()=>{clase(t,i=>({ojos:'feliz',boca:'risa',ceja:[0,10],salta:-Math.abs(Math.sin(t*9+i*1.3))*20,cab:Math.sin(t*8+i)*.12,ld:i%2?[120,-190]:[50,-110],x:[.5,.2,-.2,-.5][i]}))});for(let i=0;i<7;i++){const q=(t*.7+i/7)%1;g.globalAlpha=Math.sin(q*Math.PI);text('JA',260+i*230+Math.sin(t*3+i)*30,480-q*330,74+(i%3)*24,['#fff','#ffd257','#ff8f6b'][i%3],{ol:14});g.globalAlpha=1}vineta()});
 c=cue(1,'golpe')-.1;const cg=c;son(c,'portazo');
 plano(cue(1,'Hasta'),(t,k,c)=>{g.save();sacude(t,cg);const a=pop(cg,t,.22);toma('salon',0,1.25,1.5,1330,480,k,()=>{puerta(a);if(a>.1){g.save();g.globalCompositeOperation='screen';g.globalAlpha=Math.min(1,a);g.fillStyle=lin(1500,300,700,1000,'#fff0b0cc','#fff0b000');g.fill(poly([1480,170],[1770,710],[1300,1080],[500,1080]));g.restore()}},60);g.restore();if(t>cg&&t<cg+.6)lineas(t,'#fffbe8');destello(t,cg);vineta()});
 c=cue(1,'Es');son(c,'tension');
 plano(c,(t,k,c)=>{toma('salon',2,1.0,1.12,1330,470,k,()=>{puerta(1);avestruz({x:1450,y:930,s:1.02,flip:1,ojos:'x'},t)});vineta(.45)});
 c=cue(1,'Y');son(c,'boing');
 plano(c,(t,k,c)=>{toma('salon',10,1.55,1.95,960,540,ss(0,.6,k),()=>avestruz({x:1010,y:985,s:1.5,flip:0,pico:0,giro:.05},t));vineta(.4)});
 c=cue(1,'mochila');son(c,'ding');
 plano(c-.02,(t,k,c)=>{toma('salon',10,1.6,1.72,960,700,k,()=>persona(TU,{x:960,y:1090,s:1.15,li:[-70,-225],ld:[70,-225],mi:'abierta',md:'abierta',f:{ojos:'abiertos',ceja:[0,20],boca:'o'},cabeza:Math.sin(t*30)*.012},t));vineta()});
 // ===== 3 =====
 c=ini(2);son(c,'pajaros',.6);di(2,'Tengo',0,'bolsillo',0);
 plano(c,(t,k,c)=>{toma('patio',0,1.02,1.1,960,560,k,()=>{persona(EXTRA[1],{x:430,y:850,s:.6,paso:t*9,f:{ojos:'feliz',boca:'risa',x:.4}},t);persona(EXTRA[2],{x:250+k*30,y:860,s:.6,paso:t*9+1,f:{ojos:'feliz',boca:'risa',x:.6}},t);fs(ell(600+k*160,830-Math.abs(Math.sin(t*5))*60,22,22),'#e2503f',6);persona(TU,{x:1120,y:985,s:1.05,li:[-80,-100],ld:[44,-262],md:'punto',f:{ojos:'medio',x:-.4,y:-.5,boca:'seria',ceja:[-.2,8]},cabeza:-.06},t)});vineta(.2);polvo(t)});
 plano(cue(2,'Tengo'),(t,k,c)=>{toma('patio',9,1.65,1.75,960,700,k,()=>persona(TU,{x:960,y:1090,s:1.15,li:[-84,-110],ld:[96,-220],md:'abierta',f:{ojos:'normal',ceja:[-.15,8],boca:'picara',habla:boca(t),x:.2}},t));vineta()});
 c=cue(2,'Metes');const mm=cue(2,'Mil',1);son(c,'roce');son(mm-.08,'caja');
 plano(c,(t,k,c)=>{cam(1.3,900,600,()=>fondo('patio',14));const q=ss(.0,.35,(t-c)/(mm-c)),sal=ss(0,1,(t-mm+.12)/.35);cam(1+k*.06,960,540,()=>{fs(svg('M260-60Q300 500 220 1200H1700Q1620 500 1660-60Z'),'#f6a51f',12);g.fillStyle=lin(260,0,1660,0,'#fff4','#fff0','#6a200a66');g.fill(svg('M260-60Q300 500 220 1200H1700Q1620 500 1660-60Z'));g.fillStyle='#fff1d0';g.fillRect(282,120,1356,90);line(svg('M282 120H1638M280 210H1640'),OL,10);
   const yy=lerp(170,470,q)-sal*330;if(sal>0){billete(850,yy+110,-1.75,1.5);billete(1070,yy+110,-1.35,1.5)}
   at(960,yy,1,0,()=>{limb([[330,-620],[60,-40]],150,'#f6a51f',11);at(80,-64,1,.45,()=>fs(rr(-96,-34,192,64,20),'#fff1d0',11));fs(ell(0,60,112,104),TU.piel,11);for(let i=0;i<4;i++)limb([[-78+i*52,110],[-66+i*44,sal>0?180:220]],50,TU.piel,9);fs(ell(0,60,96,84),TU.piel,0);limb([[-92,40],[-110,140]],50,TU.piel,9);line(svg('M-40 40Q-30 60-34 84M14 34Q22 56 18 80M62 42Q66 60 62 78'),TU.som,6)});
   if(sal<1){g.save();const p=rr(620,620,680,700,60);clip(p,()=>{fs(p,'#eb9418',12)});fs(p,'#eb9418',12);g.restore()}else fs(rr(620,620,680,700,60),'#eb9418',12);fs(rr(600,590,720,84,24),'#fff1d0',11);g.setLineDash([26,18]);line(svg('M650 700V1100M1270 700V1100'),'#a85c08',7);g.setLineDash([])});if(sal>.9)chispas(960,230,t,10,420);vineta(.35)});
 c=cue(2,'Exactos')-.1;son(c,'ding');
 plano(c,(t,k,c)=>{toma('patio',10,1.65,1.9,960,690,k,()=>persona(TU,{x:960,y:1090,s:1.15,li:[-84,-226],ld:[84,-226],f:{ojos:'brillo',ceja:[0,20],boca:'risa'},encima:()=>{billete(-112,-246,-.35,.62);billete(112,-246,.35,.62)}},t));chispas(960,480,t,10,520);vineta()});
 // ===== 4 =====
 c=ini(3);son(c,'subida');di(3,'Mi',0,'pais',0);
 plano(c,(t,k,c)=>{cam(1.6+k*.1,960,540,()=>fondo('rayos'),t*.12);cam(1.45+k*.25,960,640,()=>persona(TU,{x:960,y:1090,s:1.15,li:[-120,-280],ld:[120,-280],mi:'abierta',md:'abierta',f:{ojos:'brillo',ceja:[.35,6],boca:'risa'},cabeza:Math.sin(t*12)*.08},t));lineas(t,'#fff6d8')});
 c=cue(3,'Mi');son(c,'pop');son(c+.55,'splash');
 plano(c-.05,(t,k,c)=>{toma('alberca',0,1.0,1.1,960,600,k,()=>{at(960,870+Math.sin(t*2.4)*8,1.05,Math.sin(t*2)*.03,()=>{persona(TU,{x:0,y:118,s:.95,sinPiernas:1,li:[-70,-130],ld:[104,-226],md:'pulgar',f:{ojos:'feliz',boca:'risa',habla:boca(t),x:.3}},t);fs(P(p=>{p.ellipse(0,0,330,86,0,0,Math.PI);p.ellipse(0,-6,330,40,0,Math.PI,0,true)}),'#ff8f6b',9);clip(P(p=>{p.ellipse(0,0,330,86,0,0,Math.PI);p.ellipse(0,-6,330,40,0,Math.PI,0,true)}),()=>{for(let i=-3;i<4;i+=2){g.fillStyle='#fff6e4';g.fillRect(i*100-40,-60,80,160)}});line(P(p=>{p.ellipse(0,0,330,86,0,0,Math.PI);p.ellipse(0,-6,330,40,0,Math.PI,0,true);p.closePath()}),OL,9);line(svg('M-380 70q60 24 120 0t120 0t120 0t120 0t120 0t120 0'),'#ffffffbb',9)})});vineta(.18)});
 c=cue(3,'Mi',1);son(c,'pop');
 plano(c-.05,(t,k,c)=>{toma('jardin',2,1.15,1.28,960,640,k,()=>{perro({x:1130,y:960,s:1.35,habla:boca(t)},t);persona(TU,{x:660,y:970,s:1.02,li:[-112,-206],ld:[112,-206],mi:'abierta',md:'abierta',f:{ojos:'abiertos',boca:'o',ceja:[0,18],x:.7}},t);globo(1310,390,370,130,pop(cue(3,'habla')-.2,t),()=>text('¿Qué onda?',0,2,56,OL),[-70,56])});vineta(.2)});
 son(cue(3,'habla')-.2,'ladrido');c=cue(3,'Soy');son(c,'estadio');
 plano(c-.05,(t,k,c)=>{toma('estadio',0,1.0,1.18,960,600,k,()=>{const j=Math.abs(Math.sin(t*4.4));persona(TU,{x:960,y:985-j*70,s:1.16,li:[-138,-318],ld:[138,-318],f:{ojos:'feliz',boca:'risa',ceja:[0,10],habla:boca(t)},encima:()=>{at(0,-560,1.15,Math.sin(t*4)*.06,()=>{for(const s of[-1,1])line(svg(`M${s*50}-50Q${s*112}-50 ${s*92} 0Q${s*76} 34 ${s*34} 30`),OL,24),line(svg(`M${s*50}-50Q${s*112}-50 ${s*92} 0Q${s*76} 34 ${s*34} 30`),'#ffc93c',10);fs(svg('M-66-70H66Q62 40 16 56V86H46V112H-46V86H-16V56Q-62 40-66-70Z'),lin(-60,0,70,0,'#fff0a0','#ffc93c','#d98a1c'),9);text('#1',0,-20,46,'#8a4a10')})}},t);fs(ell(1190,985,38,38),'#fff',8);fs(poly([1190,966],[1207,979],[1200,999],[1180,999],[1173,979]),OL,0)});for(let i=0;i<70;i++){const y=(rnd(i)*H+t*(220+rnd(i*2)*200))%H;at(rnd(i*3)*W+Math.sin(t*3+i)*30,y,1,t*4+i,()=>{g.fillStyle=['#ffd257','#ff6b57','#6fe0c8','#fff'][i%4];g.fillRect(-9,-5,18,10)})}vineta(.35)});
 // ===== 5 =====
 c=ini(4);son(c,'multitud');for(const x of[.3,.75,1.2,1.7])son(c+x,'foto');
 plano(c,(t,k,c)=>{const T=t-ini(4);toma('ciudad',3,1.05,1.2,960,560,k,()=>{persona(TU,{x:960,y:960,s:1.12,li:[-140,-262],ld:[80,-100],mi:'abierta',f:{ojos:'medio',boca:'picara',ceja:[.1,10]}},t);
   text('¡TÚ!',500,330+Math.sin(t*7)*14,120,'#ffd257',{ol:20});text('¡TÚ!',1420,290+Math.sin(t*7+2)*14,120,'#ff8f6b',{ol:20});
   for(let i=0;i<8;i++){const x=150+i*235,b=Math.abs(Math.sin(t*6+i*1.7))*34,c=[...EXTRA,AMIGO][(i*3)%4];at(x,1075-b,1.05,0,()=>{if(i!=3&&i!=4){limb([[70,-180],[104,-330]],34,c.top);mano(104,-336,Math.PI,c)}if(i%2&&i!=3)fs(rr(66,-416,80,58,10),'#3a2a30',7);fs(superE(120,112),c.piel,9);at(0,-220+220,1,0,()=>PELO[c.pelo](c.cp));g.fillStyle=c.cp;g.fill(superE(116,108))})}});
   for(const[i,x]of[.3,.75,1.2,1.7].entries())if(T>x&&T<x+.18){sol([400,1500,860,1240][i],700,700,'255,255,240',.95)}vineta(.4,'30,8,40')});
 c=cue(4,'ya');son(c-.1,'grave');
 plano(cue(4,'En',1),(t,k,c)=>{toma('bano',0,1.0,1.18,960,560,k,()=>{const p=rr(540,90,840,720,36),q=ss(.3,1,k);clip(p,()=>{for(let i=0;i<3;i++){g.save();g.globalAlpha=i?q*.45:1-q*.35;g.filter=`blur(${q*(6+i*5)}px)`;persona(TU,{x:1040+(i==1?-1:i==2?1:0)*q*150+Math.sin(t*5+i)*q*14,y:1010,s:1.35,f:{ojos:'normal',boca:i==1?'risa':i==2?'triste':'seria',ceja:[-.3*q,4]}},t);g.restore()}g.fillStyle='#fff3';g.fill(poly([600,810],[900,90],[1010,90],[710,810]))});line(p,'#c08a40',8);
   // de espaldas
   at(560,1330,1.7,0,()=>{fs(svg('M-86 40Q-100-120-60-176Q0-200 60-176Q100-120 86 40Z'),TU.top,8);fs(HEAD_ATRAS,TU.cp,0);at(0,-270,.82,0,()=>{fs(ell(0,0,132,118),TU.cp,9);for(const[x,y,r]of[[-104,-50,42],[-54,-104,48],[10,-118,50],[70,-96,46],[112,-40,38]]){fs(ell(x,y,r,r),TU.cp,0);line(P(p=>p.arc(x,y,r,3.3,5.9)),OL,7)}line(svg('M-60 10Q-30 40-50 70M10-10Q40 30 14 70M70 0Q90 30 74 60'),'#ffffff22',8)})})});vineta(.4+.2*k,'10,30,40')});
 // ===== 6 =====
 c=ini(5);son(c,'grillos');son(cue(5,'Estas')-.25,'mensaje');
 plano(c,(t,k,c)=>{toma('cuarto',0,1.05,1.16,920,600,k,()=>{persona(TU,{x:900,y:880,s:1.12,sinPiernas:1,li:[-34,-190],ld:[34,-190],f:{ojos:'medio',boca:'seria',y:.8,rubor:0},encima:()=>{fs(rr(-34,-246,68,104,12),'#241a38',7)}},t);fs(svg('M520 1200Q540 770 760 790Q900 830 1050 790Q1260 770 1290 1200Z'),lin(0,770,0,1080,'#7592cc','#3f5498'),9)});g.save();g.globalCompositeOperation='multiply';g.fillStyle='#a3ace6';g.fillRect(0,0,W,H);g.restore();sol(900,690,420,'150,200,255',.6);vineta(.5,'6,6,30')});
 const m1=cue(5,'Estas'),m2=cue(5,'Ni'),TX='Ni que fuéramos amigos';son(m2-.6,'teclas');const env=cue(5,'amigos')+.35;son(env,'enviar');
 const chat=(t,k,c)=>{cam(1.3,900,560,()=>fondo('cuarto',14));g.fillStyle='#1a206055';g.fillRect(0,0,W,H);cam(1+k*.07,960,560,()=>{for(const s of[-1,1]){limb([[960+s*560,1200],[960+s*440,820]],150,TU.top,11);fs(ell(960+s*380,760,96,130,-s*.2),TU.piel,11)}
   fs(rr(600,-60,720,1220,70),'#2a2036',12);fs(rr(630,-20,660,1130,44),lin(0,0,0,1100,'#fdf1dc','#f3dcc0'),0);g.fillStyle='#2fa39a';g.fillRect(630,60,660,130);at(720,125,.38,0,()=>head(AMIGO,{ojos:'normal',boca:'sonrisa'},t));text('Beto',800,106,42,'#fff',{a:'left',w:800});text('mejor amigo',800,152,28,'#d8f4ee',{a:'left',w:500});
   const a=pop(m1-.25,t);at(660,350,a,0,()=>{fs(rr(0,-80,520,160,34),'#fff',6);text('¿Estás bien?',34,-32,42,OL,{a:'left',w:600});text('Ya casi no hablamos',34,30,42,OL,{a:'left',w:600})});
   const n=Math.floor(cl((t-m2+.6)/(env-m2+.3))*TX.length),sent=t>=env;if(!sent){fs(rr(655,910,610,100,50),'#fff',6);if(t>m2-.6)text(TX.slice(0,n)+(t*3%1>.5?'|':''),690,960,38,OL,{a:'left',w:600})}else{at(1262,560,pop(env,t),0,()=>{fs(rr(-530,-60,530,120,34),'#ffcf6b',6);text(TX,-265,0,40,OL,{w:600})});fs(rr(655,910,610,100,50),'#fff',6)}
   for(const s of[-1,1])limb([[960+s*400,720],[960+s*(300-(t>m2-.6&&!sent?Math.abs(Math.sin(t*16+s))*44:0)),850]],62,TU.piel,11)});vineta(.5,'6,6,30')};
 plano(m1-.35,chat);plano(cue(5,'sin'),(t,k,c)=>{toma('cuarto',10,1.75,1.85,960,690,k,()=>persona(TU,{x:960,y:1090,s:1.15,sinPiernas:1,li:[-34,-170],ld:[34,-170],f:{ojos:'medio',boca:'seria',y:.9,x:-.2,rubor:0}},t));g.save();g.globalCompositeOperation='multiply';g.fillStyle='#aab2ec';g.fillRect(0,0,W,H);g.restore();sol(960,1040,760,'140,200,255',.6);vineta(.5,'6,6,30')});plano(m2-.6,chat);
 // ===== 7 =====
 c=ini(6);son(c,'timbre',.5);
 plano(c,(t,k,c)=>{toma('pasillo',2,1.08,1.18,960,560,k,()=>{persona(TU,{x:1130,y:960,s:1.1,li:[-150,-250+Math.sin(t*12)*16],ld:[70,-100],mi:'abierta',f:{ojos:'feliz',boca:'sonrisa',x:-.6}},t);persona(AMIGO,{x:lerp(260,1000,k),y:1010,s:1.14,paso:t*7,li:[-60+Math.sin(t*7)*40,-104],ld:[60-Math.sin(t*7)*40,-104],f:{ojos:'normal',boca:'seria',x:.7}},t)});vineta();polvo(t)});
 plano(cue(6,'No'),(t,k,c)=>{toma('pasillo',7,1.3,1.4,960,620,k,()=>{persona(TU,{x:760,y:1030,s:1.1,li:[-130+k*40,-235+k*110],ld:[70,-100],mi:'abierta',f:{ojos:'abiertos',boca:k>.45?'triste':'nervios',x:.7,ceja:[-.35,8]}},t);persona(AMIGO,{x:lerp(1080,1560,k),y:1040,s:1.16,paso:t*7,li:[-60+Math.sin(t*7)*40,-104],ld:[60-Math.sin(t*7)*40,-104],f:{ojos:'normal',boca:'seria',x:.8}},t)});vineta(.4)});
 c=cue(6,'Simplemente');son(cue(6,'sabe')-.3,'desvanece');
 plano(c,(t,k,c)=>{fondo('tela',0);const q=ss(.2,.85,k);cam(1.02+k*.12,960,540,()=>at(960,540,1,-.03,()=>{g.save();g.shadowColor='#3009';g.shadowBlur=50;g.shadowOffsetY=20;g.fillStyle='#fffaf0';g.fillRect(-520,-420,1040,860);g.restore();line(rr(-520,-420,1040,860,6),OL,10);const p=rr(-470,-370,940,640,4);clip(p,()=>{g.save();g.translate(-960,-560);fondo('patio',3);g.restore();persona(TU,{x:-190,y:480,s:1.35,li:[-90,-100],ld:[80,-110],f:{ojos:'feliz',boca:'risa'}},t);g.save();g.globalAlpha=1-q;persona(AMIGO,{x:210,y:480,s:1.35,li:[-60,-250],ld:[130,-260],mi:'abierta',md:'punto',f:{ojos:'feliz',boca:'risa'}},t);g.restore();for(let i=0;i<40;i++){const a=cl(q*2-rnd(i));if(a>0&&a<1){g.globalAlpha=1-a;g.fillStyle='#fff6d8';g.fill(ell(90+rnd(i*2)*250+a*110,-160+rnd(i*3)*400-a*110,9,9));g.globalAlpha=1}}});line(p,OL,8);
   text('tú',-190,355,62,OL,{w:700});g.globalAlpha=1-q;text('y Beto',40,355,62,OL,{w:700,a:'left'});g.globalAlpha=1}));vineta(.35)});
 // ===== 8 =====
 c=ini(7);di(7,'Somos',0,'amigos',0);for(let i=0;i<5;i++)son(c+i*.24,'paso',.5);
 plano(c,(t,k,c)=>{const x=lerp(420,1010,k);toma('pasillo',2,1.12,1.24,900,560,k,()=>{persona(AMIGO,{x:1500,y:960,s:1.02,paso:t*6,f:{ojos:'normal',boca:'seria',x:.9}},t);persona(TU,{x,y:990,s:1.14,paso:t*13,inclina:.18,li:[-60,-130],ld:[150,-220],md:'abierta',f:{ojos:'abiertos',ceja:[-.4,8],boca:'grito',habla:boca(t),x:.8}},t)},120);vineta(.35)});
 plano(cue(7,'Somos'),(t,k,c)=>{g.save();sacude(t,cue(7,'Somos'),9,1.4);cam(1.4,960,500,()=>fondo('pasillo',12));cam(1.95+k*.2,960,745,()=>persona(TU,{x:960,y:1090,s:1.15,li:[-120,-240],ld:[120,-240],mi:'abierta',md:'abierta',f:{ojos:'abiertos',ceja:[-.45,8],boca:'grito',habla:boca(t),rubor:1}},t));lineas(t,'#fff2d8');g.restore()});
 c=cue(7,'Nada');son(c,'viento');
 plano(c,(t,k,c)=>{toma('pasillo',5,1.15,1.25,960,600,k,()=>{persona(AMIGO,{x:1180,y:1010,s:1.2,li:[-80,-100],ld:[46,-258],md:'punto',f:{ojos:'medio',ceja:[.3,6],boca:'seria',x:-.6},cabeza:.12},t);persona(TU,{x:660,y:1010,s:1.12,f:{ojos:'abiertos',boca:'triste',ceja:[-.4,6],x:.7}},t);text('?',1420,330+Math.sin(t*4)*12,190,'#ffd257',{ol:24})});vineta(.35)});
 const gris=(a)=>{g.save();g.globalCompositeOperation='saturation';g.fillStyle=`rgba(128,128,128,${a})`;g.fillRect(0,0,W,H);g.restore();g.save();g.globalCompositeOperation='multiply';g.fillStyle=`rgba(90,100,150,${a*.75})`;g.fillRect(0,0,W,H);g.restore()};
 plano(cue(7,'Claro'),(t,k,c)=>{toma('pasillo',11,1.7,2.0,960,720,k,()=>persona(TU,{x:960,y:1090,s:1.15,f:{ojos:'normal',ceja:[-.4,4],boca:'triste',y:k*.7,rubor:0},cabeza:.06*k},t));gris(k*.7);vineta(.5,'14,12,34')});
 c=cue(7,'Es',1);const vs=cue(7,'solo');son(c,'piano');
 plano(c,(t,k,c)=>{g.fillStyle=lin(0,0,0,H,'#2c2440','#171223');g.fillRect(0,0,W,H);const v=pop(c+.1,t),m=pop(cue(7,'tu',0)-.05>c?cue(7,'tu',0):c+1.4,t);sol(960,300,900,'120,110,190',.35);
   at(600,500,v,-.05,()=>{fs(rr(-300,-190,600,380,40),'#8fa0ac',12);text('VERDAD',0,-50,110,'#fff',{ol:16});line(svg('M-60 40L60 150M60 40L-60 150'),'#e2503f',30)});
   at(1320,500,m,.05,()=>{fs(rr(-300,-190,600,380,40),'#f6a51f',12);text('MENTIRA',0,-50,110,'#fff',{ol:16});line(svg('M-60 90L-16 140L70 40'),'#fff8e0',32)});if(m>=1)chispas(1320,500,t,9,360);persona(TU,{x:960,y:1190,s:1.05,sinPiernas:1,li:[-60,-110],ld:[60,-110],f:{ojos:t>vs?'abiertos':'normal',boca:t>vs?'o':'triste',ceja:[-.3,10],x:t>vs?.5:-.5,y:-.6}},t);vineta(.4,'8,4,20')});
 // ===== 9 =====
 di(8,'Yo',0,'poder',0);const apag=cue(8,'poder')+.2;son(ini(8),'respira');son(apag,'apagon');
 plano(ini(8),(t,k,c)=>{cam(1.4,960,500,()=>fondo('ciudad',16));const h=boca(t),y=cue(8,'Yo');cam(1.7+k*.45,960,725,()=>persona(TU,{x:960,y:1090,s:1.15,li:[-36,-176],ld:[36,-176],f:{ojos:t<y-.3?'cerrados':'normal',ceja:[-.2,6],boca:'seria',habla:h}},t));sol(960,560,800,'255,190,120',.35);if(t>y){g.save();g.globalCompositeOperation='screen';for(let i=0;i<20;i++){const q=(t*.5+rnd(i))%1;g.fillStyle=`rgba(255,214,120,${1-q})`;g.fill(ell(960+(rnd(i*3)-.5)*900*(1-q*.4),900-q*900,8,8))}g.restore()}vineta(.6,'20,6,30');iris(960,500,lerp(1400,0,ss(y+.5,apag+.12,t)))});
 // ===== 10 =====
 c=ini(9);son(c,'alarma');
 plano(c,(t,k,c)=>{const j=Math.sin(t*70)*10;g.fillStyle=lin(0,0,W,H,'#ffe2a0','#f4a258');g.fillRect(0,0,W,H);cam(1.3,1400,300,()=>fondo('salon',18));g.save();g.translate(j,Math.cos(t*60)*6);for(const s of[-1,1]){at(960+s*150,300,1,s*.5,()=>fs(svg('M-90 40Q-90-70 0-70Q90-70 90 40Z'),'#ffc93c',12));limb([[960+s*150,800],[960+s*200,900]],30,'#ffc93c',10)}reloj(960,580,3.1,4.2,.3);g.restore();for(const s of[-1,1])for(let i=0;i<3;i++)line(P(p=>p.arc(960+s*250,260,120+i*56,s>0?-.9:Math.PI-.5,s>0?.5:Math.PI+.9)),'#fff8e0',12);vineta(.25);iris(960,560,lerp(0,1500,ss(c,c+.35,t)))});
 plano(cue(9,'Tu'),(t,k,c)=>{toma('salon',3,1.1,1.22,960,640,k,()=>{persona(AMIGO,{x:800,y:1110,s:1.1,sinPiernas:1,li:[-60,-112],ld:[150,-262+Math.sin(t*11)*16],md:'abierta',f:{ojos:'feliz',boca:'risa',x:.6},cabeza:.06},t);pupitre(800,985,1.1);persona(TU,{x:lerp(1660,1430,ss(0,.6,k)),y:1040,s:1.1,paso:k<.6?t*8:null,li:[-90,-100],ld:[70,-110],mochila:1,f:{ojos:'brillo',boca:'sonrisa',ceja:[-.2,10],x:-.6}},t);pupitre(1230,985,1.1)});vineta(.2);polvo(t)});
 son(cue(9,'Tu'),'calido');
 c=cue(9,'El');di(9,'Y',0,'paso',0);
 plano(c,(t,k,c)=>{toma('salon',8,1.6,1.7,960,690,k,()=>persona(PROFE,{x:960,y:1090,s:1.15,li:[40,-150],ld:[-40,-160],f:{ojos:'medio',ceja:[.3,8],boca:'seria',habla:boca(t),x:.3}},t));vineta()});
 di(9,'Me',0,'dormido',0);c=cue(9,'Sonries');son(cue(9,'Me'),'pop',.5);
 plano(c,(t,k,c)=>{toma('salon',8,1.45,1.62,960,680,k,()=>{persona(AMIGO,{x:1290,y:1100,s:1.08,f:{ojos:'feliz',boca:'risa',x:-.5},cabeza:Math.sin(t*7)*.05},t);persona(TU,{x:850,y:1090,s:1.15,li:[-80,-110],ld:[40,-300],md:'abierta',f:{ojos:t>cue(9,'Me')+.8?'feliz':'normal',boca:'sonrisa',habla:boca(t),ceja:[-.1,10],x:-.2}},t)});vineta(.2)});
 // ===== 11 =====
 c=ini(10);son(c,'tension',.6);const gu=cue(10,'guina');son(gu,'ding');const fin=D.escenas[10].w.at(-1),ff=fin.t+fin.d;
 plano(c,(t,k,c)=>{const q=(t-c)/(ff-c),z=lerp(1.05,1.75,ss(.05,.85,q));cam(z,lerp(960,1010,ss(0,.8,q)),lerp(540,430,ss(0,.8,q)),()=>{fondo('salon',12);const X=430,Y=90,w=1080,h=700;g.save();g.shadowColor='#3008';g.shadowBlur=40;g.fillStyle='#fff4dd';g.fillRect(X-40,Y-40,w+80,h+80);g.restore();clip(rr(X,Y,w,h,6),()=>{g.save();g.translate(0,-60);fondo('patio',4);g.restore();const e=pop(cue(10,'avestruz')-.35,t,.5);avestruz({x:900,y:lerp(1700,1010,e),s:1.12,ojos:'x',guino:t>gu&&t<gu+.75?1:0},t);g.fillStyle='#ffffff30';g.fill(poly([X+60,Y+h],[X+340,Y],[X+450,Y],[X+170,Y+h]))});line(rr(X,Y,w,h,6),'#d8b890',8);line(rr(X-40,Y-40,w+80,h+80,8),OL,9);fs(rr(X-80,Y+h+36,w+160,44,8),'#fff4dd',9)});vineta(.25);iris(1010-(1010-960)*0,470,lerp(1500,0,ss(ff+.1,ff+.6,t)));
  if(t>ff+.7){const p=pop(ff+.75,t);at(960,520,p,-.03,()=>{text('¿Y SI TÚ…?',0,0,170,'#ffd257',{ol:0})});g.globalAlpha=ss(ff+1.1,ff+1.4,t);text('Cuéntame tu mejor mentira en los comentarios',960,700,46,'#fff1d0',{w:600});g.globalAlpha=1}});
 son(ff+.75,'final');
 SH.sort((a,b)=>a.t-b.t);SH.forEach((s,i)=>s.fin=SH[i+1]?SH[i+1].t:D.total);HAB.sort((a,b)=>a[0]-b[0]);
}
const HEAD_ATRAS=new Path2D();
function cuadro(t){let s=SH[0];for(const q of SH)if(q.t<=t+1e-6)s=q;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);g.scale(g.canvas.width/W,g.canvas.width/W);g.globalAlpha=1;g.save();s.f(t,cl((t-s.t)/(s.fin-s.t)),s.t);g.restore()}
function miniatura(){g.setTransform(1,0,0,1,0,0);g.scale(g.canvas.width/W,g.canvas.width/W);const t=.8;cam(1.35,960,480,()=>fondo('salon',9));sol(500,300,1200);cam(1,960,540,()=>{avestruz({x:1330,y:1330,s:1.72,ojos:'x'},t);persona(TU,{x:600,y:1500,s:2.15,li:[-70,-226],ld:[96,-250],md:'punto',f:{ojos:'abiertos',boca:'nervios',ceja:[-.4,14],x:.55,sudor:1}},t)});vineta(.35);text('¿MENTÍ?',610,215,225,'#ffd93c',{ol:44})}
