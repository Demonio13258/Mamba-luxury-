// node render.mjs DIR_AUDIO SALIDA [--muestras N | --partes]   Renderiza el video cuadro a cuadro.
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {spawn} from 'child_process';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const [,,A,O,modo,N='36']=process.argv,dir=import.meta.dirname,FPS=24;
const datos=JSON.parse(fs.readFileSync(path.join(A,'tiempos.json')));fs.mkdirSync(O,{recursive:true});
const br=await chromium.launch();
async function pag(){const p=await br.newPage();p.on('pageerror',e=>console.error('ERROR',e.message));await p.goto('file://'+path.join(dir,'index.html'));await p.evaluate(d=>montar(d),datos);return p}
const cap=(p,t,q=.93)=>p.evaluate(async([t,q])=>{t<0?miniatura():cuadro(t);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',q));return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',')[1]);f.readAsDataURL(b)})},[t,q]).then(b=>Buffer.from(b,'base64'));
const p0=await pag();fs.writeFileSync(path.join(O,'sfx.json'),JSON.stringify(await p0.evaluate(()=>SFX)));
if(modo=='--muestras'){const T=await p0.evaluate(()=>SH.map(s=>[s.t+(s.fin-s.t)*.72,s.t]));let i=0;for(const[t]of T){fs.writeFileSync(path.join(O,`m${String(i++).padStart(2,'0')}.jpg`),await cap(p0,t))}fs.writeFileSync(path.join(O,'miniatura.jpg'),await cap(p0,-1));console.log(T.length,'planos',T.map(x=>x[1].toFixed(1)).join(' '))}
else{const n=Math.round(datos.total*FPS),K=6,t0=Date.now();await Promise.all([...Array(K).keys()].map(async k=>{const a=Math.floor(n*k/K),b=Math.floor(n*(k+1)/K),p=await pag();const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-threads','1',path.join(O,`p${k}.mp4`)],{stdio:['pipe','inherit','inherit']});for(let i=a;i<b;i++){if(!ff.stdin.write(await cap(p,i/FPS)))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('parte',k,b-a,'cuadros',(Date.now()-t0)/1e3|0,'s')}))}
await br.close();
