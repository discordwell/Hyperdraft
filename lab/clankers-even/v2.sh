cd ~/lab/clankers-even; . ~/venv/bin/activate; P=${P:-5}
K="cost=2 rep=1"; L=list.bulwark=Reactive_Shielding-1/Repair_Subroutine+1; F=list.forge=Apex_Coilgun-1/Sacrificial_Plating+1
t() { python try.py x6 mirth-bulwark once,never 100 1001 $P QUICKER "$@"; python try.py x6 forge-bulwark,ethos-bulwark,mirth-bulwark free 200 2001 $P QUICKER "$@"; python try.py x6 forge-bulwark,ethos-bulwark,mirth-bulwark free 400 3001 $P REGULAR "$@"; }
t water=4 $K $L $F
t water=3 $K $L $F
t water=4 $K $F
t water=4 rep=1 $L $F
python try.py x6 forge-ethos,forge-mirth,ethos-mirth free 200 2001 $P QUICKER $F
python try.py x6 forge-ethos,forge-mirth,ethos-mirth free 400 3001 $P REGULAR $F
