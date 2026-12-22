def edit(f, pairs):
    t=open(f,encoding='utf-8').read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w',encoding='utf-8').write(t)
edit('src/table/games/cats.py',[
('from src.cards.cats.house import BREED_TEXT, DECKS','from src.cards.cats.house import BREED_SHORT, BREED_TEXT, DECKS'),
('''"breed_text": BREED_TEXT[spec.breed],
                    "flavor"''','''"breed_text": BREED_TEXT[spec.breed],
                    "breed_short": BREED_SHORT[spec.breed], "flavor"'''),
('''    lead, and by itself while a blanket waits for your answer. The cat you have led keeps its own until it is answered."""
''','''    lead, and by itself while a blanket waits for your answer or somebody would have something to choose after it. The cat
    you have led keeps its own until it is answered."""
'''),
('''    if covered(h, me):
        return {cat_id(c): bets.bet(h, me, c) for c in h.hand[me]}
    return {}
''','''    if h.phase == E.ANSWER:
        return {cat_id(c): bets.bet(h, me, c) for c in h.hand[me] if covered(h, me) or bets.asks(h, me, c)}
    return {}
'''),
('''            + (f" (beaten by {_beaten(bet)} it may be)" if bet else "") for name, m, bet in marks)
''','''            + (f" (beaten by {_beaten(bet)} it may be)" if bet and trick["covered"] is True else "")
            + (f" (then {' or '.join({'you': 'you', 'foe': 'they'}[who] for who in bet['asks'])} may choose more)" if bet and bet["asks"] else "")
            for name, m, bet in marks)
'''),
])
