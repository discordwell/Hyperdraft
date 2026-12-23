#!/bin/bash
# on machine 1: ends what there.sh began
pkill -f 'scenes.py 8387'; pkill -f 'port 8388'; pkill -KILL -f 'hand.mjs 8389'; sleep 1; pgrep -af 'scenes.py 8387|port 8388|hand.mjs 8389' | grep -v pgrep | cut -c1-100; echo ended
