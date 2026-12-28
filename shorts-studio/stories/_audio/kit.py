"""Shared audio kit of the series. env TOTAL = frames; run from stories/<film>/audio. Voice + own synthesized music + CC0 recordings (FSD50K)."""
import json, os, re, subprocess
import numpy as np
from scipy import ndimage, signal
from dsp import SR, ns, dbg, lp, hp, rng, pan, st, place, fades, make_ir, convolve_st, integrated, momentary_max, momentary, true_peak, read_wav, write_wav
import instruments as I
HERE = os.path.dirname(os.path.abspath(__file__)); TOTAL = int(os.environ["TOTAL"]); DUR = TOTAL / 30; N = ns(DUR); fr = lambda f: f / 30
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
def roll(a, b, v0=.12, v1=.5):
    """snare roll between two frames"""
    for t, v in I.snare_roll(0, fr(b - a), v0, v1, r_()): add("snare", I.snare(v, r_(), dur=.12), fr(a) + max(0, t), .1, .3)
def fall(f, m): add("stab", I.brass(I.m2f(m), .8, .8, r_(), "stab", fall=-5), fr(f), 0, .5)
def finish_music():
    global music
    ir = make_ir(.7, 7); wet = {"tuba": .06, "snare": .12, "banjo": .12, "lead": .2, "box": .35, "pad": .3, "stab": .2, "roll": 0}
    music = np.zeros((2, N))
    for k, b in tr.items():
        if not np.any(b): continue
        y = b + wet.get(k, .15) * convolve_st(b, ir)[:, :b.shape[1]]; music += y[:, :N]
    music = hp(music, 90); music = signal.lfilter(*signal.butter(1, 9000 / (SR / 2)), music)
    M = momentary(music); tc = np.arange(len(M)) * .01 + .2; ok = M > -60; ref = np.median(M[ok])
    g = np.interp(np.arange(N) / SR, tc, ndimage.gaussian_filter1d(np.where(ok, np.clip(ref - M, -8, 8), 0), 60)); music *= dbg(g * .7)
# ---------------- SFX: recordings (Freesound clips from FSD50K, all CC0) ----------------
J = json.load(open(HERE + "/dev.json")); used = {}; S = {}
def raw(i):
    if i not in S:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{HERE}/../raw/{i}.wav", "-ar", str(SR), "-ac", "1", f"out/_{i}.wav"], check=True); S[i] = read_wav(f"out/_{i}.wav")[0].reshape(-1); os.remove(f"out/_{i}.wav")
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
def finish():
    global music, sfx, voice
    finish_music()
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
