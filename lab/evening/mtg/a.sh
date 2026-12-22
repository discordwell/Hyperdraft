#!/bin/bash
cd ~/lab/evening/mtg; $LEAD/bin/far -w 3 node ./p.mjs desk /play/8a7af85faa0540d2 "$@" 2>&1 | grep -v '^t-icon\|^t-pile\|mg-flag'
