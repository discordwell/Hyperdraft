cd ~/wt/chair; ulimit -c 0
for i in 207 207 207 300 400 500; do echo $i; done | xargs -P 6 -I{} sh -c 'timeout 500 python -X faulthandler /tmp/chair/cr/vein3.py {} 240 > /tmp/chair/cr/{}.$$.log 2>&1; echo "exit $?" >> /tmp/chair/cr/{}.$$.log'
tail -n 2 /tmp/chair/cr/*.log | cut -c1-200
