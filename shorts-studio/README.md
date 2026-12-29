# Shorts de historia absurda real

Shorts verticales de alrededor de un minuto (dibujos 2D en un mundo 3D, three.js + Remotion).

| Vídeo | Carpeta de entrega |
|---|---|
| El Cartero que se Durmió en la Maratón Olímpica | `entrega/` |
| Australia le Declaró la Guerra a los Emús... y Perdió | `entrega/emus/` |
| La Ola de Melaza que Arrasó Boston | `entrega/melaza/` |
| La Ciudad que No Podía Dejar de Bailar | `entrega/baile/` |

Los vídeos están en 1080p; los másteres de 1440x2560 superan el límite de 100 MB por archivo de GitHub y se regeneran con los pasos de abajo.

## Serie: emús, melaza, baile

- `src/videos/serie/engine/`: motor común (cámaras, actuación, mundo). `src/videos/serie/{emus,melaza,baile}/`: cada película.
- `stories/{emus,melaza,baile}/`: guion, fuentes, voz con tiempos por palabra y audio. `stories/_audio/` y `stories/raw/`: música y efectos compartidos.
- Las tres películas comparten código, así que se regeneran igual. Composiciones y fotogramas: `EmusShort` 1908, `MelazaShort` 1936, `BaileShort` 2014.

```bash
npm ci
(cd stories/emus/audio && TOTAL=1908 python3 build.py)
bash scripts/final_film.sh EmusShort 1908 emus 120 300 640 940 1040 1310 1580 1880   # 8 tramos en out/final_emus/ (alrededor de 1 h en 4 núcleos sin GPU)
(cd out/final_emus && ls p*.mp4 | sed "s/.*/file '&'/" > j.txt)
ffmpeg -f concat -safe 0 -i out/final_emus/j.txt -i stories/emus/audio/out/mix.wav \
  -map 0:v -map 1:a -c:v copy -af volume=-0.5dB -c:a aac -b:a 256k -movflags +faststart out/emus.mp4
```

## El Cartero que se Durmió en la Maratón Olímpica

Short vertical de 61,8 s (dibujos 2D en un mundo 3D, three.js + Remotion) sobre Félix Carvajal y la maratón olímpica de 1904.

- `entrega/`: vídeo en 1080p, subtítulos (`.srt` y fondo verde), lista de planos, fuentes y créditos de sonido.
  El máster de 1440x2560 (168 MB) no está aquí: supera el límite de 100 MB por archivo de GitHub. Se regenera con los pasos de abajo.
- `src/videos/cartero/`: escena, cámaras, personajes y mundo. `src/videos/bridge/` es el ejemplo de la skill.
- `stories/cartero/`: guion, fuentes, voz con tiempos por palabra y audio.

### Regenerar el cartero

Hacen falta Node 22, Python 3 con numpy, scipy y Pillow, ffmpeg y Chrome o Chromium.

```bash
npm ci
(cd stories/cartero/audio && python3 build.py)      # mezcla y pistas en audio/out/
export BRIDGE_ENTRY=src/sandboxes/cartero/index.tsx
node scripts/fx_gate.mjs CarteroShort out/gate --frames 120,300,560,800,1000,1200,1480,1800
bash scripts/final.sh                              # 8 tramos en out/final/ (unos 65 min en 4 núcleos sin GPU)
ls out/final/p*.mp4 | sort | sed "s|.*/|file '|;s|$|'|" > out/final/list.txt
ffmpeg -f concat -safe 0 -i out/final/list.txt -i stories/cartero/audio/out/mix.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart out/final.mp4
```

Hecho con [shorts-studio-skills](https://github.com/fahniazz/shorts-studio-skills) (licencia MIT, ver `LICENSE-shorts-studio-skills`). Los efectos de sonido son grabaciones CC0 de FSD50K / Freesound.
