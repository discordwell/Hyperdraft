#!/bin/bash
# restart.sh: the scenes and the server's code of the worktree again, the page stays
S="-F $HOME/.ssh/$WORKERS"; h=worker1
rsync -a -e "ssh $S" ~/lab/hs-eleven/scenes.py ~/lab/hs-eleven/serve.sh $h:lab/hs-eleven/; rsync -a --exclude __pycache__ -e "ssh $S" ~/wt/mend2-hearthstone/src/ $h:wt/mend2-hearthstone/src/
ssh $S $h 'pkill -f "[s]cenes.py 8377"; sleep 1; . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures; cd ~/wt/mend2-hearthstone; setsid nohup timeout 3h bash ~/lab/hs-eleven/serve.sh > /tmp/hs11-scenes.log 2>&1 < /dev/null & sleep 7; tail -n 1 /tmp/hs11-scenes.log'
