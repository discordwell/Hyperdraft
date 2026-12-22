#!/bin/bash
# py.sh SCRIPT args   any lab script on the rented machine under PyPy; d/ and o/ come back
cd ~/wt/depths-balance; exec $LEAD/bin/far ${W:+-w $W} -s /tmp/depthsbal -b /tmp/depthsbal/d -b /tmp/depthsbal/o ${PY:-~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3} "$@"
