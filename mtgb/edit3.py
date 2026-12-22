p='src/ai/mtg/worth.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
r('''LOOKED = 0.4 ''','''CROWDED = (1.0, 1.0, 1.0, 0.9, 0.8, 0.7, 0.6)      # the first, second, ... best spell in a hand, of its worth: the more wait, the later
LOOKED = 0.4 ''')
r('''    cards.sort(reverse=True)
    too_many = max(0, len(cards) + land_cards - 7)
    return worth + sum(cards) - (sum(cards[-too_many:]) if too_many and cards else 0.0)
''','''    cards.sort(reverse=True)
    return worth + sum(each * share for each, share in zip(cards[:max(0, 7 - land_cards)], CROWDED))
''')
r('''- UNSEEN * min(7, len(state.zones[f"hand_{foe}"].objects))
''','''- UNSEEN * sum(CROWDED[:len(state.zones[f"hand_{foe}"].objects)])
''')
r('''- **the hands**: each of the seat's cards at what it would do, less when it cannot be cast soon; a card it cannot see
  (theirs, or one a line draws) at ``UNSEEN``.''','''- **the hands**: each of the seat's cards at what it would do, less when it cannot be cast soon or many wait beside it
  (``CROWDED``); a card it cannot see (theirs, or one a line draws) at ``UNSEEN``.''')
open(p,'w').write(s)
