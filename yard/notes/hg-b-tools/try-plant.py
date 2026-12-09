#!/usr/bin/env python3
# Runs a command with one text replacement planted in one file, then puts the file back:
#   python3 notes/hg-b-tools/try-plant.py <file> <old> <new> -- <command ...>      (from yard/)
import subprocess, sys
f, old, new = sys.argv[1:4]
cmd = sys.argv[sys.argv.index("--") + 1:]
src = open(f).read()
assert src.count(old) == 1, f"{old!r} occurs {src.count(old)} times in {f}"
try:
    open(f, "w").write(src.replace(old, new))
    sys.exit(subprocess.run(cmd).returncode)
finally:
    open(f, "w").write(src)
