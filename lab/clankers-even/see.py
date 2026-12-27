"""see.py SNAP A B SEED LEVEL key=value ..  one match in words; A and B as in try.py (odd seeds: B begins)."""
import sys, os
argv = sys.argv; snap, a, b, seed, lv = argv[1], argv[2], argv[3], int(argv[4]), argv[5]
sys.argv = ['try.py', snap, f'{a}-{b}', 'free', '1', '1', '1', lv, *argv[6:]]
import importlib.util, random
spec = importlib.util.spec_from_file_location('tr', os.path.expanduser('~/lab/clankers-even/try.py')); T = importlib.util.module_from_spec(spec); spec.loader.exec_module(T); C, B = T.C, T.B
swap = seed % 2; decks = (b, a) if swap else (a, b); s = C.new_game(seed, *decks); s.log = []
bots = [B.Bot(C.SEATS[i], T.LV, random.Random(seed * 2 + 1 + i), T.JUDGE) for i in (0, 1)]
for i in (0, 1):
    if T.clocked: bots[i].clock = T.patience.Patience(lv[1:])
last = None; turn = 0
def floor(i): return ', '.join(f"{r.card.name}{'+' + '+'.join(p.card.name for p in r.parts) if r.parts else ''} {p}/{C.body(r)}{'' if r.ready else ' x'}" for r, p in zip(s.seats[i].floor, C.powers(s, i)))
while (who := C.to_move(s)) is not None:
    i = who[0]
    if s.turn != turn and who[1] == 'main':
        turn = s.turn; print(f"\n== turn {turn} {decks[i]}: " + ' | '.join(f"{decks[j]} {s.seats[j].life} [{floor(j)}] {[m.card.name + (f' {m.dmg}' if m.dmg else '') for m in s.seats[j].machines] or ''}" for j in (i, 1 - i)))
    if i != last and bots[i].clock: bots[i].clock.begin()
    last = i; m = bots[i].move(s); l = C.label(s, m); s.log = []; C.do(s, m)
    ev = [f"{e['what']} {e.get('robot') or e.get('machine') or ''}{' -' + str(e['amount']) if 'amount' in e else ''}{' ' + e['cause'] if e.get('cause') else ''}" for e in s.log if e['what'] in ('breaks', 'workshop', 'dry')]
    print(f"   {decks[i][:3]} {l}" + (f"   >> {'; '.join(ev)}" if ev else ''))
print('winner', s.winner is not None and decks[s.winner], 'turn', s.turn, [q.life for q in s.seats])
