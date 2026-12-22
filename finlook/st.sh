#!/bin/bash
# st.sh out W H spp tan horizon [halfwidth eye]
cd $LEAD/looks/finance/opus/src/render; S="ssh -F $HOME/.ssh/$WORKERS"; H=worker4
o=$1; shift; rsync -a -e "$S" *.h *.cpp $H:/tmp/finlook/
$S $H "cd /tmp/finlook && g++ -O3 -march=native -ffast-math -o street street.cpp -lpthread 2>&1 | grep -E 'error' ; time nice ./street $1 $2 $3 $4 $5 raw/$o.raw 8 $6 $7 $8 $9"
rsync -a -e "$S" $H:/tmp/finlook/raw/$o.raw /tmp/finlook/raw/
