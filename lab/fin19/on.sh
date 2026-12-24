#!/bin/bash
# on.sh scene|vite|film|stills ...   on the rented machine
cd ~/wt/finance; . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures; L=~/lab/fin19
[ -e $L/node_modules ] || ln -s ~/tools/node_modules $L/node_modules
case $1 in
scene) exec env SLOW=${SLOW:-5} THINK=600 timeout 5h python $L/scene.py 8892;;
vite) cd frontend; exec env VITE_BACKEND_TARGET=http://127.0.0.1:8892 timeout 5h node node_modules/.bin/vite --config $L/cfg/vite.config.mjs --port 8893 --strictPort --host 127.0.0.1;;
film) shift; cd $L; mkdir -p shots
  while [ $# -ge 4 ]; do READY=${READY:-1200} WIDE=${WIDE:-864} SLOW=${SLOW:-5} timeout 280 node act.mjs $1 $2 8893 $3 "$4"; python ~/tools/sheet.py shots/$3 --every ${EVERY:-80} --cols ${COLS:-5}; shift 4; done;;
run) shift; cd $L; mkdir -p shots; timeout 900 "$@"; for t in $SHEETS; do python ~/tools/sheet.py shots/$t --every ${EVERY:-80} --cols ${COLS:-5}; done;;
esac
