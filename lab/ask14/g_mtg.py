from patch import Manual, asks
m=Manual('mtg')
m.sub("from . import draft, render, schema","from . import draft, magic_asks, render, schema")
def star(section, name):
    t=m.sec[section].elts[3]; end=m.at(t)-1; k=len(m.b[:end].rstrip()); m.edits.append((k,k,("" if m.b[:k].endswith(b",") else ",")+f"\n        *magic_asks.{name},"))
m.also("Which hand should I keep?","should i keep my hand","should i keep this hand","is my hand good","new hand or keep")
m.also("What if I hold too many cards?","how many cards can i hold","had to throw cards away","hand limit")
m.also("Before the attack or after it?","play creatures before or after attacking","cast first or attack first")
m.also("Why does my land come tapped?","my new land gives no mana")
m.add('cards',"What is a planeswalker?","A card that stays on the table like a helper. Once in each of your turns you use one of its lines, and its loyalty, the number in the white shield, "
 "goes up or down by it.","the card with plus and minus lines","number on the planeswalker","how do i use a planeswalker")
m.add('cards',"Why did my creature leave at the end of the turn?","You cast it with warp, for the cheaper price beside the moon. Later you may cast it again from exile and keep it.",
 "why did my creature disappear at the end of the turn","my creature went away","what is the moon next to the cost","moon beside the cost","two costs on a card")
m.add('casting',"Why does my spell cost more now?","What you aim it at has ward: whoever aims at it pays that too, or nothing happens.",
 "why does the spell cost 2 more when i aim at that one","it costs more when i aim at it","pay extra for a target")
m.add('signs',"What are the round signs above the big button?","The steps of a turn, from its beginning to its end. The one that is lit is now. A flag at one says that the match stops there for you.",
 "row of dots with sun and moon bottom right","what are the flags for","the beads","the string of beads","the round signs above end turn")
m.add('signs',"What are the flowers on the tree?","Your lands. Open, they have mana for you. Closed, they have been used this turn.",
 "flowers on the tree","flowers in the branches","the tree at the bottom","the blossoms")
for s,n in (('start','START'),('lands','LANDS'),('casting','CASTING'),('fight','FIGHT'),('cards','CARDS'),('winning','WINNING')): star(s,n)
m.write()
asks('mtg',[
 ("When should I attack?","When they have no good block, or when you are faster. What attacks cannot block on their next turn, so first add up what they could deal to you then.",
  "when should i attack and when stay home","should i attack or keep my creature to block","attack or defend","is it good to attack"),
 ("How do I beat a big creature?","With a spell that kills it, with two blockers together, or with two damage spells in the same turn. Damage does not stay on it after the turn.",
  "kill a big creature","their creature is too big","how do i kill a large creature","against a huge attacker"),
 ("I have too few lands. What now?","Cast what is cheap and block with it until lands come. In the next match keep a first hand with two to four lands: a new hand costs you only one card.",
  "i have no lands","stuck with 2 lands","i draw no lands","no mana"),
 ("I only draw lands. What now?","Block, and keep a spell for what hurts you most, until better cards come. Next time send back a first hand with five lands or more.",
  "i only draw lands","too many lands","nothing but lands"),
 ("Burn the creature or the player?","At first the creature that blocks you or gives them mana. The player when about 8 life is left, or when it wins the match.",
  "burn the player or the creature","aim at the player or at a creature","where do i aim lightning strike"),
 ("Which deck is good to begin with?","Mono-Red Aggro, the deck of the tutorial: cheap creatures, spells that deal damage, and you attack every turn.",
  "which deck is easiest","easiest deck","which deck should i start with","best deck for a beginner","simplest deck"),
])
