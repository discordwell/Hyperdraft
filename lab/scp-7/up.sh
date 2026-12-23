#!/bin/bash
# up.sh: this worktree's server on 8481, its dev client on 8482, a browser that takes js on 8483
cd ~/wt/mend2-scp; (setsid $LEAD/bin/serve 8481 > /tmp/scp7-serve.log 2>&1 &)
cd frontend; (VITE_BACKEND_TARGET=http://127.0.0.1:8481 setsid npx vite --port 8482 --strictPort --host 127.0.0.1 > /tmp/scp7-vite.log 2>&1 &)
cd ~/lab/scp-7; (BASE=http://127.0.0.1:8482 setsid ~/bin/heavy node hand.mjs 8483 > hand.log 2>&1 &)
