# until the hosted tests have an answer, or fifteen minutes
for i in $(seq 90); do grep -qE "passed|failed" /tmp/ce-hosted.log && break; pgrep -f "[h]osted-tests --there ." > /dev/null || break; sleep 10; done; date -u; tail -5 /tmp/ce-hosted.log; tail -3 /tmp/ce-py.log; cut -c1-220 ~/lab/clankers-even/r3.log
