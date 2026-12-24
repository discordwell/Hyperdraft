#!/bin/bash
# w.sh sync | start | scene | stop | film ARGS | run node X.mjs ARGS (its pictures are named by the TAG)
W="ssh -F $HOME/.ssh/$WORKERS"; H=worker${ON:-4}; L=lab/fin19
case $1 in
sync) $W $H "mkdir -p ~/$L"; rsync -a -e "$W" --exclude node_modules --exclude shots ~/$L/ $H:$L/
  rsync -a --delete --exclude /.git --exclude node_modules --exclude __pycache__ --exclude /frontend/dist --exclude /storage --exclude shots --exclude .pytest_cache --exclude assets/card_art --exclude '*.so' -e "$W" ~/wt/finance/ $H:wt/finance/;;
start) $W $H "cd ~/$L; for k in scene vite; do [ -f /tmp/fin19-\$k.pid ] && kill \$(cat /tmp/fin19-\$k.pid) 2>/dev/null; setsid nohup env SLOW=${SLOW:-5} ~/$L/on.sh \$k > /tmp/fin19-\$k.log 2>&1 < /dev/null & echo \$! > /tmp/fin19-\$k.pid; done; for i in \$(seq 60); do curl -sfm2 -o /dev/null http://127.0.0.1:8892/api/table/games && curl -sfm2 -o /dev/null http://127.0.0.1:8893/ && { echo serves; exit; }; sleep 1; done; tail -n 5 /tmp/fin19-scene.log";;
scene) $W $H "kill \$(cat /tmp/fin19-scene.pid) 2>/dev/null; sleep 1; SLOW=${SLOW:-5} setsid nohup ~/$L/on.sh scene > /tmp/fin19-scene.log 2>&1 < /dev/null & echo \$! > /tmp/fin19-scene.pid; for i in \$(seq 60); do curl -sfm2 -o /dev/null http://127.0.0.1:8892/api/table/games && { echo serves; exit; }; sleep 1; done; tail -5 /tmp/fin19-scene.log";;
stop) $W $H "for k in scene vite; do kill \$(cat /tmp/fin19-\$k.pid); done; ss -ltnp | grep 899";;
film) shift; q=$(printf '%q ' "$@"); $W $H "STILL=$STILL EVERY=${EVERY:-80} COLS=${COLS:-5} WIDE=${WIDE:-864} SLOW=${SLOW:-5} ~/bin/heavy ~/$L/on.sh film $q"; while [ $# -ge 4 ]; do rsync -a --exclude frames -e "$W" $H:$L/shots/$3 ~/$L/shots/; rsync -a -e "$W" $H:$L/shots/$3-* ~/$L/shots/ 2>/dev/null; shift 4; done;;
run) shift; q=$(printf '%q ' "$@"); $W $H "~/bin/heavy env $E ~/$L/on.sh run $q"; rsync -a --exclude frames -e "$W" $H:$L/shots ~/$L/;;
esac
