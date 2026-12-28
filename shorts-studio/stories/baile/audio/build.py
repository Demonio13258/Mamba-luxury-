"""Dancing plague of 1518: own medieval-style dance (D dorian, pipe, drum, lute), CC0 recordings. TOTAL=2014 python build.py
One beat = 13 frames, the same grid the dancers hop on (cast.ts BEAT)."""
import sys; sys.path.insert(0, "../../_audio"); from kit import *
import kit
B = 13
E1 = [[(0, 1, 74), (1, .5, 76), (1.5, .5, 77), (2, 1, 76), (3, .5, 74), (3.5, .5, 72)], [(0, 1, 74), (1, .5, 69), (1.5, .5, 72), (2, 2, 74)],
      [(0, .5, 77), (.5, .5, 79), (1, 1, 81), (2, .5, 79), (2.5, .5, 77), (3, 1, 76)], [(0, .5, 74), (.5, .5, 76), (1, .5, 72), (1.5, .5, 71), (2, 2, 74)]]
E2 = [[(0, 1, 81), (1, .5, 79), (1.5, .5, 81), (2, .5, 83), (2.5, .5, 81), (3, 1, 79)], [(0, .5, 77), (.5, .5, 79), (1, 1, 81), (2, 1, 76), (3, 1, 76)],
      [(0, .5, 77), (.5, .5, 76), (1, .5, 74), (1.5, .5, 76), (2, .5, 77), (2.5, .5, 79), (3, 1, 81)], [(0, .5, 79), (.5, .5, 77), (1, .5, 76), (1.5, .5, 72), (2, 2, 74)]]
RT = [[50, 50], [50, 48], [53, 48], [48, 50]]
def dance(f0, f1, mel, lead="pipe", band=1.0, tp=0, slow=1, start=0):
    """band 0 = lute only, 1 = with drum and drone"""
    q = B * slow / 30; f0 = -(-f0 // B) * B; t, k = fr(f0), start
    while t < fr(f1) - .05:
        for i in range(4):
            tt = t + i * q
            if tt >= fr(f1) - .05: break
            root = RT[k % 4][i // 2] + tp
            add("banjo", I.pluck(I.m2f(root), .8, r_(), .5, .9), tt, -.15, .42); add("banjo", I.pluck(I.m2f(root + 12), .5, r_(), .45, .6), tt + q / 2, .25, .24); add("banjo", I.pluck(I.m2f(root + 7), .55, r_(), .45, .7), tt + .012, .2, .26)
            if band:
                add("snare", I.timpani(I.m2f(38 if i % 2 == 0 else 43), (.62 if i % 2 == 0 else .4) * band, r_(), .5), tt, 0, .5)
                for h, v in ((.5, .3), (.75, .22)) if i % 2 else ((.5, .26),):
                    if tt + h * q < fr(f1): add("snare", I.snare(v * band, r_(), dur=.1, snappy=.4), tt + h * q, .12, .3)
        if band and t + .3 < fr(f1): add("pad", I.pad([I.m2f(50 + tp), I.m2f(57 + tp)], min(4 * q, fr(f1) - t), .4, r_(), .1, .15), t, 0, .28)
        for bt, ln, m in mel[k % 4]:
            tt = t + bt * q
            if tt >= fr(f1) - .05: break
            f = I.m2f(m + tp)
            if lead == "pipe": add("lead", I.fife(f, ln * q * .88, .65, r_()), tt, -.15, .34); add("lead", I.pluck(f, .55, r_(), .6, .6), tt, .15, .22)
            elif lead == "lute": add("lead", I.pluck(f, .8, r_(), .6, .8), tt, .05, .42)
            elif lead == "box": add("box", I.musicbox(f, .6, r_()), tt, .1, .4)
            else: add("lead", I.brass(f / 2, ln * q * .8, .55, r_(), "horn"), tt, -.1, .32); add("lead", I.fife(f, ln * q * .88, .55, r_()), tt, .2, .22)
        t += 4 * q; k += 1
dance(0, 94, E1, "lute", 0); dance(104, 170, E1, "lute", .5, start=2); dance(182, 243, E2, "lute", .5)
# 246-304: "no hay fiesta, ni música": only her feet
dance(312, 370, E1, "lute", .5, slow=2); fall(373, 43); dance(416, 446, E1, "box", 0, slow=1); dance(455, 482, E1, "lute", .8)
dance(485, 526, E1, "lute", .4); dance(533, 566, E1, "pipe", .6, start=1); dance(572, 636, E1, "pipe", .8, start=2); dance(637, 712, E2, "horn", 1)
dance(715, 776, E1, "lute", 0); dance(781, 846, E2, "lute", .4); fall(849, 41); dance(884, 916, E1, "lute", 0); roll(918, 932, .15, .6); dance(934, 964, E2, "pipe", 1)
dance(968, 1026, E1, "horn", 1); roll(1029, 1062, .08, .7); dance(1066, 1107, E2, "pipe", 1.1); dance(1118, 1238, E2, "horn", 1.1, tp=2); fall(1254, 43)
dance(1264, 1296, E1, "lute", 0, slow=2); dance(1300, 1335, E1, "lute", 0, start=2); stab(fr(1338), [62, 65, 69, 74]); fall(1357, 38); dance(1378, 1398, E1, "lute", .5)
dance(1401, 1432, E2, "pipe", 1); dance(1442, 1476, E2, "lute", 0); dance(1480, 1552, E1, "lute", .5); dance(1554, 1606, E1, "box", 0, slow=2)
for a, (m1, m2) in ((1612, (62, 69)), (1660, (60, 67))): add("pad", I.pad([I.m2f(x) for x in (50, m1, m2, m1 + 4 if a > 1650 else m1 + 3)], 1.7 if a < 1650 else .9, .5, r_(), .3, .4), fr(a), 0, .5)
for i, m in enumerate((74, 72, 69, 67, 65, 62)): add("box", I.musicbox(I.m2f(m), .5, r_()), fr(1612 + i * 9), .1, .4)
dance(1690, 1758, E1, "lute", 0); dance(1764, 1874, E1, "lute", .4, slow=2, tp=-2); dance(1880, 1924, E2, "lute", .4); dance(1927, 1954, E2, "pipe", 1); fall(1957, 45); dance(1985, 2004, E2, "lute", .8)
WALK, GASP, RUN, THUD, SW, CROWD, CHEER, APPL, BELL, GAV, WOOD, CARR, HORSE, TAMB, BOIL, SQUEAK, GULP, YAWN, COIN, CROWS, PLANK, SLOW = "422854 232472 181572 101362 162887 424866 139973 108510 405029 80448 400653 388391 388391 99860 415892 217767 193416 240139 423337 391841 164472 433880".split()
def feet(a, b, lu=-3, n=1, p=0.0):
    """the dancers' feet, on the beat"""
    k = -(-a // B)
    while k * B < b:
        for j in range(n): cue(k * B + (j * 2) % 5, THUD, "pies que bailan", lu - 3 - 2 * j, .16, rate=1.5 + .12 * ((k + j) % 3), p=p + (-1) ** (k + j) * .25 * (n > 1))
        k += 1
cue(0, WALK, "sale a la calle", -2, 1.2, fout=.2); cue(0, CROWD, "calle", -13, 4.3, at=1.0, fin=.3, fout=.4); feet(84, 176, -3); cue(96, GASP, "se sorprenden", -5, .7, thr=.2)
cue(178, BELL, "campanas de la catedral", -6, 2.0, fout=.6); feet(178, 241, -7); feet(241, 304, 2); cue(266, SW, "sin música", -9, .25)
feet(304, 371, -4); cue(361, YAWN, "agotada", -6, .7, fout=.2); cue(373, THUD, "cae rendida", 3, .4, rate=.7); cue(398, YAWN, "agotada", -5, .5, fout=.2)
cue(434, SW, "se levanta", -6, .25); feet(449, 484, 0); cue(456, GASP, "susto", -4, .7, thr=.2); feet(485, 565, -5); cue(526, SQUEAK, "se contagia", -6, .3); cue(566, SQUEAK, "se contagia", -6, .3, rate=1.15); cue(602, SQUEAK, "se contagia", -6, .3, rate=.9); feet(566, 636, -3, 2); feet(637, 712, 0, 3); cue(637, CROWD, "cuatrocientos bailando", -8, 2.4, at=2.0, fin=.05, fout=.3)
cue(734, WALK, "llegan los médicos", -4, .6, fout=.15); cue(824, BOIL, "sangre que hierve", 0, 1.9, fin=.1, fout=.3); cue(933, GASP, "asombro", -4, .7, thr=.2); feet(921, 964, -2)
feet(966, 1028, -3, 2); cue(1003, WOOD, "abren el salón", -4, .6, rate=.8)
for i, f in enumerate((1032, 1036, 1040)): cue(f, PLANK, "montan el escenario", 0, .3, n=i, rate=.8)
cue(1040, THUD, "cae el escenario", 3, .45, rate=.7); feet(1062, 1107, -4, 2); feet(1108, 1238, -2, 3); cue(1108, CROWD, "la plaza se llena", -8, 4.2, at=.5, fin=.2, fout=.4)
for k in range(9): cue(1066 + 26 * k, TAMB, "pandereta", -7, .25, n=k % 3, p=.3)
for f in (1246, 1254, 1262): cue(f, THUD, "cae agotado", 1, .4, rate=.75, p=(f - 1254) / 20)
cue(1270, YAWN, "agotados", -7, .8, fout=.2); cue(1356, GAV, "prohibido", 4, .5); cue(1400, APPL, "boda", -7, 1.2, fin=.05, fout=.3); cue(1434, SW, "sin tambores", -4, .25)
cue(1478, HORSE, "carro y caballo", -1, 2.5, fin=.1, fout=.3); cue(1553, BELL, "campana de la ermita", -3, 2.6, fout=.8, a=2.0); feet(1553, 1650, -7, 2)
cue(1652, YAWN, "por fin paran", -5, .8, fout=.3); cue(1660, CHEER, "alivio", -9, .9, fin=.1, fout=.3)
for f in (1776, 1791, 1814): cue(f, SW, "aparece la idea", -7, .25)
cue(1826, CROWS, "cuervos", -9, 1.4, fin=.1, fout=.4); feet(1926, 1954, -2); cue(1957, SQUEAK, "mirada", -5, .3, rate=.8); feet(1985, 2010, -1)
kit.finish()
