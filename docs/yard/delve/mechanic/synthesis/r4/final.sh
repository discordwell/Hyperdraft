#!/bin/sh
# final.sh: every measure of round 4's decided package (the rule, the meadow's sizes in out/fell-r4.json, the leaf's
# mend and term), arms named p5; then the routes measure under it with both leaves and the partner searches.
S=${T3R4:?set T3R4 to the scratch folder that holds copy/, probe/ and out/}
cd $S
F="$(cat out/fell-r4.json)"; PK="$(cat out/package.txt)"
RULE="driveCounts=builtAll lampFreeAll=true driveShape=rising driveEdge=false"
python3 probe/ev.py p5 "$PK" --fell "$F" --what fm,bare,a1
python3 probe/ev.py p5 "$PK" --fell "$F" --what fm --fmseeds 100 --pool confirm
python3 probe/ev.py p5 "$PK" --fell "$F" --what fm --regular
# the rule with the leaf as built (fm), mended without the term (fmc), and the shipped players as they ship with the term
python3 probe/ev.py p5-rule "$RULE driveLeaf=0" --fell "$F" --what fm,fmc
python3 probe/ev.py p5-rule "$RULE driveLeaf=0" --fell "$F" --what fm,fmc --fmseeds 100 --pool confirm
python3 probe/ev.py p5-rule "$RULE driveLeaf=0" --fell "$F" --what fm,fmc --regular
python3 probe/ev.py p5-term "$RULE driveLeaf=0.25" --fell "$F" --what fm,a1
for t in cairn:2 cairn:3 hone:1 wall:2 fold:1 brace:1 cairn:2,brace:1 cairn:2,fold:1 temper:1; do python3 probe/ev.py p5 "$PK" --fell "$F" --what bare --take $t; done
for t in none cairn:2 hone:2 wall:2 fold:1 brace:1 cairn:2,brace:1; do python3 probe/ev.py p5 "$PK" --fell "$F" --what bare --take $t --seeds confirm --runs 500; done
for fh in "fh3|firstHandBy=[2,3,3]" "fhall|firstHandBy=[2,9,9]" "fw|firstWallFrom=1"; do n=${fh%%|*}; s=${fh#*|}; for t in none cairn:2 fold:1 brace:1; do python3 probe/ev.py "p5-$n" "$PK $s" --fell "$F" --what bare --take $t; done; done
J='{"driveCounts":"builtAll","lampFreeAll":true,"driveShape":"rising","driveEdge":false,"driveLeaf":0.25,"standCap":0.5}'
J0='{"driveCounts":"builtAll","lampFreeAll":true,"driveShape":"rising","driveEdge":false,"driveLeaf":0}'
probe/routes.sh p5 "$J" "$F"
for a in "cairns delve_cairn" "hones delve_hone" "walls delve_wall"; do set -- $a; probe/among.sh p5 "$J" "$F" "$1" "$2"; done
probe/routes.sh p5-asbuilt-leaf "$J0" "$F"
for a in "cairns delve_cairn" "hones delve_hone" "walls delve_wall"; do set -- $a; probe/among.sh p5-asbuilt-leaf "$J0" "$F" "$1" "$2"; done
cd $S/copy/yard && P=tuning.mech.course && T3R4_FELL="$F" node probe/locked.ts 1 -- node probe/count.ts --seeds 200 --set $P.driveCounts=builtAll --set $P.driveShape=rising --set $P.driveEdge=false --set $P.lampFreeAll=true --set $P.driveLeaf=0.25 --set $P.standCap=0.5 > $S/out/count-p5.json
echo FINAL-DONE
