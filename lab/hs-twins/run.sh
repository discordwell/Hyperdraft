W=~/wt/server-look; L=~/lab/hs-twins
for p in 1 2 3 4; do ~/venv/bin/python $L/twins.py $W $p 65 & done; for p in 11 12 13; do ~/venv/bin/python $L/leak.py $W $p 65 | tail -1 | sed 's/^/PLANTED LEAK: /' & done; wait
