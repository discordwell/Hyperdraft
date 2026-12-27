#!/bin/bash
cd ~/wt/hearthstone; timeout 100 $LEAD/bin/far -s ~/lab/hs python ~/lab/hs/api.py "$@"
