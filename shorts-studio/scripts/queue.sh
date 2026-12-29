#!/bin/bash
# finals one after another from the frozen copies, retrying parts whose bundler died
O=/home/user/shorts-studio/out
run(){ for t in 1 2 3 4 5; do cd /home/user/snap_$1; bash scripts/final_film.sh $2 $3 $1 $4 >> $O/final_$1.log 2>&1; grep -q ALLDONE $O/final_$1.log && return; grep -q GATE_NOT $O/final_$1.log && return; done; }
while pgrep -f 'final_film.sh EmusShort' >/dev/null; do sleep 5; done
run emus EmusShort 1908 "120 300 640 940 1040 1310 1580 1880"
run melaza MelazaShort 1936 "120 400 640 830 1100 1300 1610 1850"
run baile BaileShort 2014 "150 340 690 930 1200 1370 1660 1940"
echo QUEUE_END >> $O/queue.log
