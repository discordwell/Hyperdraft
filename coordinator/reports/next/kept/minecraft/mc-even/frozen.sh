#!/bin/bash
# snap.sh NAME   this worktree's Minecraft with the three modules the site compiles, compiled as it compiles them, in ~/lab/mc-even/cc/NAME on the machine where it runs
set -e
d=~/lab/mc-even/cc/$1; [ -e "$d" ] && { echo "$1 is there already"; exit 0; }
cd ~/wt/minecraft-balance; mkdir -p "$d"/src/{engine,cards/minecraft,ai/minecraft,ai/core,table}
cp src/engine/{minecraft_core,faults}.py "$d"/src/engine/; cp src/cards/minecraft/world.py "$d"/src/cards/minecraft/; cp src/ai/minecraft/*.py "$d"/src/ai/minecraft/; cp src/ai/core/*.py "$d"/src/ai/core/
for p in src src/engine src/cards src/ai src/ai/core src/cards/minecraft src/ai/minecraft; do : > "$d"/$p/__init__.py; done
PATH=/tmp/mypyc-venv/bin:$PATH python scripts/compile_cores.py "$d" minecraft 2>&1 | tail -3
find "$d" -name '*.so'
