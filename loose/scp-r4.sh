S=~/scp-lab/look/scene.sh
~/scp-lab/look/up.sh | tail -1
$S phone opp open "" 1 | tail -4
$S desk lo lock "" 1 | tail -4
$S desk fb break "" 1 fast | tail -4
$S desk fo open "" 1 fast | tail -4
REDUCE=1 $S desk re2 open "" 1 | tail -4
