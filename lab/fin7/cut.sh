#!/bin/bash
# cut.sh as crop.sh, for a film made here
cd ~/lab/fin7 && ~/venv/bin/python crop.py shots/$1 $2 $3 $4 $5 out/${8:-crop}.jpg ${6:-5} ${7:-0} && echo ~/lab/fin7/out/${8:-crop}.jpg
