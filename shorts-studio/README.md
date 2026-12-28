# El Cartero que se Durmió en la Maratón Olímpica

Short vertical de 61,8 s (dibujos 2D en un mundo 3D, three.js + Remotion) sobre Félix Carvajal y la maratón olímpica de 1904.

- `entrega/`: vídeo en 1080p, subtítulos (`.srt` y fondo verde), lista de planos, fuentes y créditos de sonido.
  El máster de 1440x2560 (168 MB) no está aquí: supera el límite de 100 MB por archivo de GitHub. Se regenera con los pasos de abajo.
- `src/videos/cartero/`: escena, cámaras, personajes y mundo. `src/videos/bridge/` es el ejemplo de la skill.
- `stories/cartero/`: guion, fuentes, voz con tiempos por palabra y audio.

## Regenerar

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
