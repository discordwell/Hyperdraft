#!/bin/bash
# see.sh out name... : renders a sheet and cuts it in pictures of three panes, a row each
out=$1; shift
node $LEAD/bin/glass-sheet.mjs /tmp/glass/rogue/$out.png "$@" && convert /tmp/glass/rogue/$out.png -crop 0x475 +repage /tmp/glass/rogue/$out-%d.png; identify /tmp/glass/rogue/$out-*.png
