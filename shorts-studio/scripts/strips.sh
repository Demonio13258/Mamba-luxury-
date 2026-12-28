#!/bin/bash
# strips.sh <film dir> <every n frames> <out prefix> : contact sheets of the joined draft, 12 per row, frame number burned in the sheet only
cd "$(dirname "$0")/.."; ls out/$1/*.mp4 | grep -v joined | sed "s|.*/|file '|;s|$|'|" > out/$1/list.txt; ffmpeg -v error -y -f concat -safe 0 -i out/$1/list.txt -c copy out/$1/joined.mp4
rm -f $3*.jpg; ffmpeg -v error -y -i out/$1/joined.mp4 -vf "select=not(mod(n\,$2)),drawtext=text='%{eif\:n*$2\:d}':x=8:y=8:fontsize=60:fontcolor=red:box=1,scale=200:-1,tile=11x4" -fps_mode vfr $3%d.jpg; ls $3*.jpg; ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 out/$1/joined.mp4
