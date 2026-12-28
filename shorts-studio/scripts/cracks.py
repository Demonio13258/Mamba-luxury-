"""old vs new render of the same part: count pixels much darker in one than in the other (floor pinholes show up as dark dots)"""
import subprocess, sys, numpy as np
def fr(p):
    q = subprocess.Popen(["ffmpeg","-v","error","-i",p,"-vf","select=not(mod(n\\,6)),crop=1440:1700:0:860,format=gray","-fps_mode","vfr","-f","rawvideo","-"], stdout=subprocess.PIPE)
    while len(b := q.stdout.read(1440*1700)) == 1440*1700: yield np.frombuffer(b, np.uint8).reshape(1700,1440).astype(np.int16)
for c in sys.argv[1:]:
    o, n = [], []
    for a, b in zip(fr(f"out/final_v1/p{c}.mp4"), fr(f"out/final/p{c}.mp4")): o.append(int((b-a > 50).sum())); n.append(int((a-b > 50).sum()))
    print(c, "frames", len(o), "| dots only in OLD: frames", sum(x > 12 for x in o), "max px", max(o), "| dots only in NEW: frames", sum(x > 12 for x in n), "max px", max(n), [i*6+int(c) for i,x in enumerate(n) if x > 12][:12])
