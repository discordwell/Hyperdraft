p='tune-body.js'; s=open(p).read()
BT='\\`'
def rep(old,new):
    global s
    assert old in s, old[:90]
    s=s.replace(old,new)
# move the pouring enemy out of the rules step
a=s.index("4. Item 19(d): one Act 1 enemy pours a drink"); b=s.index("`,", a)
s=s[:a].rstrip()+s[b:]
# add the drink step after rules
anchor="  phase('Fights')\n  const attrition"
drink='''  const drink = await step('drink', `${HEAD}

Your task: rebuild drinking to the owner's third design (BRIEF 5.3, 2026-12-04; the rulings' item 19). Notes file: ${ROOT}/yard/notes/tune-drink.notes.md. The rules step before you reports: ${cut(rules.changed, 2000)}.

Read BRIEF 5.1's drinking part (the second design, now replaced), BRIEF 5.3 in full, rules 165 to 174 in the bible, the drinking code in packages/core (engine/bill.ts, the Blurred and Reeling state, the observation's bill block), every card and relic that drinks or names Blurred, Reeling or the bill, and yard/notes/drunk-verify.md.

The design, the owner's numbers: the screen counts drinks consumed (Drunk), which drops by 1 each turn; a drink does nothing on the turn it is taken, the count is read as the next turn starts; up to 2 nothing happens; from 3 each Attack has a chance to miss and from 4 each card a chance that its symbols are dead, rising 20 points in turn (3: 20/0, 4: 20/20, 5: 40/20, 6: 40/40, on to 80/80 at 10); the detective carries a debuff that says both numbers; at 10 he refuses another drink (a drink card cannot be played). The maintainer's reading, in BRIEF 5.3: each card is rolled as it comes into the hand, by its own keyed roll (rule 129, by the card's origin), and the card shows the result before the player acts (this Attack will miss this turn; this card's symbols are dead this turn and it cannot be spent); an Attack that will miss can still be spent and a card with dead symbols can still be played, so the two costs fall on the two halves of a dual-use card. Decide and write down the edges from the rules as they stand, each with a test: what a miss leaves of an Attack that also does something else; cards drawn or made during the turn; a card with no symbols, or wild ones; Both cards; whether the old order (read the count, then drop it) stays; what the forecast and the preview say.

Build it as the game's rule, not as a switch beside the old one: Blurred, Reeling and the Reeling knob the bots run added are removed, with every reader of them (migrate callers, then delete). The rule numbers stay and their sentences change; the observation tells the whole truth (the count, both chances now and next turn, each hand card's marks, the refusal at 10); the text game prints it; the wiki's rules, examples and the manual's drinking section are rewritten (the manual stays under 12,000 words). Mark the owner's numbers and words with dated comments where they are coded. Bump the save schema if the state's shape changes. List in tune-client-asks.md exactly what the browser client must now draw in place of its Blurred and Reeling marks (do not edit the client).

Then the content, by measurement with the expert first:
1. Every relic and card that named Blurred, Reeling or the old bill gets words that do something under the new costs (Iron Liver, Rosa's Tab, Hair of the Dog, Breath Mints, Black Coffee, Mean Drunk and the rest: list each, old words and new). No relic erases the costs for nothing.
2. Drink cards (the owner: "they're cards that don't always give you energy. They often do ... drink cards can be more powerful than otherwise would be because of the drawback"): size each drink card above a plain card of its cost by about what its drinks cost a player who is already at 2, so that drinking is right when a burst or a block matters now (the owner, BRIEF 5.1: "it actually makes sense sometimes when you need to burst down an enemy or defend yourself") and wrong as a habit. Not every drink gives energy.
3. Item 19(d): one Act 1 enemy pours a drink (rule 143) in a case most runs meet, as a decision for the player (the drink helps now), not a tax.
4. The simulated players value the new costs from the observation (a miss chance on Attacks in hand next turn, dead symbols, the refusal), with a behaviour test: the expert drinks past 2 when it wins the fight or saves real health, and not otherwise.

Measure on paired dev seeds, then confirm: how often each preset is at 3 or more drinks at a turn's start, the distribution of the count, what a turn at each count costs (enemy HP not dealt, symbols not spent), drink cards' pick and play rates and what forcing each in and out does to act damage, deaths while drunk, and whether any drink card or drinking relic is an always-pick or never-pick. The bar: drinking past 2 happens in a real share of fights for the expert (not 1 to 3% of turns, as before), pays when it is chosen, and sometimes ends badly.`,
    { phase: 'Rules', model: 'opus', schema: S({ rule: STR, edges: ARR, reworded: ARR, drink_cards: ARR, numbers: STR, client_asks: ARR, open: ARR, tests: STR, commit: STR }) })

'''
assert anchor in s; s=s.replace(anchor, drink+anchor)
rep("The rules step reports: ${cut(rules.changed, 2500)}; on item 11: ${cut(rules.item11, 1200)}.","The rules step reports: ${cut(rules.changed, 2500)}; on item 11: ${cut(rules.item11, 1200)}. The drinking step: ${cut(drink.rule, 800)}; ${cut(drink.numbers, 800)}.")
rep("What they say. Rules: ${cut(rules.changed, 1500)}; item 11: ${cut(rules.item11, 800)}.","What they say. Rules: ${cut(rules.changed, 1500)}; item 11: ${cut(rules.item11, 800)}. Drinking: ${cut(drink.rule, 800)}; edges ${cut(drink.edges, 800)}; ${cut(drink.numbers, 800)}.")
rep("4. Text against mechanics: for every changed or new case, enemy and rule,","4. Text against mechanics: drinking first (get to 3, 4, 5 and 10 drinks in the text game and check every number and mark on the screen against what then happens, over enough turns to see the chances; the stated chances against 2,000 keyed rolls), then for every changed or new case, enemy and rule,")
# designers
rep("Black Coffee given a new job;","Black Coffee given a new job (the drinking step may already have given it one: read tune-drink.notes.md);")
rep("Your angle: ${angle}.","On greed, the owner (BRIEF 5.3): \"You kind of want to be as greedy as you can get away with but often taking a card that will be useful later, if it's not useful now (if you're waiting for a piece on a combo), that's often bad because sometimes that combo just never shows up and it's a dead card.\" So a card that pays later is a risk the player may take, never a free upgrade: give a combo piece a floor so it is poor, not blank, alone, and do not make any single later-paying card the obviously right pick. On drinks, the owner: drink cards \"can be more powerful than otherwise would be because of the drawback\"; the drinking step has rebuilt the rule and resized the drink cards (tune-drink.notes.md), so build on that and do not redo it. Your angle: ${angle}.")
rep("['risk', 'cards that trade safety for power: drinking and the bill, health as a resource, Heat and the clock, gambling on what the next draw or the next lead is'],","['risk', 'cards that trade safety for power: drinks consumed and what they cost next turn (Attacks that miss, dead symbols), health as a resource, Heat and the clock, gambling on what the next draw or the next lead is'],")
rep("Still open by their own account: ${cut([rules.open, attrition.open, fights.open, economy.open, cards.open], 2500)}.","Still open by their own account: ${cut([rules.open, drink.open, attrition.open, fights.open, economy.open, cards.open], 2500)}. Drinking was rebuilt to the owner's third design: ${cut(drink.rule, 600)}.")
rep("off-duty mix and the valve (how often the expert Rests and why),","off-duty mix and the valve (how often the expert Rests and why), drinking (how often each preset is at 3 or more drinks, what it costs and when it pays),")
rep("(tune-client-asks.md, checked against what the steps actually built)","(tune-client-asks.md, checked against what the steps actually built; the drinking marks first)")
rep("return { rules, attrition, fights, mid, economy, designs, cards, check }","return { rules, drink, attrition, fights, mid, economy, designs, cards, check }")
open(p,'w').write(s); print('ok')
