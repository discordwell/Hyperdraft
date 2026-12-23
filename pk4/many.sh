#!/bin/bash
# several films at a time on the machine
cd /tmp/pk4
node at.mjs 8742 char 47 48 ms=1500 dt=60 name=c-own do='b49>b13' cols=7 &
node at.mjs 8742 char 39 42 ms=3000 dt=100 name=c-reign cols=7 &
wait
node at.mjs 8742 gard 86 88 ms=2400 dt=80 name=c-phone size=phone w=200 cols=10 &
node at.mjs 8742 gard 88 90 ms=2200 dt=60 name=c-fast pace=fast &
wait
