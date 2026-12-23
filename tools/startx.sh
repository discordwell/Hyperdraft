#!/bin/bash
# startx.sh LABEL hard|regular N FROM [sim flags]: starts a trial on a worker and returns; result in ~/LABEL.txt
. env.sh; export YARD=$HOME/w/foes/yard; cd $YARD
L=$1; D=$2; N=$3; F=$4; shift 4
W=8 setsid nohup ~/moth-tools/measure.sh $L $D $N dev t2 --from $F "$@" > ~/$L.txt 2>&1 < /dev/null &
sleep 1; echo started $L from $F "$@"
