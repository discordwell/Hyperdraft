import pathlib
def sub(f, pairs, must=True):
    p=pathlib.Path(f); s=p.read_text()
    for a,b in pairs:
        if a not in s:
            if must: raise SystemExit((f,a[:60]))
            continue
        s=s.replace(a,b)
    p.write_text(s)
M=[
("Quick lizards and goblins in front, burn behind them, a dragon to finish.","Attack every turn from the start with small quick creatures. Burn removes what blocks, then hits the player."),
("Big plain creatures, cheap removal, and an extra card every turn.","Play one strong creature a turn and kill theirs with cheap spells. You draw extra cards, so long games are yours."),
("Mana creatures first, then a serpent that makes all of them grow every turn.","Start with small creatures that give mana, so that Ouroboroid comes early. It makes all your creatures grow every turn."),
("Every land it plays makes something bigger.","Put out creatures that grow whenever you play a land, then play a land every turn, some turns two."),
("Small creatures and cheap fire, until a dragon lands.","Kill their first creatures with cheap burn while small ones of yours hold on. Then a big flier wins the match."),
("Kills what you play, then a demon leaves both libraries with six cards.","Kill what they play until you have six black mana. Then a 6/6 flier arrives and leaves both libraries with six cards."),
("Counters and sweepers until a dragon or Ugin ends it.","Counter their spells and destroy all creatures at once when there are too many. Late, one big card of yours wins."),
("An answer to everything, then a Revelation that burns, heals and refills the hand. The hardest of the eight to win with.","Stop everything they do until you have seven mana for Jeskai Revelation. The hardest of the eight decks to win with."),
]
sub("src/table/games/mtg.py",M)
D=[
("Creatures that do something when they enter, sent away and brought back to do it again.","Play creatures that do something when they arrive, then send them away and back so that they do it again."),
("Small creatures nobody can block carry ninjas past the blockers.","Attack with small creatures that are hard to block, then swap one that got through for a ninja from your hand."),
("Throw your own creatures on the fire, and let every death hurt them.","Sacrifice your own small creatures for cards and damage. Some of your cards hurt them whenever anything dies."),
("Creatures with power 4 or more, and cards that pay you for having one.","Get a creature with power 4 or more out early: many of your other cards do more while you have one."),
("Many small creatures, each a +1/+1 counter larger every time you look.","Play many small creatures and keep putting +1/+1 counters on them, until they are too big to block."),
("Gain a little life every turn, and be paid for each drop of it.","Gain a little life every turn. Some of your creatures grow or hurt them each time you do."),
("Cheap instants and sorceries, and creatures that grow with each one cast.","Play a few creatures that get stronger with every spell, then cast several cheap spells in a turn and attack."),
("Fill your graveyard: what lies in it comes back, or makes the others larger.","Put your own cards into your graveyard. Some can be played from there, and others get bigger for each one in it."),
("Fill the table fast, then one card that makes everybody bigger.","Play many small creatures fast, then one card that makes all of them bigger, and attack with everything."),
("Small creatures that grow each time a larger one arrives.","Play small creatures first and larger ones after them: each larger one makes the small ones grow."),
]
sub("src/cards/cube/plans.py",D)
sub("docs/cards/draft.md",D,False); sub("docs/cards/mtg.md",M,False)
