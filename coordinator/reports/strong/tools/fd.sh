#!/bin/bash
# fd.sh ARGS...   dlab.py in the compiled tree on worker 2
cd /tmp/strong/dc && exec $LEAD/bin/far -w 2 -s $LEAD/reports/strong/dlab.py python $LEAD/reports/strong/dlab.py "$@"
