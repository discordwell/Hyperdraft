#!/bin/bash
for s in "horrors:Skinwalker=Creeper Ambush,Skinwalker=Creeper Ambush,Ratman=Phyrexian Walker,Ratman=Phyrexian Walker" "horrors:Skinwalker=Creeper Ambush,Skinwalker=Creeper Ambush"; do
  /tmp/mcb/ps -y "$1" /tmp/mcl/stuck2.py --a regular --only horrors --secs 110 --procs 4 --seed 71 --swap "$s"
done
