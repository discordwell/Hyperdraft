#!/bin/bash
# crop.sh <film> <mark> <from> <to> <box> [cols] [every]
S="-F $HOME/.ssh/$WORKERS"; h=worker3; L=~/lab/finance-polish
scp -q $S $L/crop.py $h:$L/; ssh $S $h "cd $L && ~/venv/bin/python crop.py shots/$1 $2 $3 $4 $5 /tmp/finance-crop.jpg ${6:-5} ${7:-0}" && scp -q $S $h:/tmp/finance-crop.jpg $L/out/crop.jpg
