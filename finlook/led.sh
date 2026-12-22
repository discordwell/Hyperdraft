#!/bin/bash
cd $LEAD/looks/finance/opus/src/render; S="ssh -F $HOME/.ssh/$WORKERS"; H=worker1
rsync -a -e "$S" *.h *.cpp $H:/tmp/finlook/
$S $H "cd /tmp/finlook && g++ -O3 -march=native -ffast-math -o street_l street.cpp -lpthread 2>&1 | grep error; mkdir -p out; nice ./street_l 2160 1168 16 0.60 0.50 out/deskl.raw 8 15 8.5 1 .5; nice ./street_l 1014 2194 16 0.36 0.47 out/phonel.raw 8 13 8.5 1 1.34"
rsync -a -e "$S" $H:/tmp/finlook/out/deskl.raw $H:/tmp/finlook/out/phonel.raw /tmp/finlook/out/
