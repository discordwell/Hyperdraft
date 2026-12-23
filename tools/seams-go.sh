#!/bin/bash
# seams-go.sh NAME PREFIX [-p] script...: builds ~/w/phone, sends it to worker 4 as dist-NAME and starts the films (-p on a phone's window).
set -e; N=$1; P=$2; shift 2; F=films.sh; if [ "$1" = "-p" ]; then F=films-phone.sh; shift; fi
cd ~/w/phone/yard; pnpm client:build --game mothlight > /tmp/seams-build.log 2>&1 || { tail -20 /tmp/seams-build.log; exit 1; }
mkdir -p ~/dist-$N; rsync -a --delete packages/shell/dist/mothlight/ ~/dist-$N/; rsync -a --delete -e "ssh -F $HOME/.ssh/workers.conf" ~/dist-$N worker-w4:; rsync -a -e "ssh -F $HOME/.ssh/workers.conf" ~/moth-tools/films ~/moth-tools/states worker-w4:moth-tools/
ssh -n -F ~/.ssh/workers.conf worker-w4 "bash ~/moth-tools/$F $N $P $*"
