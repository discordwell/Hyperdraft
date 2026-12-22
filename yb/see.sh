#!/bin/bash
# see.sh <out folder> <size,...> <scene,...>: looks at what is served on 8251 there
cd ~/wt/yugioh
for size in ${2//,/ }; do $LEAD/bin/far -s /tmp/yb/look.mjs -b "$1" bash -c "mkdir -p $1; OUT=$1 node /tmp/yb/look.mjs $size $3" 2>&1 | tail -30; done
