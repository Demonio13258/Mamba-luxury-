"""Molasses flood: 1919 two-step (own melodies), a lament, CC0 recordings. TOTAL=1936 python build.py"""
import sys; sys.path.insert(0, "../../_audio"); from kit import *
import kit
CH.update({"E7": ([40, 47], [56, 59, 62])})
def pads(a, b, seq, v=.45, step=1.6):
    t, k = fr(a), 0
    while t < fr(b) - .2: add("pad", I.pad([I.m2f(x) for x in seq[k % len(seq)]], min(step, fr(b) - t), v, r_(), .2, .4), t, 0, .5); t += step; k += 1
M1 = [[(0, .5, 72), (.5, .5, 76), (1, .75, 79), (1.75, .25, 78), (2, .5, 79), (2.5, .5, 81), (3, 1, 76)], [(0, .5, 77), (.5, .5, 74), (1, .75, 77), (1.75, .25, 76), (2, .5, 77), (2.5, .5, 79), (3, 1, 74)],
      [(0, .5, 76), (.5, .5, 79), (1, .5, 84), (1.5, .5, 83), (2, .75, 81), (2.75, .25, 80), (3, 1, 81)], [(0, .5, 79), (.5, .5, 77), (1, .5, 76), (1.5, .5, 74), (2, 1, 72), (3, .5, 67), (3.5, .5, 71)]]
C1 = [["C", "C"], ["Dm", "G7"], ["C", "F"], ["G7", "C"]]
M2 = [[(0, .5, 69), (.5, .5, 72), (1, .5, 76), (1.5, .5, 75), (2, 1, 76), (3, .5, 72), (3.5, .5, 69)], [(0, .5, 71), (.5, .5, 74), (1, .5, 77), (1.5, .5, 74), (2, 1, 71), (3, 1, 68)]] * 2
C2 = [["Am", "Am"], ["Dm", "E7"], ["Am", "Dm"], ["E7", "Am"]]
twostep(0, fr(52), M1, C1, "whistle", q=.45); fall(52, 44); roll(56, 82, .08, .7); twostep(fr(82), fr(133), M2, C2, "horn", q=.32)
twostep(fr(135), fr(204), M2, C2, "glock", full=False, vel=.75); twostep(fr(204), fr(274), M1, C1, "horn", q=.42)
twostep(fr(274), fr(332), M1[2:], C1[2:] * 2, "whistle", q=.4); stab(fr(332), [60, 64, 67, 72]); twostep(fr(348), fr(464), M1, C1, "glock", full=False, vel=.75); stab(fr(468), [60, 64, 67, 72])
fall(515, 40); twostep(fr(556), fr(612), M2, C2, "glock", full=False, vel=.8); twostep(fr(612), fr(715), M1, C1, "whistle", q=.44)
twostep(fr(715), fr(771), M2, C2, "glock", full=False, vel=.7); twostep(fr(771), fr(858), M1, C1, "horn", q=.43); twostep(fr(866), fr(934), M1, C1, "whistle", q=.55, full=False, vel=.7); roll(945, 994, .05, .85)
stab(fr(997), [44, 50, 56, 62], .95); twostep(fr(1033), fr(1207), M2, C2, "horn", q=.31); twostep(fr(1207), fr(1325), M2, C2, "horn", q=.29, tp=2)
pads(1335, 1399, [[57, 60, 64], [53, 57, 60]], .5, 1.1)
for i, m in enumerate((76, 74, 72, 69)): add("box", I.musicbox(I.m2f(m), .5, r_()), fr(1345 + i * 13), .1, .4)
twostep(fr(1399), fr(1478), M2, C2, "glock", q=.5, full=False, vel=.8); fall(1484, 39); stab(fr(1517), [55, 59, 62, 67]); twostep(fr(1549), fr(1618), M2, C2, "horn", q=.48, full=False); fall(1620, 38)
twostep(fr(1652), fr(1722), M1, C1, "whistle", q=.42); fall(1732, 43); twostep(fr(1748), fr(1780), M2, C2, "glock", q=.5, full=False)
twostep(fr(1780), fr(1866), M1, C1, "glock", q=.58, full=False, vel=.65); twostep(fr(1870), fr(1900), M2, C2, "glock", q=.5, full=False, vel=.6); fall(1902, 45)
DRIP, GATE, CREAK, BLAST, BURST, SPL, POUR, BELL, GAV, HOSE, WHI, HORSE, GLASS, WOOD, CRACK, BOOM, SEA, THU, BRUSH, COIN, BOIL, CROWD, SCREAM, RUN, THUD, CLANK, GASP, CARR, SW = "388506 399453 429130 434430 411691 425824 393323 323782 80448 340718 407394 388391 389804 400653 164472 388329 390153 394071 409608 423337 415892 424866 0 181572 101362 399453 232472 113524 162887".split()
cue(0, CROWD, "gente en la calle", -9, 1.9, fin=.2, fout=.4); cue(52, THU, "retumba", -3, 2.6, fin=.3, fout=.4, thr=.1); cue(76, GASP, "gritos ahogados", -1, .8, thr=.2); cue(80, RUN, "corren", -3, 1.7, fin=.05, fout=.3)
for k, f in enumerate((140, 152, 166, 180, 192)): cue(f, DRIP, "goteo", -4, .3, n=k)
cue(170, SW, "señala", -10, .25); cue(206, SEA, "puerto", -9, 2.2, fin=.3, fout=.4, at=2.0)
for i in range(9): cue(212 + i * 5, THUD, "barriles", -6, .16, rate=.8, p=(-1) ** i * .3)
for i in range(8): cue(279 + i * 7.4, CLANK, "chapas del tanque", -3, .28, n=i % 3, rate=.9 + .04 * i, p=(-1) ** i * .3)
cue(331, CLANK, "tapa del tanque", 1, .8, n=1, rate=.8)
cue(377, POUR, "echan agua", -2, .9, fin=.03, fout=.2); cue(470, SW, "listo", -8, .25)
cue(508, CREAK, "el tanque gime", 3, 1.4, rate=.55, fout=.4); cue(516, GASP, "se asustan", -5, .7, thr=.2)
for k in range(7): cue(560 + k * 7, DRIP, "gotera", -4, .22, n=k, p=(-1) ** k * .4)
for k in range(8): cue(618 + k * 12, DRIP, "gotera", -7, .22, n=k, p=(-1) ** k * .4)
cue(640, SPL, "cubo", -6, .5); cue(672, RUN, "se va con el cubo", -10, 1.2, rate=.7, fin=.05, fout=.3)
for k in range(5): cue(772 + k * 11, BRUSH, "brocha", 1, .33, n=k % 3, p=.2)
cue(832, SW, "queda marrón", -7, .3); cue(866, CROWD, "mediodía", -8, 2.2, at=3.0, fin=.3, fout=.4); cue(897, BELL, "campana del mediodía", -5, 1.6, fout=.5, p=.4)
cue(944, CREAK, "el tanque cruje", 2, 1.7, rate=.5, fin=.05, fout=.2); cue(975, CRACK, "saltan remaches", -1, .3); cue(984, CRACK, "saltan remaches", 0, .3, rate=1.2)
cue(996, BOOM, "revienta", 3, 1.7, fout=.7); cue(998, BLAST, "revienta", -2, 1.5, fout=.6); cue(1000, SPL, "melaza", 2, 1.0, rate=.6); cue(1005, GLASS, "cristales", -4, 1.0, fout=.3)
cue(1030, THU, "la ola", -5, 3.0, fin=.2, fout=.4, thr=.1); cue(1036, BOIL, "melaza", -7, 2.8, fin=.2, fout=.4); cue(1036, RUN, "corren", -8, 2.8, fout=.3); cue(1097, SPL, "la ola rompe", 1, .9, rate=.55)
cue(1121, HORSE, "caballo", -5, 2.6, fin=.05, fout=.3, rate=1.4); cue(1124, THU, "la ola", -7, 2.6, fin=.1, fout=.3, thr=.1, a=2)
cue(1213, WOOD, "arranca la casa", 0, .8, rate=.7); cue(1216, BOOM, "arranca la casa", -4, .9, fout=.4); cue(1222, GLASS, "cristales", -2, .7, fout=.2); cue(1248, CLANK, "vagón", 0, .7, n=1, rate=.7); cue(1250, SPL, "vagón", -4, .7, rate=.6); cue(1283, CREAK, "vías que se doblan", 1, 1.1, rate=.6); cue(1286, CLANK, "vías", 1, .8, n=2, rate=.6); cue(1290, SPL, "melaza", -1, .9, rate=.6)
cue(1345, BELL, "campana", -2, 1.7, fin=.02, fout=.6, a=1.0); cue(1446, SW, "¡una bomba!", -6, .3); cue(1517, GAV, "mazo", 4, .5)
for k in range(8): cue(1521 + k * 3, COIN, "monedas", -4, .3, rate=1 + .05 * k, p=(-1) ** k * .2)
cue(1552, BOIL, "todo pegajoso", -4, 1.4, fin=.1, fout=.2); cue(1598, POUR, "cubo de agua", 0, .9, fin=.03, fout=.2)
cue(1660, HOSE, "bomba de los bomberos", -4, 1.7, fin=.1, fout=.3); cue(1665, POUR, "chorro", 0, 1.5, a=.4, fin=.05, fout=.3); cue(1710, SEA, "puerto", -7, 2.2, at=2.0, fin=.2, fout=.4); cue(1738, SPL, "pez", 0, .5); cue(1764, SPL, "pez", 1, .6)
for k in range(5): cue(1785 + k * 16, SW, "abanico", -12, .22, p=-.2)
for k, f in enumerate((1906, 1920)): cue(f, DRIP, "gota final", 0, .35, n=k)
kit.finish()
