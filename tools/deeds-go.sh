#!/bin/bash
# deeds-go.sh PREFIX desk|phone script...: builds, syncs and starts films of road's build on worker 4
P=$1; W=$2; shift 2; cd ~/w/road/yard && pnpm client:build --game mothlight > /tmp/road-build.txt 2>&1 || { tail -20 /tmp/road-build.txt; exit 1; }
rsync -a --delete packages/shell/dist/mothlight/ ~/dist-deeds/
S="ssh -F $HOME/.ssh/workers.conf"; rsync -a --delete -e "$S" ~/dist-deeds/ worker-w4:dist-deeds-$P/ && rsync -a -e "$S" ~/moth-tools/films ~/moth-tools/states worker-w4:moth-tools/
$S -n worker-w4 "uptime; bash ~/moth-tools/films$([ $W = phone ] && echo -phone).sh deeds-$P $P $*"
