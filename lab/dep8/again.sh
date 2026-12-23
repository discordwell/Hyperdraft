#!/bin/bash
# the scenes served anew, nothing built
ssh -F $WORKERS worker1 "pkill -f '[s]cene_app:socket_app --host 127.0.0.1 --port 8719'; true"; cd ~/wt/mend2-depths; $LEAD/bin/far -w 1 -k -s ~/lab/dep8 bash ~/lab/dep8/serve.sh 8719 | tail -1
