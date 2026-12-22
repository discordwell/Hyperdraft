#!/bin/bash
# go.sh name snap lanes games botA botB pairs seed0 : starts on w3 in the background, out in /tmp/mtgb/out/name.*.out there
ssh -F $WORKERS worker3 ". ~/venv/bin/activate; cd /tmp/mtgb; mkdir -p out w; setsid nohup env LISTS=$LISTS ./run.sh $1 /tmp/mtgb-snap/$2 $3 $4 $5 $6 $7 $8 > /dev/null 2>&1 < /dev/null &"
