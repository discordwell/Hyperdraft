cd ~/lab/clankers-even; . ~/venv/bin/activate; . ./K.sh; P=4
OUT=h1 python try.py x8 mirth-bulwark,ethos-bulwark,forge-bulwark free 100 11001 $P @HARD $KB $KF $KM
OUT=h1 python try.py x8 forge-mirth,ethos-mirth,forge-ethos free 60 11001 $P @HARD $KB $KF $KM
