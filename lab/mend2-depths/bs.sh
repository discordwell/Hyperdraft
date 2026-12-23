#!/bin/bash
# bs.sh "SIZE SCENE TAG from ms step" ...: builds, then films each scene; "NOBUILD=1" films what is built
cd ~/lab/mend2-depths; [ -n "$NOBUILD" ] || ./build.sh > /tmp/b.log 2>&1
for a in "$@"; do timeout 400 ./slow.sh $a; done > /tmp/bs.log 2>&1; echo done >> /tmp/bs.log
