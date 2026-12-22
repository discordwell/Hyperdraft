#!/bin/bash
# z.sh name WxH+X+Y scale% -> /tmp/pm1/z.png
convert ~/wt/play-minecraft-1/shots/$1.png -crop $2 +repage -scale $3% /tmp/pm1/z.png
