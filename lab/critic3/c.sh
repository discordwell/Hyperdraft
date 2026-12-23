#!/bin/bash
# c.sh <reel> <from> <to> <out> [w] [cols] [crop] [every]
~/venv/bin/python ~/lab/critic3/cut.py ~/lab/critic3/reel/$1 $1 $2 $3 ~/lab/critic3/$4.jpg ${5:-560} ${6:-4} ${7:-0,0,1,1} ${8:-90}
