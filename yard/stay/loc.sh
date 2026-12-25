#!/bin/bash
cd ~/w/skate-stay/yard; export DOORS=stay/doors.jsonl
DACT=2 FIGHTS=a2-trench,a2-fees nice -n 12 node stay/scen.ts hat,home,stamp,notched,photo,whip,lunch 1 3 /tmp/try-stay/rows2.jsonl > /tmp/try-stay/log2 2>&1 &
DACT=3 FIGHTS=a3-next,a3-seen nice -n 12 node stay/scen.ts cover,hat,home,stamp,high,notched 0 2 /tmp/try-stay/rows3.jsonl > /tmp/try-stay/log3 2>&1 &
DACT=1 DOORS= nice -n 12 node stay/scen.ts ten,photo1,salad1,hand,days 0 2 /tmp/try-stay/rows1.jsonl > /tmp/try-stay/log1 2>&1 &
wait; echo done >> /tmp/try-stay/log1
