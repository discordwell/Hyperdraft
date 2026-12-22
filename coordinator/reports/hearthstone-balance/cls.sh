#!/bin/bash
# cls.sh LAB W CLASS[,CLASS] N [SECONDS]   the classes' share against every other deck with the light Hard; full table in /tmp/hsb/LAB-CLASS.txt
L=$(dirname $0); o=/tmp/hsb/$1-$3.txt; timeout $((${5:-300} + 120)) $L/c.sh $1 -w $2 pairs hard:tries=30,lines=4,nodes=400 $4 4 $3 -cards max=${5:-300} > $o
head -1 $o; grep "^           all" $o; for c in ${3//,/ }; do grep "^$c " $o; done
