"""Damage dealt to foes by the card that fired it, per run, from the turn accounts `pnpm sim:runlog <logs> --bot none` writes.

Settles the two readers' different shares (his-runs.md and solved.md). Three counts per card:
  gross  every "Foe N takes D" line, Guard and overkill included (his-runs' count)
  hp     what came off the foe's HP, overkill included (the Guard part left out)
  solved the solved reader's own parse (owner-damage.py), which also credits the player's walls taking hits
         and drops every hit that met Guard

    python3 notes/delve-balance/read-damage.py <report dir>
"""
import collections
import glob
import re
import sys

RUNS = ['r-ff54ee30', 'r-533aafbe', 'r-dc17964d', 'r-23b58354', 'r-dec59f9b']

for i, key in enumerate(RUNS, 1):
    f = glob.glob(f'{sys.argv[1]}/{key}*.turns.md')[0]
    gross, hp, solved = collections.Counter(), collections.Counter(), collections.Counter()
    card = None
    scard = None
    for line in open(f):
        s = line.strip()
        if re.match(r'^\d+\. ', line):
            scard = None
        if s == '—':
            card = None
        m = re.match(r'Block \d+: (.+?) fires', s)
        if m:
            card = scard = m.group(1)
            continue
        m = re.match(r'(.+?) \d+ takes (\d+)\.$', s)
        if m and scard:
            solved[scard] += int(m.group(2))
        if card is None or ' on block ' in s:
            continue
        m = re.match(r'(.+?) \d+ takes (\d+)\.$', s)
        if m:
            gross[card] += int(m.group(2))
            hp[card] += int(m.group(2))
            continue
        m = re.match(r'(.+?) \d+ takes (\d+): (\d+) into Guard, (\d+) off its HP\.$', s)
        if m:
            gross[card] += int(m.group(2))
            hp[card] += int(m.group(4))
    row = [f'run {i}']
    for name, c in (('gross', gross), ('hp', hp), ('solved', solved)):
        t = sum(c.values())
        row.append(f'{name} {100 * c["Drive Home"] / t:.1f}% of {t}')
    print(' | '.join(row))
    if '-v' in sys.argv:
        t = sum(gross.values())
        for c, n in gross.most_common(8):
            print(f'     {c:20s} {n:6d} {100 * n / t:5.1f}%')
