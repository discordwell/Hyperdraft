#!/bin/bash
# scn.sh <tag> scene...   films scenes in slow motion, each to a sheet in ./shots
T=$1; shift; cd ~/wt/mend2-kindling; mkdir -p shots; export PORT=${PORT:-8391}; A="node /tmp/kin5/web/act.mjs"; S="$HOME/venv/bin/python /tmp/kin5/web/sheet.py"; K=${K:-5}
for s in "$@"; do case $s in
 blow) $A desk 920002 $T slow=$K drag="Twinblade>The Nobody" go=blow,1600 up=0 cut=1; $S shots/$T-blow 60 --cols 6 --w 330;;
 small) $A desk 920004 $T slow=$K drag="Emberchick>Stormchaser" go=small,1600 up=0 cut=1; $S shots/$T-small 60 --cols 6 --w 330;;
 kill) $A desk 920006 $T slow=$K drag="Stormchaser>Fenwarden" go=kill,2600 up=0 cut=1; $S shots/$T-kill 80 --cols 6 --w 330;;
 feed) $A desk 920008 $T slow=$K drag="Petal#2>Gatepaw" go=feed,1500 up=0 cut=1; $S shots/$T-feed 60 --cols 6 --w 330;;
 grow) $A desk 920008 $T slow=$K hover=Gatepaw tap=.kin-step-in go=grow,1800 tap=.kin-step-in cut=1; $S shots/$T-grow 70 --cols 6 --w 330;;
 candle) $A desk 920010 $T slow=$K drag="Stormchaser>place:front_foe" go=candle,1800 up=0 cut=1; $S shots/$T-candle 60 --cols 6 --w 330;;
 win) $A desk 920012 $T slow=$K drag="Stormchaser>Fenwarden" go=win,4500 up=0 cut=1; $S shots/$T-win 150 --cols 6 --w 330;;
 lose) $A desk 920014 $T slow=$K go=lose,9000 tap=.t-end cut=1; $S shots/$T-lose 250 --cols 6 --w 330;;
 lay) $A desk 920016 $T slow=$K drag="Emberchick>place:front" go=lay,1300 up=0 cut=1; $S shots/$T-lay 50 --cols 6 --w 330;;
 bench) $A desk 920004 $T slow=$K drag="Musketeer>place:bench" go=bench,1300 up=0 cut=1; $S shots/$T-bench 50 --cols 6 --w 330;;
 psmall) $A phone 920004 $T slow=$K drag="Emberchick>Stormchaser" go=psmall,1600 up=0 cut=1; $S shots/$T-psmall 80 --cols 8 --w 200;;
 pkill) $A phone 920006 $T slow=$K drag="Stormchaser>Fenwarden" go=pkill,2600 up=0 cut=1; $S shots/$T-pkill 110 --cols 8 --w 200;;
 pgrow) $A phone 920008 $T slow=$K tap=Gatepaw tap=.kin-step-in go=pgrow,1800 tap=.kin-step-in cut=1; $S shots/$T-pgrow 80 --cols 8 --w 200;;
esac; done; rm -rf shots/$T-*/ 
