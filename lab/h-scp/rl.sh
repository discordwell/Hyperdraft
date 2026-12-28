#!/bin/bash
# rl.sh DECK SIZE STATE...   lays a road of that deck out at every state on my server and takes the pictures r-STATE-SIZE
DECK=$1 SIZE=$2; shift 2
cd ~/wt/h-scp && ~/venv/bin/python ~/lab/h-scp/roads.py 8414 scp $DECK > ~/lab/h-scp/roads.txt || exit 1
declare -A N=([first]=1 [take1]=2 [meet2]=3 [meet4lost]=4 [take5]=5 [meet6]=6 [won]=7 [over3]=8 [over0]=9 [meet5]=10)
B=$(cat /tmp/hd-table-8414/base)
WRONG='js const o=[],w=innerWidth,h=innerHeight; if(document.documentElement.scrollHeight>h+1||document.documentElement.scrollWidth>w+1)o.push("the page rolls"); for(const e of document.querySelectorAll(".rd-card,.rd-slot,button,h1,h2,h3,.rd-portrait,.rd-lies")){const r=e.getBoundingClientRect(); if(r.width&&(r.right>w+6||r.left<-6||r.bottom>h+6||r.top<-6))o.push(e.className+" "+e.textContent.slice(0,20))} for(const e of document.querySelectorAll(".rd-offer header")) if(e.getBoundingClientRect().top<42)o.push("under the strip "+e.textContent.slice(0,20)); return o.slice(0,6)'
for s in "$@"; do ~/lab/h-scp/p $SIZE "go /draft/scp/run/$(printf %016x $((B + ${N[$s]})))" "wait 2000" "shot r-$s-$SIZE" "$WRONG"; done
