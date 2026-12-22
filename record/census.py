"""What each game's boards, steps and beats are called, from one match of random moves each."""
import collections, random, sys
from src.table.game import GAME_IDS, Setup, table_game
from src.table.match import Match
for game in sys.argv[1:] or GAME_IDS:
    rules = table_game(game)
    if rules is None: print(game, 'not on the table'); continue
    you, foe = rules.first_match(); seat = rules.seat_for(you) or 0
    kinds, beats, keys, sides = collections.Counter(), collections.Counter(), collections.defaultdict(set), collections.defaultdict(set)
    for seed in (1, 2):
        m = Match(f"{seed:016x}", Setup(game, (you, foe) if seat == 0 else (foe, you), seat, 'regular', seed, {}, None)); rng = random.Random(seed)
        for _ in range(150):
            while m.foe_step(): pass
            legal = [a for a in m.legal() if not a.disabled_reason]
            if not legal: break
            ends = [a for a in legal if a.kind in ('end', 'end_turn', 'pass', 'done')]
            m.act(rng.choice(ends if ends and rng.random() < .25 else legal).id)
        for s in m.steps:
            kinds[(s.kind)] += 1
            for b in s.beats: beats[(b.get('kind') or b.get('what') or b.get('is'), tuple(sorted(k for k in b if k not in ('kind', 'what', 'is'))))] += 1
            for c in s.board['cards'].values():
                for k, v in c.items():
                    if isinstance(v, (int, bool)): keys[k].add(v)
            for w in ('you', 'foe'):
                for k, v in s.board[w].items():
                    if isinstance(v, (int, bool)): sides[k].add(v)
    show = lambda d: ' '.join(f"{k}:{'bool' if v <= {True, False} else f'{min(v)}..{max(v)}'}" for k, v in sorted(d.items()))
    print(f"== {game}\n steps {dict(kinds)}\n beats", *[f"{k}{list(f)}x{n}" for (k, f), n in beats.most_common(22)], f"\n cards {show(keys)}\n sides {show(sides)}", flush=True)
