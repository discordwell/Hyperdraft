#!/bin/bash
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker1:/tmp/mtgb/f /tmp/mtgb/; . ~/venv/bin/activate; python /tmp/mtgb/${P:-fit}.py "$@"
