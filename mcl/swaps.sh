#!/bin/bash
# swaps.sh py : the horrors' list with one card changed, Regular
for s in "" "horrors:Skinwalker=Phyrexian Walker,Skinwalker=Phyrexian Walker" "horrors:Skinwalker=Creeper Ambush,Skinwalker=Creeper Ambush" "horrors:Lost Soul=Phyrexian Walker,Lost Soul=Phyrexian Walker" "horrors:Ratman=Disfigure,Ratman=Disfigure" "horrors:Skinwalker=Disfigure,Skinwalker=Disfigure"; do
  /tmp/mcb/ps -y "$1" /tmp/mcl/stuck2.py --a regular --only horrors --secs 45 --procs 4 --seed 41 --swap "$s"
done
