#!/bin/bash
# trial.sh SNAP ROUNDS SEED0 LIST@PAIRS... : lists of /tmp/mtgb/lists one after the other, two at a time with two processes each; out t_LIST
snap=$1 n=$2 s0=$3; shift 3
cat > /tmp/mtgb/one.sh <<'X'
#!/bin/bash
. ~/venv/bin/activate; cd /tmp/mtgb; l=${4%@*}; TREE=/tmp/mtgb-snap/$1 LISTS=/tmp/mtgb/lists/$l.json exec python field.py /tmp/mtgb/f/t_$l.jsonl $2 $3 ${4#*@} 2 > f/t_$l.log 2>&1 < /dev/null
X
chmod +x /tmp/mtgb/one.sh; rsync -a -O -R -e "ssh -F $HOME/.ssh/$WORKERS" /tmp/mtgb/one.sh /tmp/mtgb/field.py /tmp/mtgb/lists worker1:/
ssh -F $WORKERS worker1 "setsid nohup timeout 1500 xargs -P 2 -n 1 /tmp/mtgb/one.sh $snap $n $s0 > /dev/null 2>&1 <<< '$*' &"
