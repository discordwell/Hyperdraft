#!/bin/bash
# py.sh args...   lab.py from the worktree, on ordinary Python (PyPy is twice as slow for this core)
exec python $HOME/coordinator/reports/hearthstone-balance/lab.py "$@" 2>&1 | grep -v ^Loaded
