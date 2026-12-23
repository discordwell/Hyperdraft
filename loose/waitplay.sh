#!/bin/bash
while pgrep -f "bin/far-play" >/dev/null; do sleep 3; done
date -u +%H:%M; wc -l < /tmp/b26-play.txt; grep -ac "threw:" /tmp/b26-play.txt; tail -4 /tmp/b26-play.txt | cut -c1-300
