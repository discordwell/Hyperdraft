"""story.py FILE...   what the matches of lab.py --out say for the deck pages: opening hands, when matches are decided, going first"""
import sys, json, collections
rows = [json.loads(l) for f in sys.argv[1:] for l in open(f)]
O = collections.defaultdict(lambda: collections.defaultdict(list)); base = collections.defaultdict(list); first = collections.defaultdict(lambda: [[], []]); T = collections.defaultdict(list); turn = collections.defaultdict(collections.Counter)
for r in rows:
    for s in (0, 1):
        k = r['decks'][s]; x = .5 if r['won'] is None else float(r['won'] == s); base[k].append(x); first[k][s].append(x); T[k].append((r['turns'], x))
        for n in set(r['open'][s]): O[k][n].append(x)
        L = [v if s == 0 else 1 - v for v in r['line']]
        # the last turn after which the winner's chance never fell below one half
        good = [v if x == 1 else 1 - v for v in L]; t = len(good)
        while t > 0 and good[t - 1] >= .5: t -= 1
        turn[k][min(20, t + 1)] += 1
m = lambda v: 100 * sum(v) / max(1, len(v))
for k in base:
    print('\n%s %.0f%% of %d; begins %.0f%% (%d), second %.0f%% (%d); short matches (12 turns or fewer) %.0f%% (%d), long (18+) %.0f%% (%d)' % (k, m(base[k]), len(base[k]), m(first[k][0]), len(first[k][0]), m(first[k][1]), len(first[k][1]), m([x for t, x in T[k] if t <= 12]), sum(t <= 12 for t, x in T[k]), m([x for t, x in T[k] if t >= 18]), sum(t >= 18 for t, x in T[k])))
    n = sum(turn[k].values()); c = 0; out = []
    for t in sorted(turn[k]): c += turn[k][t]; out.append('%d:%.0f' % (t, 100 * c / n))
    print('  the lead is kept from turn t on, share of matches so far:', ' '.join(out))
    q = sorted(O[k].items(), key=lambda e: -m(e[1])); print('  in the first five:', '; '.join('%s %+.0f (%d)' % (a, m(v) - m(base[k]), len(v)) for a, v in q if len(v) >= 25))
