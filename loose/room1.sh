M=$LEAD/bin/make-room; W=~/wt; L=~/lab
$M 1 $W/look-n24/storage $W/scp/shots $W/hearthstone/shots $W/kin/shots $W/cats/shots $W/clankers/shots $W/yugioh/shots $W/mtg/shots $W/pokemon/shots $W/finance/shots $W/depths/shots $W/minecraft/shots $W/draft/shots > /tmp/room-a.txt 2>&1 &
$M 3 /tmp/pkmb /tmp/hsb /tmp/ck /tmp/look14 /tmp/m /tmp/pokeplay /tmp/finlook /tmp/look-keep-scratch /tmp/depthsbal-data > /tmp/room-b.txt 2>&1 &
$M 1 $L/strong-yugioh/cc $L/strong-mtg/trees $L/strong-clankers/cc > /tmp/room-c.txt 2>&1 &
wait; cat /tmp/room-[abc].txt; df -h / | tail -1
