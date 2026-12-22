#!/bin/bash
cd ~/lab/evening/mtg; $LEAD/bin/far -w 3 node ./p.mjs desk /play/a5162ee7d8d14aac "$@" 2>&1 | grep -v '^t-icon\|^t-pile\|mg-flag'
