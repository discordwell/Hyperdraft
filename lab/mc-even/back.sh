#!/bin/bash
# back.sh   the logs of what is done, and the matches, come here
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker1:lab/mc-even/{out,done} ~/lab/mc-even/
