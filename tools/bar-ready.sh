#!/bin/bash
# bar-ready.sh DIST N...: puts the film tool's checkout and a build on workers and serves the build there on port 47991.
D=$1; shift; S="ssh -F $HOME/.ssh/workers.conf"
for n in "$@"; do W=worker-w$n
  ( rsync -a -e "$S" --exclude .git --exclude node_modules --exclude .cache ~/w/foes/yard/ $W:w/cardsm/yard/
    rsync -a -e "$S" ~/dist-$D/ $W:bar-site/
    rsync -a -e "$S" ~/moth-tools/states ~/moth-tools/film.mjs $W:moth-tools/
    $S -n $W 'curl -s -m3 -o /dev/null http://127.0.0.1:47991/ || (cd ~/bar-site && setsid nohup python3 -m http.server 47991 --bind 127.0.0.1 > /dev/null 2>&1 < /dev/null &); sleep 2; echo "$(hostname | cut -c1-3) $(curl -s -m5 http://127.0.0.1:47991/build.json | cut -c1-120)"' ) &
done; wait
