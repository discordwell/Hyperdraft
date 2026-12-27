cd ~/lab/clankers-even; . ~/venv/bin/activate; P=${P:-4}
CC=list.bulwark=Coolant_Cradle-1
t() { python try.py x6 mirth-bulwark once,never,free 80 1 $P QUICKER "$@"; }
t water=4 cost=2 rep=1 $CC/Repair_Subroutine+1
t water=4 cost=2 burn=2 burncost=4 $CC/Burnout_Protocol+1
t water=5 cost=2 burn=2 burncost=4 $CC/Burnout_Protocol+1
r() { python try.py x6 forge-bulwark,ethos-bulwark,mirth-bulwark free 300 1 $P REGULAR "$@"; }
r water=4 cost=2 rep=1 $CC/Repair_Subroutine+1
r water=4 cost=2 burn=2 burncost=4 $CC/Burnout_Protocol+1
