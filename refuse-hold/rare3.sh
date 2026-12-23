. ~/venv/bin/activate; cd ~/wt/refuse; export PYTHONPATH=.; O=~/lab/ends/scpg/shots
l() { timeout 300 python ~/lab/ends/lay.py $1 $2 9011; }
k=$(l kindling won); kl=$(l kindling lost); s=$(l scp won); cd $O; rm -f ./*.png
node ~/lab/ends/scpg/rare.mjs 9011 kindling phone $k kindling-watch-phone x
node ~/lab/ends/scpg/rare.mjs 9011 kindling phone $kl kindling-lost-phone x
node ~/lab/ends/scpg/rare.mjs 9011 kindling desk $k kindling-desk
uptime
