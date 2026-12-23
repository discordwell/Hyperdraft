cd ~/wt/mend2-kindling; export PORT=8391; curl -sfm3 -o /dev/null http://127.0.0.1:8391/api/table/games || bash /tmp/kin5/web/go.sh
A="node /tmp/kin5/web/act.mjs"
for c in "" "calm=1"; do for t in "920012 drag=Stormchaser>Fenwarden up=0" "920008 drag=Petal#2>Gatepaw up=0" "920018 drag=Firecracker>Stormchaser up=0" "920016 drag=Emberchick>place:front up=0"; do set -- $t; echo "== $t $c"; $A desk $1 e $c wait=6000 heard=drop $2 up=0 wait=5500 heard=1 2>&1 | grep HEARD; done; done
