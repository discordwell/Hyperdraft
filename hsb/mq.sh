cd $LEAD/reports/hearthstone-balance; k=0
for w in 1 3 4; do timeout 400 ./c.sh y -w $w pairs hard:judge=j5b.json 14 4 Mage -cards off=$((2000+k*50)) max=280 > /tmp/hsb/Mq-$w-$k.txt 2>&1 & k=$((k+1)); done; wait; python3 pool.py /tmp/hsb/Mq-*.txt
