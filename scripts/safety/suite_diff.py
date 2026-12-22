"""Prove a deletion wave left the suite as it was.

Before the wave (at the base commit, from the repo root, writing outside the repo):
    PYTHONPATH=. pytest -q -p no:cacheprovider --junitxml=<out>/base.xml
    for f in $(cat scripts/safety/direct_run_files.txt); do PYTHONPATH=. python "$f" >/dev/null 2>&1; echo "$f $?"; done > <out>/base_direct.txt
After the wave:
    same two commands into <out>/after.xml and <out>/after_direct.txt
Then:
    python scripts/safety/suite_diff.py <out>/base.xml <out>/after.xml [--deleted tests/a.py tests/b.py ...] \
        [--direct <out>/base_direct.txt <out>/after_direct.txt]

Passes (exit 0) only when every test id present at base is present after with the
same outcome (passed / failed / error / skipped), except ids in files the wave
deleted, and no test id appears after that was not there at base, and every
direct-run file exits with the same code. Prints each difference.
"""
import sys
import xml.etree.ElementTree as ET


def outcomes(path):
    out = {}
    for tc in ET.parse(path).getroot().iter('testcase'):
        tid = f"{tc.get('classname')}::{tc.get('name')}"
        kind = 'passed'
        for child in tc:
            if child.tag in ('failure', 'error', 'skipped'):
                kind = child.tag
        out[tid] = kind
    return out


args = sys.argv[1:]
base, after = outcomes(args[0]), outcomes(args[1])
deleted, direct = [], None
if '--deleted' in args:
    i = args.index('--deleted') + 1
    while i < len(args) and not args[i].startswith('--'):
        deleted.append(args[i][:-3].replace('/', '.'))
        i += 1
if '--direct' in args:
    i = args.index('--direct')
    direct = (args[i + 1], args[i + 2])

bad = 0
for tid, k in sorted(base.items()):
    if tid not in after:
        cls = tid.split('::', 1)[0]   # tests.test_x, or tests.test_x.TestClass
        if any(cls == d or cls.startswith(d + '.') for d in deleted):
            continue
        print(f'MISSING  {tid} (was {k})'); bad += 1
    elif after[tid] != k:
        print(f'CHANGED  {tid}: {k} -> {after[tid]}'); bad += 1
for tid in sorted(set(after) - set(base)):
    print(f'NEW      {tid}: {after[tid]}'); bad += 1
if direct:
    b = dict(l.split() for l in open(direct[0]) if l.strip())
    a = dict(l.split() for l in open(direct[1]) if l.strip())
    for f, code in b.items():
        if f in a and a[f] != code:
            print(f'DIRECT   {f}: exit {code} -> {a[f]}'); bad += 1
print(f'{len(base)} base ids, {len(after)} after, {bad} differences')
sys.exit(1 if bad else 0)
