#!/bin/bash
# only the scene server again (after a change of scene.py)
cd ~/wt/mend2-finance; F=$LEAD/bin/far
$F -w 3 bash -c "pkill -f '[s]cene.py 8967'; true"
$F -w 3 -k ~/venv/bin/python ~/lab/finance-polish/scene.py 8967
for i in $(seq 30); do ssh -F $WORKERS worker3 "curl -sfm2 -o /dev/null http://127.0.0.1:8967/api/table/games" && exit 0; sleep 1; done; echo "does not answer"
