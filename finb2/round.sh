#!/bin/bash
# round.sh SNAP FROM NAME SECS : quick matches with judge(s) FROM on machine W into /tmp/finb2d/NAME.*
d=/tmp/finb2d; mkdir -p $d; rm -f $d/$3.*; cd ~/wt/finance-balance
$LEAD/bin/far -w ${W:-4} -s /tmp/finb2/gen.py -s /tmp/finb2/lab.py -s /tmp/finb2/snap/$1 -s /tmp/finb2/j env SNAP=$1 bash -c "mkdir -p $d; rm -f $d/$3.*; python /tmp/finb2/gen.py $d/$3 $2 $4 ${P:-3} ${SEED:-1}"
rsync -az -e "ssh -F $HOME/.ssh/$WORKERS" "worker${W:-4}:$d/$3.*" $d/
