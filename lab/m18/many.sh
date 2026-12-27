#!/bin/bash
# many.sh tag size "what|act|act" ...   several looks, three at a time
cd ~/lab/m18; tag=$1 size=$2; shift 2; for w in "$@"; do IFS='|' read -ra a <<< "$w"; while [ $(jobs -r | wc -l) -ge 3 ]; do sleep .5; done; timeout 110 node see.mjs "${a[0]}" $size $tag "${a[@]:1}" > out/$tag-${a[0]//:/-}-$size.log 2>&1 & done; wait; for w in "$@"; do a=${w%%|*}; echo "$a $size: $(tail -n 1 out/$tag-${a//:/-}-$size.log)"; done
