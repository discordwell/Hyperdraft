"""numbers.py [matches]: every number the page puts on a cat before a trick, against the number she then has, over matches of all pairings."""
import random, sys, collections
sys.path.insert(0, '~/wt/cats')
from src.table.games.cats import GAME, WHO
from src.ai.cat_house import bot as B
from src.ai.cat_house.port import SEATS, cat_id
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
n = int(sys.argv[1]) if len(sys.argv) > 1 else 72
names = sorted(DECKS); wrong = collections.defaultdict(list); seen = collections.Counter(); moves_n = collections.Counter()
def bad(kind, *what):
    wrong[kind].append(what)
for m in range(n):
    rng = random.Random(m); a, b = DECKS[names[m % 6]], DECKS[names[m // 6 % 6]]
    h = E.deal(((a.head, a.cats), (b.head, b.cats)), m, first=m // 36 % 2); h.events = []
    while h.phase != E.OVER:
        me = E.to_move(h); board = GAME.board(h, SEATS[me]); marks, bets = board['marks'], board['bets']
        if h.phase in (E.LEAD, E.ANSWER):
            for cat in h.hand[me]:
                key, mark = h.cats[cat].key, marks[cat_id(cat)]
                hidden = h.phase == E.ANSWER and board['trick']['covered']
                if h.phase == E.LEAD:
                    all_ = [mark[p] for p in E.PLACES]
                    if min(all_) != max(all_): moves_n[key] += 1
                    for p, name in enumerate(E.PLACES):
                        w = h.copy(); w.events = []; E.play(w, 4 * cat + p)
                        is_ = GAME.board(w, SEATS[me])['trick']['number']; seen['lead at a place'] += 1
                        if is_ != mark[name]: bad('the lead has another number on the sill', m, h.round, key, name, mark[name], is_)
                        faces = {r[0]: r for r in bets[cat_id(cat)][name]['rivals']}
                        for other in h.hand[1 - me]:
                            v = w.copy(); v.events = []; E.play(v, 4 * other); fight = next(e for e in v.events if e['kind'] == 'fight')
                            face = faces.get(h.cats[other].key); seen['a face on the plate'] += 1
                            if face is None: bad('a cat that is not on the plate answers', m, h.round, key, name, h.cats[other].key); continue
                            if face[1] != fight['numbers'][1]: bad('a face has another number', m, h.round, key, name, h.cats[other].key, face[1], fight['numbers'][1])
                            if face[2] != (fight['winner'] != me): bad('a face said to beat', m, h.round, key, name, h.cats[other].key, face, fight['winner'] != me)
                            if fight['numbers'][0] != mark[name] and not h.cats[other].power.quiets: bad('the lead has another number in the fight', m, h.round, key, name, h.cats[other].key, mark[name], fight['numbers'][0])
                else:
                    w = h.copy(); w.events = []; E.play(w, 4 * cat); fight = next(e for e in w.events if e['kind'] == 'fight'); is_ = fight['numbers'][1]; seen['answer'] += 1
                    at = E.PLACES[h.trick.place]; shown = mark['number'] if 'number' in mark else mark[at]
                    quiet = h.cats[h.trick.lead].power.quiets
                    if shown != is_ and not (hidden and quiet): bad('the answer has another number', m, h.round, key, shown, is_, 'against', h.cats[h.trick.lead].key, 'hidden' if hidden else '')
                    if not hidden and mark['wins'] != (fight['winner'] == me): bad('the answer wins, or not', m, h.round, key, mark, fight)
                    if not hidden and mark['against'] != fight['numbers'][0]: bad('their number against it', m, h.round, key, mark['against'], fight['numbers'][0])
                    if hidden:
                        face = {r[0]: r for r in bets[cat_id(cat)]['rivals']}.get(h.cats[h.trick.lead].key); seen['a face under the blanket'] += 1
                        if face is None: bad('nobody said this one might lie there', m, h.round, h.cats[h.trick.lead].key); continue
                        if face[1] is not None and face[1] != fight['numbers'][0]: bad('a covered face has another number', m, h.round, key, face, fight['numbers'][0])
                        if face[2] is not None and face[2] != (fight['winner'] != me): bad('a covered face said to beat', m, h.round, key, face, fight['winner'] != me)
        moves = E.legal(h)
        E.play(h, B.one_trick_ahead(h, me, rng, 2) if rng.random() < .6 else rng.choice(moves)); h.events = []
print(n, 'matches', dict(seen)); print('whose number hangs on the place:', dict(moves_n))
for k, l in wrong.items(): print(len(l), k, *(f'\n    {x}' for x in l[:6]))
print('nothing wrong' if not wrong else '')
