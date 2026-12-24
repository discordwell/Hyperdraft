p='~/wt/hints/src/wiki/hints/hearthstone.json'; s=open(p).read()
for a,b in [
 (" It deals 3 damage to all other minions, your own too. The Druid is fastest: [Awaken] brings any minion out of the hearth for 5 mana."," It deals 3 damage to all other minions, your own too. The Druid is fastest, with [Sapling Rite] and [Awaken]."),
 ("Its face-up stones show what can come back, and at what cost. Most decks have [Stone Breaker], which melts one.","Its face-up stones show what can come back, and at what cost. Most decks can melt one with [Stone Breaker]."),
 ("If you have something else to pay for, pay for it first, and you lose none.","Pay for something else first, and you lose none."),
 (", so take your largest minion back and play it before then. The Priest is weak early: attack from the start.",", so play your largest minion before then. The Priest is weak early: attack from the start."),
 ("so play Taunt minions early if you have them.","so play Taunt minions early."),
 (" A Taunt minion takes at least the first half of that."," A Taunt minion takes at least half of that."),
 ("Later very large minions come out of its hearth: save for them the cards that remove a minion of any size.","Save the cards that remove a minion of any size for the very large ones that come later."),
]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w').write(s)
