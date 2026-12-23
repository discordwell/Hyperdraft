#!/bin/bash
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker1:/tmp/mtgc/f /tmp/mtgc/; . ~/venv/bin/activate; $([ "$P" = effects ] && echo /tmp/npenv/bin/python || echo python) /tmp/mtgc/${P:-fit}.py "$@"
