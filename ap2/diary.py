import sys; sys.path[:0]=["~/wt/printed-mtg-2"]
from src.cards import ALL_CARDS
ok="right"
V={
"Aang's Iceberg":["right: cast in their attack, and with a stop at their end step","MENDED (3131d3fde): the target was chosen as it resolved, unseen, and ward never asked. Now chosen as the ability goes on the stack; none may be chosen; own permanents too; what comes back enters anew (haste, enters abilities)","right: creatures and artifacts help pay, sacrifice on resolution, scry 2 asked"],
"Day of Judgment":["right: both sides, lands and enchantments stay"],
"Demolition Field":[ok,"right: only nonbasic lands of the other side; each side is asked in turn and may decline; untapped basic"],
"Floodfarm Verge":[ok,"right: grey without a Plains or an Island, a Hallowed Fountain counts"],
"Get Lost":["right; MENDED (36a36604b): the Map made by Restless Anchorage and Sentinel had another name (\"Map Token\") than these; the bot now knows what each is worth. No Map when the target is gone"],
"Hallowed Fountain":[ok,"right: asked, 2 life or tapped"],
"Island":[ok],"Plains":[ok],"Mountain":[ok],
"Meticulous Archive":[ok,ok,"right: the card is shown, graveyard or top asked"],
"No More Lies":["right: pay or not is asked with the price, exile instead of graveyard; MENDED (words): said \"your spell\" when it was an ability, and \"countered\" of a spell that cannot be"],
"Restless Anchorage":[ok,ok,"right: 2/3 flier till end of turn, stays a land, may attack when it was there at the start of the turn; MENDED: could not be copied by Three Steps Ahead while a creature","right: one Map an attack (its name: see Get Lost)"],
"Seam Rip":["MENDED (3131d3fde): as Iceberg's; a target must be taken if there is one; mana value 2 or less, tokens too"],
"Three Steps Ahead":[ok,"right","right: the copy enters with its enters ability; MENDED: animated lands; the log named no copy","right: two drawn, then the discard asked. Order of the log only: the draw is told before the counter"],
"Ugin, Eye of the Storms":["right also when Ugin is countered; MENDED: the target is chosen as the ability goes on the stack","right","right","right","right: any number of colourless nonland cards, cast free this turn. MENDED (3287c2654): a Ugin put into the hand by Stock Up came with no loyalty and died"],
"Burnout Bashtronaut":[ok,"right: once on each own turn, up to 4",ok,ok],
"Burst Lightning":["right; MENDED (3131d3fde): not offered for a card cast from exile (Tersa)",ok],
"Hexing Squelcher":["right (No More Lies does nothing, and the log now says so)","MENDED: asked for spells only, now for abilities that aim too",ok,"as line 2"],
"Hired Claw":["MENDED (3131d3fde): went off once for each attacking Lizard, the extra ones empty","right: only after they lost life, once a turn"],
"Lightning Strike":[ok],
"Nova Hellkite":[ok,"MENDED: target chosen as it goes on the stack","right: exiled at the next end step; MENDED (3287c2654): cast again from exile its enters ability did not go off"],
"Sear":["right; MENDED (words): damage to a planeswalker was not told"],
"Shock":[ok],
"Sunspine Lynx":["right; MENDED (words): Helix was said to gain 3 life","right",ok],
"Tersa Lightshatter":[ok,"right: 0, 1 or 2","MENDED (last landing): went off and did nothing with fewer than seven cards. Right: at random, a land too, this turn only"],
"Accumulate Wisdom":["right: one or, with three Lessons, all three. Not asked: the order on the bottom (no card in these decks looks there)"],
"Agna Qel'a":[ok,ok,ok],
"Artist's Talent":[ok,"right: may; no draw without a discard",ok,"right, never below the coloured part",ok,"right: spells, not combat. MENDED (3287c2654): bounced and cast again it kept its level"],
"Combustion Technique":["right: itself not counted; exiled whatever kills it this turn"],
"Firebending Lesson":[ok,ok],
"Gran-Gran":["right: attack and waterbend",ok],
"Iroh's Demonstration":["right",ok,ok],
"Monument to Endurance":["right: only what was not chosen this turn, two Monuments each their own",ok,ok,ok],
"Riverpyre Verge":[ok,"right: grey without an Island or a Mountain"],
"Spirebluff Canal":[ok,ok],
"Steam Vents":[ok,"right, asked"],
"Stormchaser's Talent":[ok,ok,ok,"right: nothing in the graveyard, nothing asked",ok,"right. MENDED as Artist's Talent"],
"Consult the Star Charts":[ok,"right: X lands, short library, kicked two"],
"Elegant Parlor":[ok,ok,ok],"Thundering Falls":[ok,ok,ok],
"Jeskai Revelation":["right for spell, permanent, player. MENDED: with every target gone it still gave everything; a creature chosen for both lay in the hand with 4 damage"],
"Lightning Helix":["MENDED: gave 3 life although its target was gone"],
"Mistrise Village":["right (printed: Mountain or Forest)",ok,"right: the next spell only. The bot never used it: mended"],
"Spell Snare":["right: offered for mana value 2 only"],
"Sunbillow Verge":[ok,ok],
"The Unagi of Kyoshi Island":[ok,"right: {4}, creatures and artifacts help; for abilities as Squelcher","MENDED: counted from its arrival, so flashed in after their draw it missed the second card; and on the stack it was told with the words of ward"],
"Ultima":["right: stack exiled with it, triggers forgotten, discard to seven, damage and until-end-of-turn gone; countered, the turn goes on"],
"Marang River Regent":[ok,"MENDED: targets chosen as it goes on the stack; none, one or two, own ones too, tokens cease","MENDED (3131d3fde): was an ability: no counterspell, no \"whenever you cast\". Now a blue instant for {3}{U} on the stack. (Words: the real card says Omen)","right: draw three, discard asked, shuffled into the library; countered it goes to the graveyard"],
}
L=[]; n=0
for c,v in V.items():
    ls=[l for l in (ALL_CARDS[c].text or "").split("\n") if l.strip()]
    if len(ls)>len(v): v=v+["-"]*(len(ls)-len(v)); print("SHORT",c,len(ls),len(v))
    for i,l in enumerate(ls): n+=1; L.append(f"| {c} | {l[:70].replace('|','/')} | {v[i]} |")
open("/tmp/ap2/table.md","w").write("\n".join(L)); print(len(V),n)
