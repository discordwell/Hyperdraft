#!/bin/sh
# look.sh <query> <out.png> [desk|phone] [ms]: one still picture of the page, then the session is closed
D=$(cd "$(dirname "$0")/../.." && pwd); H=$D/_bench/hand.mjs; S=look-opus; rm -f $2
node -e "require('http').createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(require('fs').readFileSync('$D/_look/opus/index.html'))}).listen(4977,'127.0.0.1');setTimeout(()=>process.exit(),110000)" & W=$!
K=/tmp/broadside-hands/$S.sock
sleep 0.3; node $H open $S "http://127.0.0.1:4977/$1" ${3:-desk} >/dev/null 2>&1; i=0; while [ ! -S $K ] && [ $i -lt 60 ]; do sleep 1; i=$((i+1)); done; [ -S $K ] || { echo "did not open"; kill $W; exit 1; }
node $H wait $S ${4:-3000} >/dev/null; node $H shot $S $2 || node $H shot $S $2; node $H errors $S | head -20; node $H eval $S "JSON.stringify(window.info||null)"; node $H close $S >/dev/null; kill $W
