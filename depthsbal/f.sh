#!/bin/bash
# f.sh ...  duel.py on the rented machine under PyPy
cd ~/wt/depths-balance; exec $LEAD/bin/far ${W:+-w $W} -s /tmp/depthsbal ~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 /tmp/depthsbal/duel.py "$@"
