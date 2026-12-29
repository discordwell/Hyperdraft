#!/bin/bash
# pack.sh   The rules of this tree, compiled, as one file beside this one: a machine without mypyc can play with them.
set -eu
cd "$(dirname "$0")/../../.."
python - <<'Q'
import hashlib, shutil, subprocess, sys, os
sys.path.insert(0, 'scripts/table/lead'); sys.path.insert(0, 'scripts')
from compile_cores import CORES
from pathlib import Path
import cores
h = hashlib.sha256(b"".join(Path(m).read_bytes() for m in CORES['finance'])).hexdigest()[:16]
kept = cores.HANDS / 'cores' / f'finance-{h}'
if not kept.exists():
    env = {**os.environ, 'PATH': f"{cores.tools()}:{os.environ['PATH']}"}
    subprocess.run([sys.executable, 'scripts/compile_cores.py', str(kept) + '-making', 'finance'], check=True, env=env); Path(str(kept) + '-making').rename(kept)
print(kept)
subprocess.run(['tar', 'czf', 'scripts/table/even/core.tgz', '-C', str(kept), '.'], check=True)
Q
tar tzf scripts/table/even/core.tgz; ls -la scripts/table/even/core.tgz
