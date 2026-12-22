#!/bin/bash
# looks.sh <port> "scene|size|hover|press" ... : on the machine; leaves each scene and takes its pictures (./shots)
p=$1; shift
for l in "$@"; do IFS='|' read -r scene size hover press <<< "$l"; id=$(python ~/lab/refuse/left.py $p $scene | tail -1 | cut -d' ' -f1); echo "$scene $size $id $(node ~/lab/refuse/look.mjs $p $id $size $scene "$hover" "$press" 2>&1 | tail -12 | cut -c1-600)"; done
