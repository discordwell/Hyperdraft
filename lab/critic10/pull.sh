#!/bin/bash
# pull.sh : fetches what is filmed and lays the sheets
C=~/lab/critic10; for g in hearthstone yugioh pokemon finance depths clankers scp kindling cats minecraft mtg draft; do rsync -a --ignore-missing-args -e "ssh -F $HOME/.ssh/$WORKERS" worker4:$C/$g $C/ 2>/dev/null; done
for d in $C/*/*-desk $C/*/*-phone; do [ -s $d/film.json ] && [ $d/film.json -nt $d/said.txt ] && ~/venv/bin/python $C/lay10.py $d > $d/said.txt 2>&1; done; ssh -F $WORKERS worker4 "cat $C/done.txt 2>/dev/null; echo left:; wc -l < $C/list.txt"
