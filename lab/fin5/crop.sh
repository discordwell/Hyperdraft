#!/bin/bash
# crop.sh <film> <mark> <from> <to> <box x0,y0,x1,y1> [cols] [every] [out]
S="-F $HOME/.ssh/$WORKERS"; h=worker${W:-3}; L=~/lab/fin5
scp -q $S $L/crop.py $h:$L/; ssh $S $h "cd $L && ~/venv/bin/python crop.py shots/$1 $2 $3 $4 $5 /tmp/fin5-crop.jpg ${6:-5} ${7:-0}" && scp -q $S $h:/tmp/fin5-crop.jpg $L/out/${8:-crop}.jpg && echo $L/out/${8:-crop}.jpg
