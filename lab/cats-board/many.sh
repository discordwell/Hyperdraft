#!/bin/bash
# many.sh: each line of stdin is the arguments of one look.mjs; three at a time, on the far machine.
cd ~/wt/cats
L=~/lab/cats-board/look.mjs; cat > /tmp/cats-many.txt
$LEAD/bin/far -s /tmp/cats-many.txt -s $L bash -c "xargs -a /tmp/cats-many.txt -d '\n' -P 3 -I{} sh -c 'timeout 170 node $L {} 2>&1 | grep -v \"^$\" | cut -c1-260'"
