#!/bin/bash
# all rows into one fit: mkfit.sh OUT.pkl EXTRA_HARD..
cd ~/lab/nine-even; export NUMBERS="$(tr '\n' ' ' < numbers1.txt)" CHOICES= SNAP=e0
o=$1; shift
/tmp/even-sp/bin/python mk.py $o "$@" 
