. ~/venv/bin/activate; cd ~/wt/refuse; export PYTHONPATH=.; O=~/lab/ends/scpg/shots
l() { timeout 300 python ~/lab/ends/lay.py $1 $2 9011; }
d=$(l depths won); dl=$(l depths lost); k=$(l kindling won); kl=$(l kindling lost); s=$(l scp won); cd $O; rm -f ./*.png
node ~/lab/ends/scpg/rare.mjs 9011 kindling desk $k kindling-watch x &
node ~/lab/ends/scpg/rare.mjs 9011 kindling phone $k kindling-watch-phone x ; wait
node ~/lab/ends/scpg/rare.mjs 9011 kindling laptop $kl kindling-lost-laptop x &
node ~/lab/ends/scpg/rare.mjs 9011 kindling phone $kl kindling-lost-phone x ; wait
node ~/lab/ends/scpg/rare.mjs 9011 depths laptop $d depths-laptop &
node ~/lab/ends/scpg/rare.mjs 9011 depths laptop $dl depths-watch-laptop x ; wait
node ~/lab/ends/scpg/rare.mjs 9011 scp laptop $s scp-laptop
