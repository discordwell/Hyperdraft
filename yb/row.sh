#!/bin/bash
# row.sh out names... : phone pictures side by side
out=$1; shift; cd ~/wt/yugioh/shots; montage $(printf 'phone-%s.png ' "$@") -tile $#x1 -geometry x844+4+0 /tmp/yb/$out.png
