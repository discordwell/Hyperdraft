#!/bin/bash
# sh.sh tag : sheet of all shots of tag
cd ~/lab/evening/hearthstone; t=$1; shift
~/venv/bin/python sheet.py S-$t ${1:-3} ${2:-640} $(ls shots | grep "^$t-" | sed 's/.png//' | sort -t- -k2 -n)
