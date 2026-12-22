#!/bin/bash
# look.sh pattern [-c] : fetch and sum
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker3:/tmp/mtgb/out/ /tmp/mtgb/out/; . ~/venv/bin/activate; python /tmp/mtgb/sum.py "$@"
