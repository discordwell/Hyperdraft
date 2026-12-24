#!/bin/sh
# look.sh open "<query>" [desk|phone] | do "<js>" | shot out.png | hand <hand.mjs command and its values> | close : one session, one page
D=$(cd "$(dirname "$0")/.." && pwd); H=$D/_bench/hand.mjs; S=drive; K=/tmp/broadside-hands/$S.sock; c=$1; shift
case $c in
open) node -e "require('http').createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(require('fs').readFileSync('$D/drive/index.html'))}).listen(4978,'127.0.0.1');setTimeout(()=>process.exit(),3600000)" >/dev/null 2>&1 & echo $! > /tmp/drive-web.pid; sleep 0.4
  node $H open $S "http://127.0.0.1:4978/$1" ${2:-desk} >/dev/null 2>&1; i=0; while [ ! -S $K ] && [ $i -lt 80 ]; do sleep 1; i=$((i+1)); done; [ -S $K ] && echo open after $i || echo "did not open";;
do) node $H eval $S "$1";;
shot) node $H shot $S $1 >/dev/null || node $H shot $S $1; node $H errors $S | head -20;;
hand) x=$1; shift; node $H $x $S "$@";;
close) node $H close $S; kill $(cat /tmp/drive-web.pid);;
esac
