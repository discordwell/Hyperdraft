#!/bin/sh
# game.sh build | at <where> [--seed n] (players/at.ts) | open "<query>" [desk|phone] | do | shot | hand | close : the game's own page, from a copy of its last build, one session (bgame)
D=$(cd "$(dirname "$0")/.." && pwd); Y=$(cd "$D/../.." && pwd); H=$D/_bench/hand.mjs; S=bgame; W=/tmp/bgame-dist; K=/tmp/broadside-hands/$S.sock; c=$1; shift
case $c in
build) (cd "$Y" && node packages/shell/bin/build.ts --game broadside 2>&1 | grep -iE "error|built in" | head -20) && rm -rf $W && cp -r "$Y/packages/shell/dist/broadside" $W;;
open) node -e "const f=require('fs'),p=require('path'),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2'};require('http').createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const at=p.join('$W',u.replace(/^\/broadside/,''));f.readFile(at,(e,b)=>{s.writeHead(e?404:200,{'content-type':T[p.extname(at)]||'text/html'});s.end(e?'-':b)})}).listen(4979,'127.0.0.1');setTimeout(()=>process.exit(),3600000)" >/dev/null 2>&1 & echo $! > /tmp/bgame-web.pid; sleep 0.4
  node $H open $S "http://127.0.0.1:4979/$1" ${2:-desk} >/dev/null 2>&1; i=0; while [ ! -S $K ] && [ $i -lt 80 ]; do sleep 1; i=$((i+1)); done; [ -S $K ] && echo open after $i || echo "did not open";;
at) node $H eval $S "(async () => { const nap = (t) => new Promise((r) => setTimeout(r, t)), of = () => JSON.parse(localStorage.getItem('yard.broadside.save') ?? '{}').contentHash; const old = document.body.innerText.includes('another version'); if (!of() || old) { localStorage.clear(); for (let i = 0; i < 40 && !of(); i++) { document.querySelector('[data-control=\"new-regular\"]')?.click(); await nap(150) } } return 'hash:' + of() })()" | tr -d '"' > /tmp/bgame-hash.txt
  node "$Y/games/broadside/players/at.ts" "$@" --hash "$(sed -n 's/.*hash://p' /tmp/bgame-hash.txt)" > /tmp/bgame-at.txt && node $H eval $S "location.href = '/none'; 1" >/dev/null; sleep 0.5; node $H eval $S "localStorage.setItem('yard.broadside.save', $(node -e 'process.stdout.write(JSON.stringify(require("fs").readFileSync("/tmp/bgame-at.txt","utf8")))')); location.href = '/?still'; 1" >/dev/null; sleep 0.5
  node $H eval $S "(async () => { for (let i = 0; i < 60 && !window.board?.state; i++) { [...document.querySelectorAll('button')].find((b) => /^(go on|continue|carry on|drive on)/i.test(b.textContent))?.click(); await new Promise((r) => setTimeout(r, 200)) } return window.board?.state ? 'fight ' + JSON.stringify(window.board.state.item) : document.body.innerText.slice(0, 300) })()";;
do) node $H eval $S "$1";;
shot) node $H shot $S $1 >/dev/null || node $H shot $S $1; node $H errors $S | head -20;;
hand) x=$1; shift; node $H $x $S "$@";;
close) node $H close $S; kill $(cat /tmp/bgame-web.pid);;
esac
