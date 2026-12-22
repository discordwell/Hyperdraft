#!/bin/bash
# gen.sh OUT FROM TO LEVEL TASTE PROCS   gen.py on worker 2 in the compiled draft tree, output /tmp/strong/data/OUT there
S="ssh -F $HOME/.ssh/$WORKERS worker2"; $S mkdir -p /tmp/strong/data
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" /tmp/strong/gen.py worker2:/tmp/strong/c-draft/gen_.py
o=$1; shift; $S ". ~/venv/bin/activate; cd /tmp/strong/c-draft; setsid nohup nice python gen_.py /tmp/strong/data/$o $* > /tmp/strong/data/$o.log 2>&1 < /dev/null & sleep 20; cat /tmp/strong/data/$o.log; ls -la /tmp/strong/data"
