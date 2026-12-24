"""Answers that a third writer's questions found missing."""
import json,subprocess
from patch import Manual, W
def game(g):
    subprocess.run(['git','-C',str(W),'checkout','HEAD','--',f'src/wiki/{g}.py'],check=True); return Manual(g)
def hint(g,q,a,*also):
    p=W/f'src/wiki/hints/{g}.json'; h=json.loads(p.read_text())
    h['asks']=[x for x in h['asks'] if x['ask']!=q]+[{'ask':q,'answer':a,**({'also':list(also)} if also else {})}]
    p.write_text(json.dumps(h,ensure_ascii=False,indent=1)+'\n')
subprocess.run(['git','-C',str(W),'checkout','HEAD','--','src/wiki/hints','src/wiki/magic_asks.py'],check=True)
m=game('hearthstone')
m.add('words',"What happened when I burned that card?","It has an Ember, the tag with the flame: that happens each time the card is burned. A Glow, the tag with the sun, works for as long as the card lies in the hearth.",
 "burned a card and something happened","the card did something in the fire","got a soldier from burning a card")
m.also("When does a card get cheaper?","how did they play such a big card so early","why was their big minion so cheap","big dragon on an early turn")
m.write()
m=game('minecraft')
m.add('light',"Why did I lose health?","A mob struck down a lane that nobody of yours guards. Or a monster stands inside your base: it strikes you past all walls. Or a card did it. The clock at the top of the table shows which.",
 "lost a heart and nobody hit me","i took damage at night","my health went down")
m.add('mobs',"Where did my mob go?","It was struck down, or what it struck hit back, or a card took it. A Creeper blows itself up as it strikes.",
 "my mob disappeared","my monster is gone after it attacked","my creeper is gone","it exploded")
m.add('mining',"Why do I get more there the next time?","You dug one deeper. Every lane gives more the second time you mine it yourself, and most from the third time on. The pictures over it show what it gives now.",
 "why is there more wood now","there were 2 logs and now there are more","does mining get better")
m.write()
m=game('scp')
m.add('guards',"Why can't I do anything more?","Your actions for this turn are spent: your lamps are out, or your matches burnt. They are back when your next turn begins. Money alone is not enough.",
 "i still have money but cant play","all my matches are burnt","nothing works any more this turn","no actions left")
m.write()
s=(W/'src/wiki/magic_asks.py').read_text()
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
i=s.index('("I blocked and still lost life. Why?"')
s=s[:i]+'''("Why did they lose no life when I attacked?", "One of theirs blocked: then the two creatures fight each other, and nothing reaches the player unless yours has trample. Or a "
     "spell stopped it.",
     "i attacked and they lost no life", "my attack did nothing", "my attack did no damage", "they still have the same life"),
    '''+s[i:]
import re
r=re.search(r'\("How many lands can I play\?", "([^"]*)"',s); print(r.group(0))
s=s.replace(r.group(0),'("How many lands can I play?", "One in each of your turns. Do it every turn while you have one: each gives one mana more, and you can pay for larger cards."')
(W/'src/wiki/magic_asks.py').write_text(s)
m=game('draft')
m.add('packs',"Why did all the cards change?","You took your {TAKE} cards, and the pack went on to your neighbour. What lies there now is the pack that your other neighbour has handed you.",
 "all the cards are different now","the cards changed after i picked","these are not the same cards")
m.add('packs',"What is the yellow label with the colours?","What most of your cards would make together: a kind of deck, such as Evolve. Rest the mouse on it, or a finger, and it says how it is played.",
 "what does evolve mean next to my cards","the yellow label at the bottom","the name with three colours","what does it say my deck is")
m.add('packs',"What are the landscapes at the top while I pick?","The colours you have taken so far. The more cards you take of a colour, the more of the windows show its country, and the small card there says how many you have.",
 "pictures of the sea and trees at the top","the row of little pictures","the landscapes between the people")
m.also("How many cards do I take?","pressed a card and it says one more","why must i take another one","one more button")
m.also("Why can’t I press Play?","cant start with my deck")
m.write()
m=game('cats')
m.add('breeds',"Why did I not get the cat I beat?","It is Fluffy, and too heavy to take: it lies down in its owner’s house though it lost. Your own cat comes home to you as always.",
 "i won but they kept their cat","their cat went back to them","i beat the fluffy one and did not get it")
m.also("Do cats on the couch give points?","won the sofa but my points stay the same","the couch gave me nothing")
m.also("Where is a cat that has run off?","they threw my cat out","my cat was chased away","my cat left the house")
m.write()
m=game('yugioh')
m.add('monsters',"Where did my monster go?","To the graveyard, when it was destroyed or given up. Or they took it: Brain Control and Enemy Controller for a turn, and Thousand-Eyes Restrict swallows it.",
 "they took my monster","my monster is on their side","they stole my monster","my monster disappeared","my monster is stuck to theirs")
m.add('answers',"Why has the match stopped?","They did something that you can answer. Play the card that is lit, or press the button and let it happen.",
 "game stopped and says let it happen","it is waiting for me","what does let it happen mean","what do i have to do now")
m.add('turn',"Should I summon first or attack first?","Summon first. After the first attack you can go on attacking, play Quick spells and traps, and guess. Anything else ends your attacks for this turn.",
 "attack first or summon first","what comes first","when do i summon")
m.write()
m=game('pokemon')
m.add('signs',"What are the round signs by my hand?","What you may do once a turn: give an Energy, play a Supporter, play a Stadium, retreat. A grey one is done, or cannot be done now.",
 "round buttons bottom right with a person","the flag and the arrows by my hand","the four little signs")
m.add('turn',"Why did all my cards change?","A card such as Iono was played: both sides put their hand under their deck and draw as many cards as they have Prize cards left.",
 "all my cards got swapped","i have different cards now","where did my hand go","they changed my hand")
m.add('retreating',"Why did my Pokémon come to the front?","They played a card such as Boss’s Orders: it brings one from your Bench to the front. In your turn you can switch it back for its Retreat Cost.",
 "they pulled my weak one to the front","who moved my pokemon","my bench pokemon is in front now")
m.write()
m=game('finance')
m.add('attack',"Why did I lose Capital?","What nobody blocked hits it. When you end your turn, the bill for your Debt comes off it. A Trader that dies in Debt costs it too, and so does drawing from an empty deck. The clock at the top of the table shows which.",
 "i lost points and nobody attacked me","my number went down","why is my flag lower now")
m.add('attack',"What do the two numbers on a Trader mean?","The black ball is its Attack, what it hits for. The white patch is its Health, how much it can take in one turn before it dies.",
 "black ball and white patch","numbers on the balloon animals","which number is which")
m.write()
hint('finance',"Should I block or take the damage?","Block when your Trader lives through it, or takes a better one with it. Let small hits through while you have Capital to spare. Do not block with one that has much Debt: if it dies, you pay for that too.",
 "should i block","block or let it through","when should i block")
m=game('clankers')
m.add('yard',"Why did my part come back to my hand?","Its robot gives back what comes off it: Carbon-Steel Drudge does that with each part. You can weld it on again.",
 "my gun broke off and is in my hand again","part back in my hand")
m.add('attack',"Why did the same robot attack twice?","A card made it ready again, and gave them another attack. Swarm Surge does that for all robots of a side, Reactor Shell for the one that wears it.",
 "they attacked me two times in one turn","how can they attack again","second attack in the same turn")
m.add('signs',"What is the sign on the chains?","It says what you are asked, or shows the card that is being played. When there is neither, it only has a face.",
 "the smiley in the middle","the face hanging from the ceiling","sign with two eyes","metal plate on two chains")
m.write()
hint('clankers',"How do I build one strong robot?","Take a chassis with many mounts, weld the guns on first and the armour last. A Lugnut Cradle brings more mounts. Keep a second robot at home, because one can stop only one.",
 "how to make a really strong robot","make my robot bigger","strongest robot")
