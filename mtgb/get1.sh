#!/bin/bash
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker1:/tmp/mtgb/f /tmp/mtgb/; . ~/venv/bin/activate; $([ "$P" = effects ] && echo /tmp/npenv/bin/python || echo python) /tmp/mtgb/${P:-fit}.py "$@"
