#!/bin/bash
cd ~/lab/evening/finance && $LEAD/bin/far -w 2 node ./act.mjs "$@" 2>&1 | grep -v '^$'
