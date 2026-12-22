#!/bin/bash
# go.sh: build and restart my server on 8301
cd ~/wt/finance; $LEAD/bin/far bash -c 'cd frontend && npx vite build 2>&1 | grep -E "error|built" | head' && bash /tmp/finb/t/restart.sh
