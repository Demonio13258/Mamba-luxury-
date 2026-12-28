#!/bin/bash
# deliver.sh <slug> <title>: join parts + mix, checks, extras zip
cd /home/user/shorts-studio; s=$1; o="out/entrega/$2.mp4"; L=/home/user/snap_$s/out/final_$s
(cd $L; sed "s#p\([0-9]\)#p\1#" l.txt > /dev/null; ls p*.mp4 | sed "s#.*#file '&'#" > j.txt); ffmpeg -v error -y -f concat -safe 0 -i $L/j.txt -i stories/$s/audio/out/mix.wav -map 0:v -map 1:a -c:v copy -af volume=-0.5dB -c:a aac -b:a 256k -movflags +faststart "$o"
ffprobe -v error -count_packets -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration -of compact "$o"; ls -la "$o"
(ffmpeg -hide_banner -i "$o" -af ebur128=peak=true -vn -f null - 2>&1 | tail -14 | grep -E "I:|Peak:") &
python3 scripts/still_check.py "$o" | cut -c1-60 &
ffmpeg -v error -y -i "$o" -vf "select='not(mod(n,60))',scale=190:-1,tile=17x2" -vsync 0 -frames:v 1 out/rev/fin_$s.jpg &
wait; until [ -f out/cap_$s.done ]; do sleep 5; done; cp out/cap_$s/captions_green.mp4 out/x_$s/subtitulos_fondo_verde.mp4; (cd out/x_$s; rm -f ../entrega/$s\_extras.zip; zip -qr ../entrega/${s}_extras.zip .); ls -la out/entrega
