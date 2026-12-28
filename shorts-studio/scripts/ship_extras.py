"""ship_extras.py <slug> <total> <title>: shots.json + srt + edl + stems + captions clip + credits, zipped to out/entrega/<slug>_extras.zip"""
import json,os,re,shutil,subprocess,sys
slug,total,title=sys.argv[1],int(sys.argv[2]),sys.argv[3]
s=re.findall(r'n: "([\w-]+)", a: (\d+)',open(f"src/videos/serie/{slug}/story.ts").read())
sh=[{"id":i+1,"name":n,"a":int(a),"b":int(s[i+1][1]) if i+1<len(s) else total} for i,(n,a) in enumerate(s)]
d=f"out/x_{slug}"; shutil.rmtree(d,ignore_errors=True); os.makedirs(d+"/stems"); json.dump(sh,open(f"out/shots_{slug}.json","w")); json.dump({"shots":sh},open(f"out/meta_{slug}.json","w"))
subprocess.run([sys.executable,"scripts/export_extras.py",f"stories/{slug}/voice/words.json",f"out/shots_{slug}.json","/nonexistent",d,"--title",title],check=True)
for a,b in (("mix","mix"),("stem_voice","voz"),("stem_music","musica"),("stem_sfx","efectos")): subprocess.run(["ffmpeg","-v","error","-y","-i",f"stories/{slug}/audio/out/{a}.wav","-c:a","flac",f"{d}/stems/{b}.flac"],check=True)
shutil.copy(f"stories/{slug}/sources.md",d+"/fuentes.md"); shutil.copy(f"stories/{slug}/sfx.md",d+"/creditos_sonido.md"); shutil.copy(f"stories/{slug}/SCRIPT.md",d+"/guion.md")
cap=f"out/cap_{slug}"; subprocess.run([sys.executable,"scripts/captions.py",f"stories/{slug}/voice/words.json",cap,"--start","0","--dur",f"{total/30:.3f}"],check=True)
