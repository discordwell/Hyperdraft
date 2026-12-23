#!/bin/bash
# here.sh build | film <desk|phone> <seed> <name> "<steps>"      as go.sh, on this machine; build, server and film each under heavy, the server on port 8967
P=8971; L=~/lab/fin7; WT=~/wt/mend2-finance; . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures
if [ "$1" = build ]; then cd $WT/frontend && ~/bin/heavy npx vite build 2>&1 | tail -1; exit; fi
if [ "$1" = serve ]; then cd $WT; (SLOW=${SLOW:-5} THINK=${THINK:-1500} setsid ~/venv/bin/python $L/scene.py $P > /tmp/fin7-serve.log 2>&1 & echo $! > /tmp/fin7-serve.pid)
  for i in $(seq 60); do curl -sfm2 -o /dev/null http://127.0.0.1:$P/api/table/games && { echo serves; exit 0; }; sleep 1; done; echo "does not answer"; tail /tmp/fin7-serve.log; exit 1; fi
if [ "$1" = stop ]; then kill "$(cat /tmp/fin7-serve.pid)"; exit; fi
shift; cd $L; mkdir -p shots out/$3
WATCH=$WATCH STILL=$STILL PACE=$PACE READY=${READY:-1500} WIDE=${WIDE:-864} SLOW=${SLOW:-5} DECK="${DECK:-The Deep End}" FOE="${FOE:-Vulture Fund}" ~/bin/heavy node act.mjs $1 $2 $P $3 "$4" && python ~/tools/sheet.py shots/$3 --every ${EVERY:-60} --cols ${COLS:-5}
