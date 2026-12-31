"""Narra guion.md escena por escena y guarda audio + tiempos por palabra. Uso: voz.py SALIDA"""
import asyncio,json,re,subprocess,sys,edge_tts
from pathlib import Path
out=Path(sys.argv[1]); out.mkdir(parents=True,exist_ok=True)
VOZ='es-MX-JorgeNeural'; PAUSA=.35
lin=[l.split('|')[2].strip() for l in Path(__file__).with_name('guion.md').read_text().splitlines() if re.match(r'\| \d',l)]
async def una(i,t):
    ws=[]
    with open(out/f'{i}.mp3','wb') as f:
        async for c in edge_tts.Communicate(t,VOZ,rate='+6%',boundary='WordBoundary').stream():
            if c['type']=='audio': f.write(c['data'])
            elif c['type']=='WordBoundary': ws.append({'w':c['text'],'t':c['offset']/1e7,'d':c['duration']/1e7})
    subprocess.run(['ffmpeg','-y','-v','error','-i',out/f'{i}.mp3','-ar','44100','-ac','1',out/f'{i}.wav'],check=True)
    return ws
async def main():
    W=await asyncio.gather(*(una(i,t) for i,t in enumerate(lin)))
    T=0;E=[]
    for t,ws in zip(lin,W):
        d=ws[-1]['t']+ws[-1]['d']+PAUSA
        E.append({'texto':t,'t':T,'d':d,'w':[{**w,'t':w['t']+T} for w in ws]}); T+=d
    (out/'tiempos.json').write_text(json.dumps({'escenas':E,'total':T+2.5},ensure_ascii=False,indent=1))
    print(round(T,1),[round(e['d'],1) for e in E]); print([w['w'] for w in E[0]['w']])
asyncio.run(main())
