#!/bin/bash
# on machine 1: ends what there.sh began
pkill -f 'scenes.py 8377'; pkill -f 'port 8378'; pkill -KILL -f 'hand.mjs 8379'; sleep 1; pgrep -af 'scenes.py 8377|port 8378|hand.mjs 8379' | grep -v pgrep | cut -c1-100; echo ended
