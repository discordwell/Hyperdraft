S=~/scp-lab/look/scene.sh
cd ~/wt/mend2-scp; $LEAD/bin/far -w 2 node ~/tools/fps.mjs 8413 scp scp:phone 2>&1 | tail -6
$S desk op open "" 1 | tail -4
REDUCE=1 $S desk re open "" 1 | tail -4
REDUCE=1 $S desk reb break "" 1 | tail -4
