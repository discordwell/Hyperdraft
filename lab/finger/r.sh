#!/bin/bash
# r.sh <args of rest.mjs>: the resting finger on machine 1, against its server there; results come back to ~/lab/finger/out
S="-F $HOME/.ssh/$WORKERS -o ServerAliveCountMax=12"; h=worker1; L=~/lab/finger
rsync -a -e "ssh $S" --exclude node_modules --exclude out --exclude '*.png' $L/ $h:$L/
ssh $S $h "mkdir -p $L/out; ln -sfn ~/tools/node_modules $L/node_modules; cd $L && . ~/venv/bin/activate && DO=$(printf %q "$DO") LONG=$LONG SHOTS=$SHOTS JUST=$(printf %q "$JUST") ONLY=$(printf %q "$ONLY") BASE=http://127.0.0.1:8620 API=http://127.0.0.1:8620 ~/bin/heavy node ${JS:-rest.mjs} $*"
rsync -a -e "ssh $S" $h:$L/out/ $L/out/
