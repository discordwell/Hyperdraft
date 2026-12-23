p='$LEAD/reports/polish/yugioh.md'; t=open(p).read()
t=t[:t.index("7. [07:30")]+"""7. [08:00, e12163641a60] Turn change: a crest of light runs from the water to your edge (theirs: dusk to theirs), stones that can strike stir one by one, a stone slab says "Your turn".
8. [08:00] A stone turned up turns over its edge; what is given up turns to light, and the greater one comes down out of it.
9. [08:00] Glints on the water at rest.
10. [08:00] The first hand is dealt from the deck, a card on each knock. Left for the frame: a pale page with a ring between Play and the table (asks.md, line 31).
11. [08:00] The last blow is longest and biggest; the court breaks with a sound. A used spell or trap goes to the graveyard and does not break.
12. Phone, fast pace, still, the last page; fps.
"""
open(p,'w').write(t)
