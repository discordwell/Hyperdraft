cd ~/lab/clankers-even; . ~/venv/bin/activate
python try.py x10 mirth-bulwark once,never 400 13001 4 QUICKER
python try.py x10 mirth-bulwark free 400 14001 4 QUICKER
python try.py x10 mirth-bulwark free 600 12001 4 REGULAR
python try.py x10 mirth-bulwark once,never 400 15001 4 REGULAR
OUT=h3 python try.py x10 mirth-bulwark free 60 41001 4 @HARD
