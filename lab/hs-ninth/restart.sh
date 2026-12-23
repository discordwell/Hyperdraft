#!/bin/bash
# restart.sh: the scenes and the server's code of the worktree again, the page stays
S="-F $HOME/.ssh/$WORKERS"; h=worker1
rsync -a -e "ssh $S" ~/lab/hs-ninth/scenes.py ~/lab/hs-ninth/serve.sh $h:lab/hs-ninth/; rsync -a --exclude __pycache__ -e "ssh $S" ~/wt/mend2-hearthstone/src/ $h:wt/mend2-hearthstone/src/
ssh $S $h 'pkill -f "[s]cenes.py 8387"; sleep 1; . ~/venv/bin/activate; export HYPERDRAFT_PICTURES=~/pictures HYPERDRAFT_PICTURES_MADE=/tmp/hd-pictures; cd ~/wt/mend2-hearthstone; setsid nohup timeout 3h bash ~/lab/hs-ninth/serve.sh > /tmp/hs9-scenes.log 2>&1 < /dev/null & sleep 7; tail -n 1 /tmp/hs9-scenes.log'
