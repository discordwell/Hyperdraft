#!/bin/bash
rsync -a --delete -e "ssh -F $HOME/.ssh/$WORKERS" ~/wt/mend2-hearthstone/frontend/src/ worker1:wt/mend2-hearthstone/frontend/src/
