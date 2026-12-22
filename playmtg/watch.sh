#!/bin/bash
# prints RSS of my renderers while idle on the match
for i in $(seq 1 45); do echo "$(date +%T) $(ps -eo pid,ppid,etimes,rss,args --sort=-rss | grep 'type=renderer' | grep -v grep | awk '{printf "%s:%ss:%dMB ",$1,$3,$4/1024}')"; sleep 2; done
