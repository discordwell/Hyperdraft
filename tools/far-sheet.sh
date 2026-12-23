#!/bin/bash
# far-sheet.sh N NAME 'GLOB' COLSxROWS WIDTH OUT.png: a sheet of a film's frames, made on worker N and fetched.
S="ssh -F $HOME/.ssh/workers.conf"; W=worker-w$1
$S -n $W "cd ~/films/$2; which ffmpeg > /dev/null || ls ~/.cache | head -3; ffmpeg -v error -y -pattern_type glob -i '$3' -vf 'scale=$5:-1,tile=$4' -frames:v 1 /tmp/sheet-$2.png; ls $3 | wc -l"
scp -q -F $HOME/.ssh/workers.conf $W:/tmp/sheet-$2.png $6
