"""Voice + original 1904-style two-step (synthesized) + CC0 recordings from FSD50K -> mix.wav and stems.
usage: python build.py   (reads ../voice, raw/, writes out/)"""
import json, os, re, subprocess
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, dbg, lp, hp, rng, pan, st, place, fades, make_ir, convolve_st, integrated, momentary_max, momentary, true_peak, read_wav, write_wav
import instruments as I
DUR = 1854 / 30; N = ns(DUR); fr = lambda f: f / 30
os.makedirs("out", exist_ok=True)
words = json.load(open("../voice/words.json"))
v, sr = read_wav("../voice/voice.wav"); v = v.mean(0) if v.ndim > 1 else v
voice = np.zeros(N); voice[:min(N, len(v))] = v[:N]; voice = st(hp(voice, 75))
voice *= dbg(-16 - integrated(voice))
R = rng(1904); r_ = lambda: rng(int(R.integers(1 << 30)))
# ---------------- music: C major two-step, 120 bpm, bar = 2 s; the nap = music box, Hicks = sour minor ----------------
tr = {}
def add(name, x, t, p=0.0, g=1.0):
    b = tr.setdefault(name, np.zeros((2, N + ns(4)))); place(b, pan(x, p) if np.ndim(x) == 1 else x, t, g)
CH = {"C": ([36, 43], [52, 55, 60]), "G7": ([43, 38], [53, 55, 59]), "F": ([41, 36], [53, 57, 60]), "D7": ([38, 45], [54, 57, 60]), "A7": ([45, 40], [55, 57, 61]), "Am": ([45, 40], [52, 57, 60]), "Dm": ([38, 45], [53, 57, 62]), "E7": ([40, 47], [52, 56, 62]), "Fm": ([41, 36], [53, 56, 60])}
# melody per bar: (beat, len, midi)
A = [[(0, .5, 79), (.5, .25, 76), (.75, .5, 79), (1.25, .25, 76), (1.5, .5, 79), (2, .75, 84), (2.75, .25, 83), (3, 1, 81)],
     [(0, .5, 81), (.5, .25, 77), (.75, .5, 81), (1.25, .25, 77), (1.5, .5, 81), (2, .75, 83), (2.75, .25, 81), (3, 1, 79)],
     [(0, .25, 76), (.25, .25, 79), (.5, .5, 84), (1, .5, 88), (1.5, .5, 86), (2, .5, 84), (2.5, .5, 81), (3, 1, 78)],
     [(0, .5, 79), (.5, .5, 83), (1, .5, 86), (1.5, .5, 83), (2, 1, 84), (3, .5, 79), (3.5, .5, 76)]]
AC = [["C", "A7"], ["Dm", "G7"], ["C", "D7"], ["G7", "C"]]
B_ = [[(0, 1, 84), (1, .5, 81), (1.5, .5, 77), (2, 1, 81), (3, 1, 84)], [(0, 1, 83), (1, .5, 79), (1.5, .5, 76), (2, 2, 79)],
      [(0, .5, 81), (.5, .5, 78), (1, .5, 81), (1.5, .5, 84), (2, .5, 86), (2.5, .5, 84), (3, 1, 81)], [(0, .5, 83), (.5, .5, 81), (1, .5, 79), (1.5, .5, 77), (2, 1.5, 76), (3.5, .5, 79)]]
BC = [["F", "Fm"], ["C", "A7"], ["D7", "D7"], ["G7", "C"]]
def twostep(t0, t1, mel, ch, lead="whistle", q=.5, tp=0, full=True, vel=1.0):
    t, k = t0, 0
    while t < t1 - .05:
        b, c = mel[k % 4], ch[k % 4]
        for i in range(4):
            tt = t + i * q
            if tt >= t1 - .02: break
            bass, pah = CH[c[i // 2]]
            if i % 2 == 0: add("tuba", I.brass(I.m2f(bass[(i // 2) % 2] + tp), q * .7, .7 * vel, r_()), tt, -.1, .5)
            for h in ([.5] if i % 2 == 0 else [0, .5]):
                if tt + h * q < t1:
                    for j, m in enumerate(pah): add("banjo", I.pluck(I.m2f(m + 12 + tp), (.55 if h else .7) * vel, r_(), .45, .75), tt + h * q + j * .006, .3, .2)
            if full:
                if i % 2: add("snare", I.snare(.42 * vel, r_()), tt, .12, .32)
                else: add("snare", I.brush(.4, r_()), tt, .12, .4)
        for (bt, ln, m) in b:
            tt = t + bt * q
            if tt >= t1 - .05: break
            f = I.m2f(m + tp)
            if lead == "whistle": add("lead", I.fife(f, ln * q * .9, .6, r_()), tt, -.2, .28); add("lead", I.pluck(f, .7, r_(), .6, .7), tt, .1, .3)
            elif lead == "glock": add("lead", I.glock(f, .5, r_()), tt, -.1, .24); add("lead", I.pluck(f, .7, r_(), .6, .7), tt, .1, .3)
            else: add("lead", I.brass(f / 2, ln * q * .8, .6, r_(), "horn"), tt, -.1, .3); add("lead", I.fife(f, ln * q * .9, .6, r_()), tt, .2, .2)
        t += 4 * q; k += 1
def lullaby(t0, t1, golden=False):
    seq = [(0, 76), (1, 79), (2, 84), (3, 83), (4, 81), (5, 79), (6, 76), (7, 74), (8, 72), (9, 76), (10, 79), (11, 76)]
    for i, (b, m) in enumerate(seq):
        t = t0 + b * .33
        if t < t1: add("box", I.musicbox(I.m2f(m), .6, r_()), t, .1 * (-1) ** i, .5)
    for i in range(int((t1 - t0) / 1.32) + 1):
        d = min(1.32, t1 - t0 - i * 1.32)
        if d > .2: add("pad", I.pad([I.m2f(x) for x in ([60, 64, 67] if i % 2 == 0 else [57, 60, 65])], d, .4, r_(), .2, .3), t0 + i * 1.32, 0, .3)
def sour(t0, t1):
    t, k = t0, 0; ln = [69, 68, 69, 64, 65, 64, 62, 59]
    while t < t1 - .1:
        add("tuba", I.brass(I.m2f([33, 40][k % 2]), .3, .6, r_()), t, -.1, .5)
        add("lead", I.pluck(I.m2f(ln[k % 8] + 12), .7, r_(), .6, .6), t, .1, .35); add("banjo", I.pluck(I.m2f([64, 63][k % 2]), .5, r_(), .4, .7), t + .25, .3, .25)
        add("banjo", I.pluck(I.m2f([60, 57][k % 2]), .5, r_(), .4, .7), t + .25, .3, .25); t += .5; k += 1
def stab(t, ms, v=.8):
    for m in ms: add("stab", I.brass(I.m2f(m), .16, v, r_(), "stab"), t, 0, .3)
    add("snare", I.cymbal(.35, r_(), 1.6), t, .1, .25)
lullaby(0, fr(95)); stab(fr(95), [60, 64, 67, 72])
twostep(fr(110), fr(150), A[2:], AC[2:] * 2, "glock")
twostep(fr(150), fr(380), A, AC, "whistle")
twostep(fr(380), fr(502), B_, BC, "glock", full=False, vel=.85)
stab(fr(503), [55, 59, 62, 67]); twostep(fr(503), fr(692), A, AC, "horn", q=.44, tp=0)
twostep(fr(692), fr(822), B_, BC, "whistle"); twostep(fr(822), fr(955), A, AC, "glock", full=False, vel=.8)
add("stab", I.brass(I.m2f(50), .5, .8, r_(), "stab", fall=-3), fr(984), 0, .5); add("stab", I.brass(I.m2f(44), .9, .8, r_(), "stab", fall=-4), fr(1003), 0, .5)
sour(fr(1020), fr(1061)); lullaby(fr(1064), fr(1136)); stab(fr(1137), [60, 64, 67])
twostep(fr(1137), fr(1256), A, AC, "horn"); add("stab", I.brass(I.m2f(51), .9, .8, r_(), "stab", fall=-5), fr(1274), 0, .5)
add("roll", I.snare_roll(0, 1.0, .15, .5, r_()) if False else np.zeros(10), fr(1274))
sour(fr(1322), fr(1535)); lullaby(fr(1535), fr(1580)); stab(fr(1583), [59, 62, 67, 71])
twostep(fr(1604), fr(1777), B_, BC, "horn", q=.47); stab(fr(1777), [60, 64, 67, 72])
twostep(fr(1778), fr(1824), A[2:], AC[2:] * 2, "horn", q=.383); lullaby(fr(1824), fr(1854))
ir = make_ir(.7, 7); wet = {"tuba": .06, "snare": .12, "banjo": .12, "lead": .2, "box": .35, "pad": .3, "stab": .2, "roll": 0}
def lead_eq(x): return hp(x, 90)
music = np.zeros((2, N))
for k, b in tr.items():
    if not np.any(b): continue
    y = b * 1.0; y = y + wet[k] * convolve_st(b, ir)[:, :b.shape[1]]; music += y[:, :N]
music = lead_eq(music); music = signal.lfilter(*signal.butter(1, 9000 / (SR / 2)), music)
# even out sections: slow gain toward one momentary level
M = momentary(music); tc = np.arange(len(M)) * .01 + .2; ok = M > -60; ref = np.median(M[ok])
g = np.interp(np.arange(N) / SR, tc, ndimage.gaussian_filter1d(np.where(ok, np.clip(ref - M, -8, 8), 0), 60)); music *= dbg(g * .7)
# ---------------- SFX: recordings (Freesound clips from FSD50K, all CC0) ----------------
J = json.load(open("dev.json")); used = {}; S = {}
def raw(i):
    if i not in S:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"raw/{i}.wav", "-ar", str(SR), "-ac", "1", f"out/_{i}.wav"], check=True); S[i] = read_wav(f"out/_{i}.wav")[0].reshape(-1); os.remove(f"out/_{i}.wav")
    return S[i]
def onset(x, a=0.0, n=0, thr=.25, gap=.18):
    """start of the n-th loud event after a seconds"""
    e = ndimage.uniform_filter1d(np.abs(x), ns(.01)); on = np.flatnonzero(e > thr * e.max()); on = on[on >= ns(a)]
    ev = [on[0]] + [q for p, q in zip(on[:-1], on[1:]) if q - p > ns(gap)]; return max(0, ev[min(n, len(ev) - 1)] - ns(.012)) / SR
sfx = np.zeros((2, N + ns(6)))
def cue(f, i, name, lu, dur, at="onset", n=0, a=0.0, p=0.0, fin=.004, fout=.08, rate=1.0, thr=.25, lead=0.0):
    x = raw(i); s = onset(x, a, n, thr) if at == "onset" else at; y = x[ns(s): ns(s + dur * rate)]
    if rate != 1: y = signal.resample(y, int(len(y) / rate))
    y = hp(fades(y, fin, fout), 60); L = momentary_max(st(np.pad(y, (0, max(0, ns(.45) - len(y))))))
    place(sfx, pan(y, p), max(0, fr(f) - lead), dbg(-16 + lu - 6 - L)); used.setdefault(i, []).append((name, f))
SN, CHR, APP, BOO, GASP, SCI, DOGS, BARK, HORN, APPLE, GULP, RUN, YAWN, SQK, THUD, SWH, GUN, FLY, BURP, CAR = "108522 139973 108510 333391 232472 162901 117271 118961 164626 169188 193416 181572 240139 217767 101362 192053 148828 167455 165600 250009".split()
cue(4, SN, "ronquido", -3, 2.6, p=-.1, fout=.4); cue(48, RUN, "corredores al fondo", -9, 1.5, fin=.3, fout=.3, p=.2)
cue(95, APP, "aplausos", -6, 1.9, fin=.05, fout=.7); cue(97, YAWN, "bostezo", -5, .8, fout=.2)
cue(150, CHR, "público en la salida", -9, 4.5, fin=.4, fout=1.2)
for f in (228, 240, 252, 264, 276): pass
cue(311, SWH, "barrido", -9, .35); cue(331, SWH, "barrido", -9, .35, p=.2)
cue(425, SCI, "tijeras: abre", -4, .5, n=0); cue(452, SCI, "tijeras: corta", -1, 1.0, n=1, p=.1); cue(478, THUD, "tela al suelo", -11, .4)
cue(502, GUN, "disparo de salida", 0, 1.2, fout=.5); cue(505, CHR, "público", -5, 3.0, a=1, at=1.0, fin=.15, fout=.9); cue(508, RUN, "carrera", -5, 3.0, fin=.1, fout=.4)
cue(606, DOGS, "perros", -2, 2.8, fout=.4, p=-.2); cue(612, RUN, "carrera", -7, 2.5, fout=.3); cue(655, BARK, "ladrido", -2, .7, p=-.3)
cue(738, CAR, "motor de coche antiguo", -5, 2.9, a=.0, thr=.12, fin=.25, fout=.6, p=.1); cue(792, HORN, "bocina", -5, .5, rate=.85, p=.2)
cue(824, RUN, "carrera", -10, 2.0, fin=.1, fout=.3); cue(902, SWH, "salto", -8, .35)
cue(927, APPLE, "mordisco", 0, .55); cue(938, APPLE, "mordisco", -1, .9, n=2); cue(966, FLY, "moscas", -8, 1.7, fin=.2, fout=.3); cue(990, BURP, "arcada", -4, .41)
cue(1078, THUD, "cae al suelo", 0, .6); cue(1100, SN, "ronquido", -4, 1.2, n=1, fout=.3)
cue(1182, CHR, "ovación", 1, 2.9, at=1.0, fin=.12, fout=.5); cue(1190, APP, "aplausos", -4, 2.6, fin=.2, fout=.4); cue(1272, GASP, "el público se sorprende", -1, .8, thr=.2); cue(1288, HORN, "bocina", 0, .8, rate=.85); cue(1296, BOO, "abucheo", 1, 1.4, fin=.15, fout=.5)
cue(1340, APP, "aplausos", -8, 3.0, fin=.4, fout=.8); cue(1470, GULP, "trago", 0, 1.0, fout=.2); cue(1500, SQK, "rata", -2, .9, p=-.3)
cue(1537, SN, "ronquido", -3, 1.4, fout=.1); cue(1584, GASP, "despierta de golpe", -1, .7, n=2, thr=.2)
for k, f in enumerate((1608, 1615, 1622)): cue(f, THUD, "se sacude", -8, .18, rate=1.6, p=(-1) ** k * .2)
cue(1639, SWH, "arranca", -4, .35); cue(1642, RUN, "carrera", -4, 4.2, fout=.8)
cue(1783, CHR, "ovación final", 1, 2.0, at=1.0, fin=.1, fout=.9); cue(1786, APP, "aplausos", -4, 2.0, fin=.1, fout=.7); cue(1847, THUD, "cae dormido", -1, .25)
sfx = sfx[:, :N]
# ---------------- mix: voice untouched, music about 9-10 LU under it (house standard), ducked 3 dB more in speech ----------------
music *= dbg(-16 - 9.5 - integrated(music))
va = np.zeros(int(DUR * 1000) + 2)
for w in words: va[max(0, int(w["s"] * 1000) - 80): int(w["e"] * 1000) + 120] = 1
dk = ndimage.gaussian_filter1d(va, 90); music *= dbg(np.interp(np.arange(N) / SR, np.arange(len(va)) / 1000, 1.2 - 3.4 * dk))
sfx *= dbg(np.interp(np.arange(N) / SR, np.arange(len(va)) / 1000, -1.5 * dk))
mix = voice + music + sfx; G = dbg(-14 - integrated(mix)); voice, music, sfx, mix = [x * G for x in (voice, music, sfx, mix)]
def limit(x, c=dbg(-1.3)):
    pk = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)[:4 * N].reshape(N, 4).max(1); gr = np.minimum(1, c / np.maximum(pk, 1e-9)); L = ns(.004)
    g1 = ndimage.minimum_filter1d(gr, 2 * L + 1); return x * ndimage.uniform_filter1d(ndimage.minimum_filter1d(g1, ns(.02)), ns(.012))
mix = fades(limit(mix), .003, .05)
for n, x in (("mix", mix), ("stem_voice", voice), ("stem_music", music), ("stem_sfx", sfx)): write_wav(f"out/{n}.wav", x)
sp = np.interp(np.arange(len(momentary(voice))) * .01 + .2, np.arange(len(va)) / 1000, dk) > .9
print("mix", round(integrated(mix), 1), "LUFS  peak", round(true_peak(mix), 1), "| voice", round(integrated(voice), 1), "music", round(integrated(music), 1), "sfx", round(integrated(sfx), 1), "| voice over bed, median / p10 (LU):", *np.round(np.percentile((momentary(voice) - momentary(music + sfx))[sp], [50, 10]), 1))
with open("../sfx.md", "w") as f:
    f.write("# Efectos de sonido: grabaciones reales, licencia CC0 (FSD50K / Freesound)\n| Clip | Título | Autor | Uso (fotograma) | Enlace |\n|---|---|---|---|---|\n")
    for i, u in used.items(): f.write(f"| {i} | {J[i]['title']} | {J[i]['uploader']} | {', '.join(f'{a} ({b})' for a, b in u)} | https://freesound.org/s/{i}/ |\n"); assert "zero" in J[i]["license"].lower() or "publicdomain" in J[i]["license"].lower(), i
