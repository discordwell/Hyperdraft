S=~/scp-lab/look/scene.sh; T="$HOME/venv/bin/python $HOME/scp-lab/look/tiles.py"
~/scp-lab/look/up.sh
AT=60,150,200,240,300,420 WANTS='.scp-leaves[data-slam]' $S desk stclose close "" 1 slow > ~/lab/scp-r1.log 2>&1
AT=60,190,300,420,560,800,1000,1500 WANTS=.scp-reveal $S desk stlock lock "" 1 slow > ~/lab/scp-r2.log 2>&1
for t in stclose stlock; do f=$(ls ~/lab/film/scp-scenes/$t/$t-0/*.png 2>/dev/null); [ -n "$f" ] && $T /tmp/st/$t.jpg 3 660 $f; done; tail -4 ~/lab/scp-r1.log ~/lab/scp-r2.log
