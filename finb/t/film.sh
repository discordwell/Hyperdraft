#!/bin/bash
# film.sh from to every cols name : a sheet of frames of the last video (seconds)
S="ssh -F $HOME/.ssh/$WORKERS worker4"
$S "cd /tmp/finb/video && ffmpeg -v error -y -ss $1 -to $2 -i last.webm -vf 'fps=1/$3,scale=${W:-576}:-1,tile=${4}x${R:-5}' -frames:v 1 $5.png"; rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker4:/tmp/finb/video/$5.png /tmp/finb/shots/
