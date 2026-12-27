#!/bin/bash
cd ~/lab/fin19
./w.sh sync
D='at=864/640,let,wait=2600'; P='at=200/560,let,wait=2600'
EVERY=60 COLS=6 WIDE=700 ./w.sh film desk 404 dg-d "play:Downgrade:Fox;wait:600" phone 404 dg-p "play:Downgrade:Fox;wait:600"
./w.sh run node looks.mjs 8893 s "phone:412:where=0,take=Phoenix,$P,where=1,shot=1,take=Hawk,$P,where=2,shot=2,take=Hummingbird,$P,where=3,shot=3,end=9000,where=4" "desk:412:where=0,take=Phoenix,$D,where=1,shot=1,take=Hawk,$D,where=2,shot=2,take=Hummingbird,$D,where=3,shot=3,end=9000,where=4" "phone:502"
echo done
