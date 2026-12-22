def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
p='src/ai/kindling/bot.py'
sub(p,'''        kept = [Move("lay", id) for id, card in st.sides[who].hand if card.kind == C.KIN and not any([m.source == id for m in line])]
        lines += [(*line[:-1], *kept[:n], line[-1]) for n in range(len(kept), 0, -1)]
''','''        if line[-1].kind in ("attack", "end"):
            kept = [Move("lay", id) for id, card in st.sides[who].hand if card.kind == C.KIN and not any([m.source == id for m in line])]
            lines += [(*line[:-1], *kept[:n], line[-1]) for n in range(len(kept), 0, -1)]
''')
