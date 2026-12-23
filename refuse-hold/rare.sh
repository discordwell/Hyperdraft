. ~/venv/bin/activate; cd ~/wt/refuse; export PYTHONPATH=.; mkdir -p ~/lab/ends/scpg/shots; O=~/lab/ends/scpg/shots
l() { timeout 300 python ~/lab/ends/lay.py $1 $2 9011; }
d=$(l depths won); dl=$(l depths lost); k=$(l kindling won); kl=$(l kindling lost); s=$(l scp won); sl=$(l scp lost); cd $O
node ~/lab/ends/scpg/rare.mjs 9011 depths desk $d depths-deep "" 4 &
node ~/lab/ends/scpg/rare.mjs 9011 depths phone $d depths-deep-phone "" 4 ; wait
node ~/lab/ends/scpg/rare.mjs 9011 depths laptop $dl depths-watch x &
node ~/lab/ends/scpg/rare.mjs 9011 kindling laptop $k kindling-watch x ; wait
node ~/lab/ends/scpg/rare.mjs 9011 kindling phone $kl kindling-watch-phone x &
node ~/lab/ends/scpg/rare.mjs 9011 scp laptop $s scp-watch x ; wait
node ~/lab/ends/scpg/rare.mjs 9011 depths phone $dl depths-watch-phone x &
node ~/lab/ends/scpg/rare.mjs 9011 scp phone $sl scp-watch-phone x ; wait
node ~/lab/ends/scpg/rare.mjs 9011 kindling desk $k kindling-rest
node ~/lab/ends/scpg/rare.mjs 9011 depths desk $d depths-rest
