cd ~/lab/clankers-even; . ~/venv/bin/activate; . ./K.sh; P=4
for v in 12 22 50; do python try.py x8 mirth-bulwark free 200 13001 $P QUICKER $KB $KF $KM value=$v; done
r() { python try.py x8 $1 free $2 7001 $P REGULAR ${@:3} | sed 's/free //;s/ REGULAR//;s/mirth v bulwark, mirth wins:/M-B/;s/forge v bulwark, forge wins:/F-B/;s/ethos v bulwark, ethos wins:/E-B/;s/forge v mirth, forge wins:/F-M/;s/forge v ethos, forge wins:/F-E/;s/ethos v mirth, ethos wins:/E-M/'; }
r forge-bulwark,mirth-bulwark,ethos-bulwark 800
r forge-bulwark,mirth-bulwark,ethos-bulwark 800 water=5
. ./K2.sh
for v in 12 24; do python try.py x8 mirth-bulwark free 400 14001 $P QUICKER $KB $KF $KM bulwarkval=$v mirthval=38; python try.py x8 mirth-bulwark free 400 14001 $P QUICKER $KB $KF $KM bulwarkval=38 mirthval=$v; done
python try.py x8 mirth-bulwark free 400 14001 $P QUICKER $KB $KF $KM bulwarkval=38 mirthval=38
OUT=h2l python try.py x9 forge-bulwark free 60 21001 4 @HARD
OUT=h2l python try.py x9 forge-mirth,forge-ethos free 40 21001 4 @HARD
python hand14.py x9 2400 4
