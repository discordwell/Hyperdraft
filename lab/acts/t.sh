. ~/venv/bin/activate; cd ~/wt/library
while read -r g lv; do echo "$g $lv"; timeout -s KILL 100 nice -n 10 python ~/lab/acts/rec.py $g ~/lab/acts/t/T-$g.jsonl --level $lv --secs 300 --n 3 --procs 3 < /dev/null 2>&1 | tail -4 | cut -c1-900; done <<X
hearthstone hard:tries=30,sure=1500
minecraft hard:plays=40
finance hard:tries=16,nodes=160,worlds=1,ahead=3,lines=6,sure=1500
scp hard:tries=800
kindling hard:turns=32,deals=4,again=16,tidy=4
clankers hard:tries=24
yugioh hard:tries=100
depths hard:tries=30
pokemon hard:deals=12,ahead=1
draft hard
cats hard:looks=1500
mtg hard:nodes=16,width=2,aims=2
X
