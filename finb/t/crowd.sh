#!/bin/bash
S="ssh -F $HOME/.ssh/$WORKERS worker4"
scp -q -F $WORKERS /tmp/finb/t/crowd.py worker4:/tmp/finb/crowd.py
$S 'pkill -f "[c]rowd.py"' ; sleep 1
$S '. ~/venv/bin/activate; cd ~/wt/finance; GIVE="'"$GIVE"'" TAPE="'"$TAPE"'" CROWD='${CROWD:-5}' setsid nohup python /tmp/finb/crowd.py > /tmp/finb/crowd.log 2>&1 < /dev/null & sleep 10; cat /tmp/finb/crowd.log; curl -s -o /dev/null -w "crowd %{http_code}\n" http://127.0.0.1:8302/api/wiki/finance'
