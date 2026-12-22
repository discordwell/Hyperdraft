#!/bin/bash
# b.sh tag steps... ; then a sheet of the frames it took
cd ~/lab/evening/finance; t=$1; shift
./a.sh 91b5ff45400249ba $t "$@"
f=$(cd shots; ls $t-f*.png $t.png 2>/dev/null | sed 's/.png//'); ~/venv/bin/python sheet.py $t-sheet 3 $f
