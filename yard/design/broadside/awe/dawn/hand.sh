#!/bin/sh
# hand.sh open "<query>" [desk|phone] | do "<js>" | shot <png> | click x y | key k | close: one browser on index.html
D=$(cd "$(dirname "$0")" && pwd); H=$D/../../_bench/hand.mjs; S=awe; c=$1; shift
case $c in
open) [ -f /tmp/awe-web.pid ] && kill -0 $(cat /tmp/awe-web.pid) 2>/dev/null || { node -e "require('http').createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(require('fs').readFileSync('$D/index.html'))}).listen(4981,'127.0.0.1');setTimeout(()=>process.exit(),7200000)" >/dev/null 2>&1 & echo $! > /tmp/awe-web.pid; sleep 0.5; }
  node $H open $S "http://127.0.0.1:4981/$1" ${2:-desk} >/dev/null 2>&1 & i=0; while [ ! -S /tmp/broadside-hands/$S.sock ] && [ $i -lt 90 ]; do sleep 1; i=$((i+1)); done; echo "open after $i";;
do) node $H eval $S "$1";; shot) node $H shot $S $1 >/dev/null; node $H errors $S | head -${2:-12} | cut -c1-700;; close) node $H close $S; kill $(cat /tmp/awe-web.pid) 2>/dev/null; rm -f /tmp/awe-web.pid;; *) node $H $c $S "$@";;
esac
