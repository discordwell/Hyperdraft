#!/bin/bash
export PATH=$LEAD/bin:$PATH; cd ~/wt/server-look-3
for g in "$@"; do AGAIN=1 far-film "door $g desk" "$g desk 14" "$g phone 10" > ~/lab/critic/$g.log 2>&1; echo "$g $(date -u +%H:%M)" >> ~/lab/critic/done; done
