#!/bin/bash
W=${W:-4}; X="-e ssh\ -F\ $HOME/.ssh/$WORKERS"; C=~/lab/critic10; q=$(printf '%q ' "$@")
RS() { rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" "$@"; }
RS $C/see10.mjs $C/batch.sh $C/pages worker$W:lab/critic10/
ssh -F $WORKERS worker$W "PORT=${PORT:-9217} ~/bin/heavy bash $C/batch.sh $q"
for m in "$@"; do read -r f size back <<< "$m"; g=${f%%-*}; mkdir -p $C/$g; RS worker$W:$C/$g/$f-$size $C/$g/ && ~/venv/bin/python $C/lay10.py $C/$g/$f-$size > $C/$g/$f-$size/said.txt; done
