# the same three positions in the real engine: numbers, who wins, both scores after
import sys; sys.dont_write_bytecode = True; sys.path.insert(0, '~/wt/cats')
from src.engine import cat_house as E
from src.cards.cats.house import CATS, HEADS, DECKS
P = dict(couch=0, beam=1, bowl=2); K = dict(velvet='duchess', bun='cinnamon', marsh='marshmallow', whisper='whispertoes', gary='garyjunior', bart='bartholomew')
def show(title, you, opp, lead_side, lead, answers, place, gift=(0, 0), more=(0, 0)):
    decks = ((HEADS['reginald'], DECKS['Naptime Tyrants'].cats), (HEADS['greg'], DECKS["Greg's Diary"].cats)); h = E.deal(decks, 1)
    h.cats = list(h.cats); idx = {}
    def add(n): idx.setdefault(n, len(h.cats)); h.cats.append(CATS[K.get(n, n)]) if idx[n] == len(h.cats) else None; return idx[n]
    for side, house in ((0, you), (1, opp)):
        for pl, cats in zip((0, 1, 2), house):
            for n in cats: h.lay(add(n), side, pl)
    h.leader, h.next[0], h.next[1] = lead_side, *gift; h.bonus[0], h.bonus[1] = more
    print(title, 'scores', E.score(h, 0), E.score(h, 1), 'couch', E.couch(h, 0), E.couch(h, 1))
    for a in answers:
        g = h.copy(); l, r = add(lead), add(a); g.cats = h.cats; won, nums, why = E.compare(g, l, r, P[place]); t = E.Trick(); t.lead, t.answer, t.place = l, r, P[place]; g.trick = t; g.events = None
        real = E._round_over; E._round_over = lambda *_: None
        try: E._answered(g)
        finally: E._round_over = real
        print('  ', lead, nums[0], 'v', a, nums[1], why, '->', 'lead' if won else 'answer', '| scores', E.score(g, 0), E.score(g, 1), 'couch', E.couch(g, 0), E.couch(g, 1), 'next', g.next[0], g.next[1])
A = (['pillow', 'bun'], ['toby'], ['whiskers', 'earl', 'eduardo', 'inkblot']); B = ([], [], ['knives', 'pancake', 'mayhem', 'bart'])
show('1', A, B, 1, 'velvet', ['whisper', 'marsh', 'pomf', 'biscuit', 'gary'], 'beam')
A3 = (A[0], ['toby', 'velvet', 'marsh'], A[2]); show('3', A3, B, 0, 'pomf', ['carnage'], 'couch', gift=(0, 3))
show('4', (['pillow', 'bun', 'pomf'], A3[1], A[2]), (['carnage'], [], B[2]), 1, 'tufts', ['whisper', 'biscuit', 'gary'], 'bowl')
