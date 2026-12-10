"""HP the owner lost on each fight's first Work against its later Works, by act, from the turn accounts
`pnpm sim:runlog <logs> --bot none` writes. Checks hidden.md's "189 of the 249 Hall points came on a fight's first turn"
by a second road (the narration, not hidden-lib's dry runs), and measures the same for the Fell and the Salt.

A point lost is a foe's hit off his HP ("X: you take N." or "... N off your HP.") or a snap ("You take N." after
"X snaps back at you."), in a Work's lines. The killing blow is counted as written (the narration does not floor at 0).

    python3 notes/delve-balance/read-turn1.py <report dir>
"""
import collections
import glob
import re
import sys

RUNS = ['r-ff54ee30', 'r-533aafbe', 'r-dc17964d', 'r-23b58354', 'r-dec59f9b']
tot = collections.defaultdict(lambda: [0, 0, 0, 0])  # act -> [first-Work HP, later HP, fights, fights that lost HP on Work 1]
for i, key in enumerate(RUNS, 1):
    f = glob.glob(f'{sys.argv[1]}/{key}*.turns.md')[0]
    act = 1
    work = 0
    first_lost = 0
    per = collections.defaultdict(lambda: [0, 0])
    in_work = False
    for line in open(f):
        s = line.strip()
        m = re.match(r'Act (\d+), day', s)
        if m:
            act = int(m.group(1))
        if s.startswith('A fight begins:'):
            work = 0
            tot[act][2] += 1
            first_lost = 0
        if re.match(r'^\d+\. Work', line):
            work += 1
            in_work = True
            continue
        if re.match(r'^\d+\. ', line):
            in_work = False
        if not in_work:
            continue
        n = 0
        m = re.match(r'.+?: you take (\d+)\.$', s) or re.match(r'^You take (\d+)\.$', s)
        if m:
            n = int(m.group(1))
        m = re.match(r'.+?: you take (?:nothing of )?\d+: \d+ into Guard, \d+ taken by your walls, (\d+) off your HP\.$', s)
        if m:
            n = int(m.group(1))
        if n:
            tot[act][0 if work == 1 else 1] += n
            per[act][0 if work == 1 else 1] += n
            if work == 1 and first_lost == 0:
                tot[act][3] += 1
                first_lost = 1
    print(f'run {i}: ' + '; '.join(f'act {a}: first Work {v[0]}, later {v[1]}' for a, v in sorted(per.items())))
for a, v in sorted(tot.items()):
    print(f'act {a}: {v[2]} fights, {v[3]} lost HP on Work 1; HP lost on Work 1 {v[0]} of {v[0] + v[1]} ({100 * v[0] / max(1, v[0] + v[1]):.0f}%)')
