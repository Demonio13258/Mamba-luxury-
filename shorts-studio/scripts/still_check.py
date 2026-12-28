import subprocess,sys,numpy as np
f=sys.argv[1]; w,h=108,192
d=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-vf",f"scale={w}:{h},format=gray","-f","rawvideo","-"],capture_output=True).stdout,np.uint8).reshape(-1,h,w).astype(float)
m=np.abs(np.diff(d,axis=0)).mean((1,2)); print("frames",len(d),"| frozen",[i+1 for i in np.flatnonzero(m<.02)][:20],"| jumps",[(i+1,round(m[i],1)) for i in np.flatnonzero(m>14)]); print("black",np.flatnonzero(d.mean((1,2))<12)[:10])
