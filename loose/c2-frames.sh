#!/bin/bash
# bring the frames of the last film time $1 here
S="-F $HOME/.ssh/$WORKERS"; T=$1; w=$(cat /tmp/far-film-server-look-3.on)
rsync -a -e "ssh $S" "worker$w:lab/film/server-look-3/$T/shots/" ~/lab/film/server-look-3/$T/shots/
ls ~/lab/film/server-look-3/$T/shots
