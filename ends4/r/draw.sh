#!/bin/bash
# draw.sh LETTERS SIZE SPP OUT
mkdir -p $4; for b in "" blue-; do for c in $(echo $1 | grep -o .); do ./balloons $b$c 0 $2 $3 $4/$b$c.raw 8 >/dev/null; done; done
