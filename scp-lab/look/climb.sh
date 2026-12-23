#!/bin/bash
# climb.sh <size> <tag> <thieves|guards> [seed]
S="-F $HOME/.ssh/$WORKERS"; h=worker2; d=~/lab/film/scp-scenes
scp -q $S ~/scp-lab/look/climb.mjs $h:scp-lab/look/
ssh $S $h "mkdir -p ~/lab/climb-$2 && cd ~/lab/climb-$2 && rm -rf ./shots && mkdir -p shots/$2-0 && timeout 400 node ~/scp-lab/look/climb.mjs 8413 $1 $2 $(printf '%q ' "${@:3}"); for f in shots/$2-*; do [ -f \$f/film.json ] && ~/venv/bin/python ~/tools/sheet.py \$f --every 45 --cols 6; done"
rm -rf "$d/$2"; mkdir -p "$d/$2"; rsync -a -e "ssh $S" "$h:lab/climb-$2/shots/" "$d/$2/" --include='*/' --include='sheets/***' --include='up*.png' --include='theirs.png' --include='film.json' --exclude='*'
find "$d/$2" -name '*.jpg' -o -name 'up*.png' -o -name 'theirs.png' | sort
