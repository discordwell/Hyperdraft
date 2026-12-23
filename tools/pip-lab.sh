#!/bin/bash
# pip-lab.sh OUT.png [script.ts]: Pip's body alone, large, in a grid of states and moments (pip-lab.ts), drawn on worker 2.
Y=${YARD:-$HOME/w/light-opus/yard}; O=$1; T=$HOME/moth-tools/lab; mkdir -p $T

YARD=$Y node $HOME/moth-tools/pip-lab-build.mjs || exit 1
echo '<!doctype html><body style="margin:0;background:#0a1630"><script src="pip.js"></script>' > $T/pip.html
rsync -a -e "ssh -F $HOME/.ssh/workers.conf" $T $HOME/moth-tools/pip-lab.mjs worker-w2:moth-tools/
ssh -n -F $HOME/.ssh/workers.conf worker-w2 '. env.sh; YARD=$HOME/w/foes/yard node ~/moth-tools/pip-lab.mjs' && rsync -a -e "ssh -F $HOME/.ssh/workers.conf" worker-w2:moth-tools/lab/pip.png $O && echo $O
