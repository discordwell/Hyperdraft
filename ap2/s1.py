import subprocess,json
o=subprocess.run("ssh -F $WORKERS worker1 'cat /tmp/ap2/out/n2/*.jsonl | wc -l; date -u; uptime'",shell=True,capture_output=True,text=True).stdout; print(o)
