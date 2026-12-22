def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
p='src/ai/kindling/bot.py'
sub(p,'''        """The line without a move it is no worse without: a made-up turn may hold one that does nothing."""
''','''        """The line without a move it is no worse without, or with the creatures it left in the hand laid before its last
        move, whichever ends best: a made-up turn may hold a move that does nothing, and lack one that costs nothing."""
''')
sub(p,'''        who, seeds = C.to_move(st)[0], [self.rng''','''        who = C.to_move(st)[0]
        kept = [Move("lay", id) for id, card in st.sides[who].hand if card.kind == C.KIN and not any([m.source == id for m in line])]
        lines += [(*line[:-1], *kept[:n], line[-1]) for n in range(len(kept), 0, -1)]
        seeds = [self.rng''')
