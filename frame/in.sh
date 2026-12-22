#!/bin/bash
# in.sh <dir> <command>: run a command in the slot my kept-open browser already holds (one thing at a time).
python3 - "$1" "$2" <<'P'
import sys, json, urllib.request
js = "const {spawnSync}=await import('node:child_process'); const r=spawnSync('nice',['-n','5','bash','-c',%s],{cwd:%s,encoding:'utf8',maxBuffer:1e8}); return (r.stdout+r.stderr).slice(-6000)+'\\nexit '+r.status" % (json.dumps(sys.argv[2]), json.dumps(sys.argv[1]))
print(urllib.request.urlopen(urllib.request.Request('http://localhost:8104', js.encode()), timeout=550).read().decode())
P
