#!/bin/sh
# shots.sh desk|phone <from> <to>: the pictures of record, all from one open page
D=$(cd "$(dirname "$0")/../.." && pwd); H=$D/_bench/hand.mjs; S=look-opus; O=$D/_look/opus/shots; Z=$1; mkdir -p $O
node -e "require('http').createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(require('fs').readFileSync('$D/_look/opus/index.html'))}).listen(4977,'127.0.0.1');setTimeout(()=>process.exit(),560000)" & W=$!
K=/tmp/broadside-hands/$S.sock; sleep 0.3; node $H open $S "http://127.0.0.1:4977/?f=outlines&t=0.4&ui=0" $Z >/dev/null 2>&1; i=0; while [ ! -S $K ] && [ $i -lt 60 ]; do sleep 1; i=$((i+1)); done; [ -S $K ] || { echo "did not open"; kill $W; exit 1; }
n=0; while read name i t; do n=$((n+1)); [ $n -lt ${2:-1} ] && continue; [ $n -gt ${3:-99} ] && continue
  node $H eval $S "window.frameAt($i,$t);window.info.tris" >/dev/null; node $H wait $S 1500 >/dev/null; node $H shot $S $O/$name-$Z.png || node $H shot $S $O/$name-$Z.png
done <<'L'
1-streets 0 0.4
2-freeway 1 0.4
3-coast 2 0.4
4-ships 3 0.4
5-outlines 4 0.4
6-turn-a-plan 5 0.4
6-turn-b-level 5 4.4
6-turn-c-honk 5 5.7
6-turn-d-hit 5 5.95
6-turn-e-settle 5 8
7-knocks 6 2
L
node $H errors $S; node $H close $S >/dev/null; kill $W
