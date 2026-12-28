"""Emu war: mock-heroic march (own melody) + CC0 recordings. TOTAL=1908 python build.py"""
import sys; sys.path.insert(0, "../../_audio"); from kit import *
import kit
CH.update({"Gm": ([43, 38], [55, 58, 62]), "Eb": ([39, 46], [55, 58, 63]), "Cm": ([36, 43], [55, 60, 63]), "D": ([38, 45], [54, 57, 62]), "Bb": ([46, 41], [53, 58, 62]), "G": ([43, 38], [55, 59, 62]), "Em": ([40, 47], [55, 59, 64])})
W = [[(0, .75, 74), (.75, .25, 74), (1, .5, 79), (1.5, .5, 81), (2, 1, 82), (3, .5, 81), (3.5, .5, 79)], [(0, .75, 78), (.75, .25, 78), (1, .5, 81), (1.5, .5, 78), (2, 1.5, 74), (3.5, .5, 74)],
     [(0, .5, 75), (.5, .5, 79), (1, .5, 82), (1.5, .5, 79), (2, .5, 84), (2.5, .5, 82), (3, 1, 79)], [(0, .5, 81), (.5, .5, 79), (1, .5, 78), (1.5, .5, 76), (2, 1, 79), (3, .5, 74), (3.5, .5, 74)]]
WC = [["Gm", "Gm"], ["D", "D"], ["Eb", "Cm"], ["D", "Gm"]]
V = [[(0, .5, 74), (.5, .5, 79), (1, .5, 83), (1.5, .5, 79), (2, .75, 86), (2.75, .25, 84), (3, 1, 83)], [(0, .5, 84), (.5, .5, 81), (1, .5, 78), (1.5, .5, 81), (2, 1.5, 79), (3.5, .5, 74)],
     [(0, .5, 76), (.5, .5, 79), (1, .5, 84), (1.5, .5, 88), (2, 1, 86), (3, 1, 83)], [(0, .5, 84), (.5, .5, 83), (1, .5, 81), (1.5, .5, 78), (2, 1, 79), (3, .5, 86), (3.5, .5, 79)]]
VC = [["G", "Em"], ["D", "G"], ["C", "G"], ["D", "G"]]
twostep(0, fr(137), W, WC, "horn", q=.5); stab(fr(137), [55, 59, 62, 67]); twostep(fr(151), fr(190), V, VC, "horn", q=.42)
twostep(fr(193), fr(321), V[2:] + V[:2], VC[2:] + VC[:2], "whistle", q=.47)
twostep(fr(321), fr(434), W, WC, "glock", full=False, vel=.8); stab(fr(435), [58, 62, 65, 70]); twostep(fr(449), fr(481), V, VC, "horn", q=.45)
roll(481, 508); stab(fr(510), [55, 59, 62, 67]); twostep(fr(543), fr(690), W, WC, "horn", q=.46)
twostep(fr(694), fr(772), W, WC, "horn", q=.4); fall(804, 43)
twostep(fr(832), fr(904), W, WC, "glock", full=False, vel=.7); twostep(fr(904), fr(982), V, VC, "whistle", full=False, vel=.7); roll(984, 1031, .05, .75)
twostep(fr(1034), fr(1108), W, WC, "horn", q=.36); fall(1134, 44); fall(1148, 38)
twostep(fr(1170), fr(1257), V, VC, "glock", q=.47); twostep(fr(1257), fr(1365), V, VC, "whistle", q=.33)
twostep(fr(1366), fr(1460), W, WC, "glock", full=False, vel=.7); stab(fr(1467), [55, 58, 62, 67]); twostep(fr(1478), fr(1513), W, WC, "horn", q=.4)
twostep(fr(1513), fr(1608), W, WC, "whistle", q=.62, full=False, vel=.7)
twostep(fr(1608), fr(1698), W, WC, "glock", q=.5, full=False); fall(1738, 39)
roll(1792, 1826, .06, .5); stab(fr(1828), [55, 59, 62, 67]); twostep(fr(1828), fr(1893), V[2:], VC[2:] * 2, "horn", q=.46); stab(fr(1893), [55, 59, 62, 67])
MG, GOB, SQ, GEESE, TRUCK, OLD, LATCH, GRAV, RUN, TYPE, CHR, APP, THUD, SWH, APPLE, GASP, CLANK, BOOM = "417688 233106 233100 425488 433866 192053 399449 422743 181572 204465 139973 108510 101362 162887 169188 232472 399453 388329".split()
import glob
def mg(f, n, lu=-1, p=0.):  # bursts of the gun
    for k in range(n): cue(f + k * 24, MG, "ráfaga", lu, .72, p=p, fout=.12)
cue(2, GOB, "emú (grabación de ganso)", -9, 1.2, p=.3); cue(79, THUD, "señala", -9, .3); cue(97, SQ, "graznido", -3, .6, p=.3)
cue(148, CHR, "ovación", -1, 1.5, at=1.0, fin=.06, fout=.5); cue(150, APP, "aplausos", -6, 1.4, fin=.05, fout=.4); cue(166, GOB, "emú", -5, .8)
cue(193, RUN, "estampida", -2, 2.5, fin=.15, fout=.3); cue(200, GEESE, "bandada", -8, 2.2, fin=.2, fout=.4); cue(272, APPLE, "comen trigo", -3, .5); cue(284, APPLE, "comen trigo", -2, .8, n=1); cue(300, APPLE, "comen trigo", -4, .6, n=2)
for i in range(3): cue(366 + 3 * i, THUD, "sombrero militar", -5, .3, rate=1.4, p=(i - 1) * .4)
cue(434, LATCH, "idea: ametralladora", -3, .5); cue(511, CHR, "celebran", -5, 1.0, at=1.0, fin=.05, fout=.4)
cue(590, THUD, "llega el soldado", -4, .3); cue(596, THUD, "llega el soldado", -4, .3); cue(620, CLANK, "ametralladora", -2, .5); cue(628, CLANK, "ametralladora", -2, .5, n=1)
for i in range(9): cue(652 + i * 2.6, THUD, "caja de munición", -4, .2, rate=1.2, p=(i % 5 - 2) * .2)
mg(718, 2, -2, -.3); cue(731, RUN, "los emús se dispersan", -3, 1.9, fin=.1, fout=.4, p=.3); cue(736, GEESE, "graznidos", -6, 1.4, fout=.3); mg(772, 2, -3, .4); cue(806, SQ, "emú tan tranquilo", -2, .6)
for f in (842, 850, 862): cue(f, SWH if SWH != "0" else THUD, "asoma", -10, .25, rate=1.5)
cue(904, RUN, "pasos de mil emús", -8, 2.6, fin=.5, fout=.3, rate=.7); cue(1031, MG, "ráfaga", 1, .75); cue(1053, MG, "ráfaga", 0, .8); cue(1070, GEESE, "huyen", -3, 1.3, fout=.3); cue(1072, RUN, "huyen", -3, 1.3, fout=.3)
cue(1108, MG, "ráfaga", -1, .76); cue(1131, CLANK, "se atasca", 2, .7, n=2); cue(1146, LATCH, "se atasca", -1, .5)
cue(1172, CLANK, "montan el arma", -6, .6); cue(1213, THUD, "arma al camión", 1, .4); cue(1216, CLANK, "arma al camión", -3, .5, n=1)
cue(1240, OLD, "camión", -3, 4.0, thr=.12, fin=.3, fout=.4)
for k in range(9): cue(1262 + k * 11.4, CLANK if k % 2 else THUD, "baches", -5, .3, n=k % 3)
cue(1300, RUN, "emús adelantan", -4, 2.1, fin=.2, fout=.3); cue(1330, SQ, "graznido", -2, .6, p=.4); cue(1383, GASP, "asombro", -2, .8, thr=.2)
for k in range(5): cue(1433 + k * 6, CLANK, "balas rebotan", -5, .22, rate=1.8, n=k % 3, p=.2)
cue(1465, BOOM, "¡tanque!", -1, 1.4, fout=.6)
cue(1513, GRAV, "se retiran", -3, 3.0, fin=.2, fout=.5); cue(1577, SQ, "se despiden", -3, .6, p=-.3); cue(1584, GOB, "se despiden", -4, .9, p=.3)
cue(1608, GRAV, "granjeros", -5, 1.1, fout=.2); cue(1698, TYPE, "oficina", -9, 2.6, fin=.2, fout=.5); cue(1759, SQ, "asoma el emú", 0, .6, p=.4); cue(1772, GOB, "emú", -4, .5, p=.3)
cue(1793, GOB, "emú", -3, .9); cue(1830, CHR, "ovación final", 0, 2.4, at=1.0, fin=.06, fout=.8); cue(1832, APP, "aplausos", -5, 2.3, fin=.1, fout=.7)
kit.finish()
