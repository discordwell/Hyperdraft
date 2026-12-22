exec(open('/tmp/fin-edit.py').read().split("sub('src/engine")[0])
sub('src/engine/finance_core.py',[('''    may_miss: bool = False                             # it can be played with nothing to aim at
''','''    may_miss: bool = False                             # it can be played with nothing to aim at
    single: bool = False                               # a fixture that does nothing more beside another of its name
''')])
sub('src/cards/finance/floor.py',[('''{TOO_BIG} Debt or more, your Rate is 0 and none of it falls due.", BULL,
''','''{TOO_BIG} Debt or more, your Rate is 0 and none of it falls due.", BULL, single=True,
''')])
sub('src/ai/finance/judge.py',[('''        for p in s.fixtures:
            add(_FLOOR[p.card.name], sign)
''','''        stands: list[C.Card] = []                      # of these a second one is worth nothing, on the floor or in the hand
        for p in s.fixtures:
            if p.card.single:
                if p.card in stands:
                    continue
                stands.append(p.card)
            add(_FLOOR[p.card.name], sign)
'''),('''        for _, card in s.hand:
            add(_HAND[card.name], sign)
''','''        for _, card in s.hand:
            if card.single and card in stands:
                continue
            add(_HAND[card.name], sign)
''')])
