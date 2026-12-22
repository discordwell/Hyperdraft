export PYTHONPATH=$HOME/tools/pypy/site
for j in "trace_limit=30000" "off" "trace_limit=30000,threshold=5000,function_threshold=7000" "vec=1,trace_limit=60000,max_unroll_recursion=3,inlining=1"; do echo "$j"
timeout 100 $HOME/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3 --jit $j /tmp/hs-time2.py | grep -v ^Loaded | tail -2; done
