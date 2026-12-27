cd ~/lab/clankers-even; . ~/venv/bin/activate; . ./K2.sh; P=4
OUT=h2 python try.py x8 forge-bulwark free 100 11001 $P @HARD $KB $KF $KM
OUT=h2 python try.py x8 forge-mirth,forge-ethos free 60 11001 $P @HARD $KB $KF $KM
