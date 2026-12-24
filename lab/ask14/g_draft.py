from patch import Manual, asks
m=Manual('draft')
m.sub("from . import render, schema","from . import magic_asks, render, schema")
def star(section,name):
    t=m.sec[section].elts[3]; end=m.at(t)-1; k=len(m.b[:end].rstrip()); m.edits.append((k,k,("" if m.b[:k].endswith(b",") else ",")+f"\n        *magic_asks.{name},"))
m.add('packs',"What is a draft?","{SEATS} players open packs, take cards from them and pass the rest on. Each builds a deck from what they took, and then you play the others, one after another.",
 "what do i do here","what is drafting","how does the draft work")
m.add('packs',"How many cards do I take?","Always {TAKE} from a pack, until it is empty. After {PACKS} packs each you have {POOL} cards.",
 "how many cards do i pick","why can i only take two cards","take more than two","how many packs are there","how long does the draft take")
m.add('packs',"Can I change my pick?","Until you pass the pack on. After that what you took stays yours, and what you left is gone.",
 "cant change my pick anymore","put a card back","i took the wrong card")
m.add('packs',"Where did the other cards go?","The others took them while the pack went round. When a pack comes back, the page shows which.",
 "where did my card go in the pack","the good card i saw is gone from the pack","what did the others take","can i see what the others took")
m.add('packs',"What do the arrows between the people mean?","They show to whom you hand the pack. They turn with every new pack.",
 "arrows between the people","which way do the packs go","pass left or right")
m.add('deck',"How do I build my deck?","One is laid out for you already: play it, or touch a card to put it in or out. Two colours, {SPELLS} cards and {LANDS} lands.",
 "how do i make a deck","change my deck","can i change my deck","should i just use the deck it made","is the deck good")
m.add('deck',"How many cards must a deck have?","At least {LEAST}, with the lands. The usual is {SPELLS} cards and {LANDS} lands.",
 "how many cards in the deck","how many lands do i need","how many lands should i have","how big is a deck")
m.add('deck',"Why can’t I press Play?","Your deck has too few cards. Put some in, or give it more lands, until there are {LEAST}.",
 "play button is grey","cant start the match","play does not work")
m.add('deck',"How do I add lands to my deck?","With the plus and the minus under each colour. They cost nothing. Until you do, the lands follow the colours of your cards by themselves.",
 "how do i get more lands in my deck","lands changed when i added a card","plus and minus under the windows","more lands of one colour")
m.add('deck',"Why are some of my cards not in the deck?","You took {POOL}, and a deck needs only about {SPELLS} of them, in two colours. Touch one to put it in.",
 "some of my cards are not in the deck why","unused cards","cards left over","sideboard")
m.add('deck',"What does the magic wand do?","It lays out the best deck of your cards in two colours, with its lands. Undo brings yours back.",
 "magic wand icon","the wand","build the deck for me")
m.add('deck',"What do the circles with numbers over the cards mean?","What the cards under them cost. The number beside a circle says how many of your cards cost that.",
 "circles with 1 2 3 4 over the cards","numbers over the piles","the piles of cards")
m.add('matches',"Who are {FIRST}, {SECOND} and {THIRD}?","The three who draft with you. The computer plays them, and you meet each of them once.",
 "who are ada bruno and cleo","who do i play against","are the others real people")
m.add('matches',"Do I keep my cards for the next draft?","No. Every draft starts with new packs.",
 "do i keep my cards for next time","collect cards","keep my deck","start again")
m.add('matches',"Can I play without drafting?","Yes: on the draft’s first page, choose a deck that is ready.",
 "can i play a deck without drafting","skip the draft","ready deck","play at once")
m.also("What if I lose one?","i lost a match is the draft over","i lost the first match")
m.also("Does it stay?","opponent has 8 cards at the start","why do they have eight cards","the card with plus one","plus 1 with a hand of cards","an extra card at the start")
m.also("How many colours should I take?","how many colors should i play","one colour or two","three colours")
m.also("Which hand should I keep?","should i keep my hand","should i keep this hand","is my hand good")
m.also("What if I hold too many cards?","how many cards can i hold","had to throw cards away","hand limit")
m.also("Before the attack or after it?","play creatures before or after attacking","cast first or attack first")
m.add('signs',"What are the windows with landscapes?","Your lands. With the window open a land has mana for you, with the blind down it has been used this turn.",
 "what are the little windows with landscapes","what are the windows","why is the blind down","the blinds")
m.add('signs',"What do the dice show?","The blue die is your life, the red one theirs. At nothing a player has lost.",
 "what are the dice","blue dice with 20","red dice","where do i see my life","how much life do i have")
for s,n in (('start','START'),('turn','LANDS'),('casting','CASTING'),('fight','FIGHT'),('cards','CARDS'),('winning','WINNING')): star(s,n)
m.also("Why is the skull on a mana sign?","what does the skull mean","the skull")
m.write()
asks('draft',[
 ("Which card should I take first?","The strongest of any colour: a spell that kills a creature, such as [Doom Blade], or a creature that does something at once, such as [Ravenous Chupacabra]. "
  "Settle on two colours by the end of the first pack.","what should i pick first","which card should i take","what makes a card good","how to get better cards","best cards","should i take rare cards","which two cards"),
 ("What is a removal spell?","A card that kills a creature or takes it off the table, such as [Doom Blade] or [Lightning Bolt]. About five of them make a good deck.",
  "what is removal","kill spells","how many removal spells"),
 ("How many creatures should I have?","At least 14 of your 23 cards.","how many creatures do i need","need more creatures","too few creatures"),
 ("Too many expensive cards?","At most five that cost five or more, and at least six that cost one or two.","too many expensive cards","what should my cards cost","mana curve","cheap or expensive cards"),
 ("What if I have the wrong colours?","Play the two colours of which you have the most good cards, and leave the others out, however strong they are.",
  "what if i have the wrong colors","never have the right color","my cards have too many colours","change colours in the draft"),
 ("Which card should I take from the deck I beat?","One in your colours that you can cast early, because it is in your first hand from now on.",
  "which card should i take from the loser","which card do i take after a win","choose the prize"),
 ("Should I block or take the damage?","Block when your creature lives, or when theirs is worth more. While your life is high, take a small hit.",
  "should i block or take the damage","when should i block","block or not"),
 ("When should I attack?","When they have no good block, or when you are faster. What attacks cannot block on their next turn, so first add up what they could deal to you then.",
  "when should i attack and when stay home","should i attack or keep my creature to block","attack or defend","is it good to attack"),
 ("How do I beat a big creature?","With a spell that kills it, with two blockers together, or with a blocker and a damage spell in the same turn. Damage does not stay on it after the turn.",
  "kill a big creature","their creature is too big","how do i kill a large creature","against a huge attacker"),
 ("I have too few lands. What now?","Cast what is cheap and block with it until lands come. Keep 17 lands in the deck, and send back a first hand with one land.",
  "i have no lands","stuck with 2 lands","i draw no lands","no mana"),
 ("I only draw lands. What now?","Block, and keep a spell for what hurts you most, until better cards come.",
  "i only draw lands","too many lands","nothing but lands"),
])
