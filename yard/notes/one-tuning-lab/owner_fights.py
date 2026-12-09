# Lab script (one-tuning, 2026-12-08): one run's fights as read-runs.ts read them, a line a fight.
#   python3 notes/one-tuning-lab/owner_fights.py read.json
import json, sys

runs = json.load(open(sys.argv[1]))
for r in runs:
    print(f"# {r['who']} {r['difficulty']} {r['tuning']} seed {r['seed']}: {r['result']} act {r['act']} day {r['day']}")
    for f in r['fights']:
        lost = f['hpIn'] - f['hpOut']
        src = sorted(f['gritFrom'].items(), key=lambda kv: -kv[1])
        src = ", ".join(f"{k} {v}" for k, v in src[:5])
        print(f"{f['act']}.{f['day']:>2} {f['tier']:6} {f['case'][:30]:30} t{f['turns']:>2} hp {f['hpIn']:>2}->{f['hpOut']:>2} (-{lost:>2}) enemyHP {f['enemyHp']:>4} deck {f['deckSize']}")
        print(f"      dealt {f['dealt']}")
        print(f"      hits  {f['hits']}")
        print(f"      grit  {f['grit']}   from: {src}")
        print(f"      block {f['block']}  taken {f['taken']}")
        if f['doubler']:
            print(f"      doubler {f['doubler']}")
    for a in r['acts']:
        print(f"act {a['act']} end: hp after boss {a['hpAfterBoss']}/{a['maxHp']}, elites {a['elites']}, deck {len(a['deck'])}: {' '.join(a['deck'])}")
        print(f"   relics: {' '.join(a['relics'])}")
