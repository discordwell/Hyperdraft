#!/bin/bash
# w.sh seed a b [bots..] : watch into w/<seed>.<a>.<b>.txt
. ~/venv/bin/activate; export TREE=${TREE:-~/wt/mtg-balance}; cd /tmp/mtgb
nice timeout ${T:-110} python watch.py "$@" > w/$1.$2.$3.txt 2>&1; tail -3 w/$1.$2.$3.txt | cut -c1-200
