#!/bin/bash
# a second round on today's build: first Minecraft (builds), then two lines side by side
export PATH=$LEAD/bin:$PATH; cd ~/wt/server-look-3
far-film -w 3 "door minecraft desk" "minecraft desk 10" > ~/lab/critic/n-minecraft.log 2>&1; echo "n-minecraft $(date -u +%H:%M)" >> ~/lab/critic/done
( AGAIN=1 far-film "minecraft phone 10" "mtg desk 14" "scp desk 8" "door scp desk" > ~/lab/critic/n-a.log 2>&1; echo "n-a $(date -u +%H:%M)" >> ~/lab/critic/done ) &
( sleep 2; AGAIN=1 far-film "finance desk 10" "hearthstone desk 12" "yugioh desk 14" > ~/lab/critic/n-b.log 2>&1; echo "n-b $(date -u +%H:%M)" >> ~/lab/critic/done ) &
wait
