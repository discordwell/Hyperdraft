#!/bin/bash
# on machine 1: ends what there.sh began
pkill -f 'scenes.py 8397'; pkill -f 'port 8398'; pkill -KILL -f 'hand.mjs 8399'; sleep 1; pgrep -af 'scenes.py 8397|port 8398|hand.mjs 8399' | grep -v pgrep | cut -c1-100; echo ended
