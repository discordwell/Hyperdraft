i=$1; L=~/lab/printed-1
while pgrep -f "use.py /tmp/printed-use3 $i 3" > /dev/null; do sleep 2; done
cd /tmp/printed-old4 && ~/venv/bin/python $L/pair.py /tmp/printed-old4 $i 3 310 regular simic,sc64 > $L/p-old$i.jsonl 2> $L/p-old$i.err < /dev/null
cd /tmp/printed-new4 && ~/venv/bin/python $L/pair.py /tmp/printed-new4 $i 3 310 regular simic,sc64 > $L/p-new$i.jsonl 2> $L/p-new$i.err < /dev/null
