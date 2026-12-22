cd ~/wt/depths; F="$HOME/coordinator/bin/far -s /tmp/dp/t"
($F node /tmp/dp/t/scene.mjs desk 9001 carrier deep 'fire:Drone>Flagship Leviathan' 'fire:Fleet Carrier>Triton' > /tmp/dp/g1.log 2>&1 &
$F node /tmp/dp/t/scene.mjs desk 9002 wolfpack silent 'go:Hammerhead@3' 'fire:Hammerhead>Stalker' > /tmp/dp/g2.log 2>&1 &
$F node /tmp/dp/t/scene.mjs phone 9003 wolfpack silent 'guard:Hammerhead' > /tmp/dp/g3.log 2>&1 & wait)
