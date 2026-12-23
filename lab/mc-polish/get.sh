#!/bin/bash
# get.sh <name>: brings a film back from machine 2, making its sheets there if they are missing
S="ssh -F $HOME/.ssh/$WORKERS"; h=worker1; L=~/lab/mc-polish
$S $h "cd $L && [ -d shots/$1/sheets ] || ~/venv/bin/python ~/tools/sheet.py shots/$1 --every ${EVERY:-60} --cols ${COLS:-5}"
mkdir -p $L/out/$1; for i in 1 2 3; do rsync -a -e "$S" "$h:$L/shots/$1/sheets" "$h:$L/shots/$1/film.json" "$L/out/$1/" && break; sleep 3; done; ls $L/out/$1/sheets
