#!/bin/bash
# blow.sh size seed turn kind [deck,deck] : one blow at several of its moments (T="100,200")
cd /tmp/d; rm -f shots/blow* shots/a.png; ssh -F $WORKERS worker3 'rm -f /tmp/d/shots/blow*'
id=$(np/bin/python calm.py $2 $3 $4 $5 | tail -1 | cut -d' ' -f1); echo $id
sed "s/ID/$id/;s/TIMES/[${T:-60,130,200,260,300,380,480,600,760}]/" blow.js | timeout 110 ./r $1
np/bin/python sheet.py a ${W:-640} ${C:-3} $(cd shots; ls -v blow*-$1.png | sed 's/.png//')
