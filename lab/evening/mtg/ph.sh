#!/bin/bash
cd ~/lab/evening/mtg; $LEAD/bin/far -w 3 node ./p.mjs phone "$@" 2>&1 | grep -v '^t-icon\|^t-pile\|mg-flag'
