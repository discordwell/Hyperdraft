#!/bin/bash
# crew.sh <size> <tag> <pull|press|match> [place] [deck] [seed]: films the way into a cell on machine 2
S="-F $HOME/.ssh/$WORKERS"; h=worker2; d=~/lab/film/scp-scenes
scp -q $S ~/scp-lab/look/crew.mjs $h:scp-lab/look/
ssh $S $h "mkdir -p ~/lab/crew-$1 && cd ~/lab/crew-$1 && rm -rf ./shots && REDUCE=$REDUCE timeout 200 node ~/scp-lab/look/crew.mjs 8413 $1 $2 $(printf '%q ' "${@:3}"); for f in shots/$2-*; do [ -d \$f ] && ~/venv/bin/python ~/tools/sheet.py \$f --every 45 --cols 6; done"
rm -rf "$d/$2"; mkdir -p "$d/$2"; rsync -a -e "ssh $S" "$h:lab/crew-$1/shots/" "$d/$2/" --include='*/' --include='sheets/***' --include='film.json' --exclude='*'
find "$d/$2" -name '*.jpg' | sort
