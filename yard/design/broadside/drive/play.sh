#!/bin/sh
# play.sh "'hard','wake',3,20": a whole fight through the open page (fight, deck, seed, most turns). Prints whatever was promised and did not happen
D=$(cd "$(dirname "$0")" && pwd); $D/look.sh do "$(sed "s/ARGS/[$1]/; s/TICK/drive.fight.step(0.1)/" $D/playall.js)"
