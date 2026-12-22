#!/bin/bash
# go.sh ARGS   ev.py on machine ${W:-1}; the rows (/tmp/fineven/out/..) come back
cd /tmp/fineven && $LEAD/bin/far -w ${W:-1} -s /tmp/fineven/ev.py -s /tmp/fineven/snap/${SNAP:-e0} -s /tmp/fineven/p -b $3 env PYTHONHASHSEED=0 SNAP=${SNAP:-e0} PATCH=$PATCH VS=$VS SAME=$SAME python /tmp/fineven/ev.py "$@"
