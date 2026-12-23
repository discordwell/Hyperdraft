p='$LEAD/reports/even/hearthstone.py'; s=open(p).read()
s=s.replace("OUT = {c: {k: n for k, n in x.items() if k not in SOUL[c]} for c, x in DECKS.items()}","OUT = {c: {k: n - (n > 1 and K.CARDS[k].cls != 'Neutral') for k, n in x.items() if k not in SOUL[c]} for c, x in DECKS.items()}      # of two copies of a card of the class one stays")
open(p,'w').write(s)
