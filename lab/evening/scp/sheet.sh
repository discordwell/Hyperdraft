#!/bin/bash
# sheet.sh out a b c d  -> 2-wide contact sheet
cd ~/lab/evening/scp/shots; out=$1; shift; montage "${@/%/.png}" -tile ${COLS_:-2}x -geometry ${G:-864x}+4+4 $out.png
