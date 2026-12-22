#!/bin/bash
# mine.sh [port ...]   lists my servers and drivers on the rented machine; with ports, stops what listens there
for p in "$@"; do fuser -k -TERM $p/tcp; done 2>&1; sleep 1
ps -eo pid,lstart,args | grep -E "port 822[12]|driver.mjs" | grep -v grep | cut -c1-200; true
