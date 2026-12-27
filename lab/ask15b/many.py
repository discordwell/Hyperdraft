"""many.py [games] [--write]: the plain questions of `same.py`, each in many more words, put behind the row that answers it in each game"""
import sys,subprocess; from lib import *; import same
M="""who goes first | who starts | who begins | who has the first turn | do i start or do they | why did they start | who plays first | is it random who starts | did the computer start | can i choose to go first
is it better to go first or second | is it bad to go second | do i want to start | advantage of going first | does the second player get something extra | is starting good | should i go first or second
how many cards do i draw | how many cards per turn | when do i draw | do i draw every turn | cards each turn | do i get a new card every turn | how often do i draw
how many cards can i hold | hand size | maximum hand size | hand limit | too many cards in my hand | my hand is full | what if my hand is full | do i have to throw cards away at the end of the turn | is there a maximum number of cards in hand
what happens when my deck is empty | i have no more cards to draw | deck ran out | no cards left to draw do i lose | my deck is empty | what if i run out of cards to draw | do i lose if my library is empty | deck is at 0
how do i get more {money} | not enough {money} | i never have enough {money} | need more {money} | where does {money} come from | why do i have so little {money} | out of {money} | how to get {money} faster | too little {money}
does {money} carry over to the next turn | can i save {money} | do i lose {money} i dont use | is unused {money} lost | keep {money} for later | leftover {money} | what happens to {money} i dont spend | save up {money} for a big turn
can i play something in their turn | can i react to what they do | can i do anything while they play | respond to their card | can i interrupt them | what can i do when its not my turn | do i just watch during their turn | is there anything to do on the opponents turn
can i undo a move | undo | i misclicked | i clicked the wrong card | take that back | go back one step | oops wrong card | can i cancel what i just did | i made a mistake can i go back | undo button
how long does a match take | how many turns does a match last | how long is a game | is it a long game | when is the game usually over | how many minutes is a match | how many rounds until somebody wins
how much {life} do i have | where do i see my {life} | where is my {life} | how much {life} do i start with | what is my {life} total | how much {life} do they have
can i get {life} back | how do i heal | can i heal | i am low on {life} what can i do | restore {life} | get my {life} up again | is there any healing | how to recover {life}
can it be a draw | what if we both lose at the same time | can we tie | is there a tie | what if both of us are at zero | both dead at the same time who wins | nobody won what happened
can they see my cards | does the opponent know my hand | is my hand hidden | can the enemy look at my hand | does the ai know what i have | are my cards secret | does the computer see what i draw | is the computer cheating
how many cards are left in my deck | how big is my deck still | where do i see how many cards i have left | count cards in deck | how many cards remain | what is still in my deck | which cards are left in my deck
where do used cards go | where did my card go after i played it | what happens to a card i played | where are my dead {unit}s | card went away after i used it | what is in the graveyard | can i see which cards were played | where is the discard pile
can i look at the discard pile | show me the graveyard | see what was played already | look at used cards | what cards did they use | can i see their graveyard | open the discard pile
how many {unit}s can i have | is there a limit of {unit}s | my side is full | no more room on my side | maximum {unit}s on the table | no space for another {unit} | how many {unit}s fit on the board | why cant i put down another {unit}
can a new {unit} {hit} at once | can i {hit} with it right away | i just played it can it {hit} | why cant my new {unit} {hit} | does a fresh {unit} have to wait | when can my new {unit} {hit} | can it {hit} the turn i play it | {unit} played this turn cannot {hit}
do i have to {hit} | must i {hit} | can i skip attacking | is it ok not to {hit} | can i just stay back and not {hit} | what if i dont {hit} | forced to {hit}
can i {hit} more than once a turn | can i {hit} twice | how often can i {hit} | why only one {hit} per turn | can the same {unit} {hit} again | how many attacks do i have | one attack per turn
where does the damage go if nobody blocks | what if they dont block | unblocked attack | nobody is in the way who gets hit | what happens when i attack and they have nothing | empty board and i attack
does the defender hit back | does it hurt me when i attack | do i take damage when i attack a {unit} | does the one i attack fight back | why did my {unit} get hurt when it attacked | do both {unit}s take damage | who takes damage in a fight
does damage heal by itself | does damage stay | do {unit}s heal at the end of the turn | is damage permanent | does a hurt {unit} get better | why is my {unit} still damaged | does a wounded {unit} stay wounded | do they recover next turn
what if both die | can two {unit}s kill each other | both {unit}s died | do they both die | is it a trade when both die | they killed each other
why cant i play this card | card is grey | it wont let me play this | my card is not lit up | nothing happens when i click the card | cant use this card | the card is dark | clicking the card does nothing | why is my card greyed out | card cannot be played
why cant i {hit} | it wont let me {hit} | my {unit} wont {hit} | the {unit} is grey | attack button does nothing | nobody of mine can {hit} | my {unit} just stands there | {unit} cannot {hit} this turn
why is the number red | red number | what does the red number mean | number turned red | why is the cost red | the number on the card is red
can i take a card back into my hand | get a card back to my hand | return a card to hand | put my {unit} back in my hand | pick my card up again
can i swap cards at the start | mulligan | can i change my first hand | my first hand is bad | redraw at the start | throw back cards at the beginning | get new cards at the start | trade in my opening hand
which cards should i keep at the start | good starting hand | what to keep in the opening hand | what do i mulligan | which cards do i want first | what is a good first hand | which cards to throw back
which deck is best for a beginner | easiest deck | which deck should i start with | good deck for new players | i am new which deck | simple deck to learn | which deck do i take first | recommended deck for first time
can i make the computer easier | too hard | the computer always wins | change difficulty | difficulty | easy mode | make it harder | hard mode | the ai is too strong | i keep losing against the computer
how do i know what they will do next | can i see what the opponent plans | what is the enemy going to do | predict their next move | what will the computer do | are they going to {hit} me
what should i do first in my turn | order of things in a turn | what do i do now | whats the best order | play first or {hit} first | should i {hit} before i play cards | what comes first in my turn
what do i do when i am behind | i am losing | they have much more than me | how do i turn this around | is it lost already | help i am losing | they are winning what can i do | how to survive | can i still win this
how do i finish when i am ahead | i am winning how do i close it out | how do i end the game | finish them off | they are almost dead | how to win from here | i have more than them what now
can i give up | surrender | concede | how do i quit | i want to stop playing | leave the match | exit the game | end the match early | can i pause | save and come back later
can i build my own deck | make my own deck | change my deck | deck builder | can i put other cards in my deck | swap a card in my deck | choose another deck | how do i change decks
does the computer cheat | is the ai fair | the computer always has the right card | does the computer see the deck | why does it always have an answer | does the ai get extra cards | is this rigged
can i choose the target | who gets hit by it | can i pick who it hits | how do i aim | how do i choose who to hit | wrong target | it hit the wrong one | how do i select a target
what if there is no target | nothing to aim at | can i play it without a target | card needs a target | no valid target | can i waste a card without a target
can i end my turn without doing anything | can i pass | skip my turn | can i do nothing | end turn early | nothing to do this turn | pass the turn
do i have to play all my cards | can i keep cards for later | should i empty my hand | must i play everything | is it ok to hold cards back | do unplayed cards go away
can i play cards after i {hit} | play more cards after the attack | can i still do something after attacking | after the {hit} can i go on | does attacking end my turn | is my turn over when i {hit}
what is the strongest card | best card | best card in the game | most powerful card | which card is op | which card wins games | what card should i look for | top cards
how many copies of a card are in a deck | how many of the same card | is there a second one of this card in my deck | do i have another one of these | duplicates in the deck | how often is a card in the deck
what do the colors mean | what does the color of the card mean | why are cards different colors | why is this card blue | color of the frame | what do the different borders mean
why did my {unit} die | where did my {unit} go | my {unit} is gone | what killed my {unit} | my {unit} disappeared | why was my {unit} destroyed | what happened to my {unit}
how do i stop a big {unit} | they have a huge {unit} | how do i kill something that big | their {unit} is too strong | i cant get rid of their big {unit} | what to do against a giant {unit} | one big {unit} is killing me
how do i deal with many small ones | they have so many {unit}s | swarmed | too many small {unit}s | their board is full of little guys | how to clear the board | kill all their {unit}s at once
when is the right time to {hit} | should i {hit} now | {hit} now or wait | should i wait with the {hit} | is it a good time to {hit} | how do i know if i should {hit} | when is it safe to {hit}
what is the difference between the decks | what do the decks do | how do the decks play | which deck does what | how are the decks different | what kind of deck is this | what is my deck good at
can i lose on my own turn | can i kill myself | did i just kill myself | i lost in my own turn | do my own cards hurt me
what do i do with too many cards | my hand is full of cards i cant use | i have lots of cards but cant play them | too many cards not enough turns
is there a time limit | how much time do i have for a turn | is there a clock | can i take as long as i want | does my turn run out | do i have to hurry
why did they get two turns | they played twice | why is it their turn again | did i miss my turn | they went two times in a row | skipped my turn
how does the computer decide | how does the ai think | is the computer random | how smart is the computer | what does the ai look at | how good is the computer | why did the computer do that"""
PUT={'scp':{'why cant i {hit}':"Why can't I break into this cell?",'is there a time limit':'Is there a time limit?','how do i deal':0,'when is':'When should I break in?'},
'minecraft':{'how do i get more':'Where do I get wood?'},'clankers':{'what if both die':'Do both hit at once?'},
'finance':{'which cards should i keep':'Which cards should I swap before the first turn?','how do i get more':'How do I get more Cash?','why is the number red':0},
'hearthstone':{'when is':0,'how do i deal':'How do I beat many little Retainers?'},
'pokemon':{'can a new':'Can a Pokémon attack in the turn I put it down?','how do i deal':0,'how much {life}':0,'do i have to play all':0,'how do i get more':'Why can’t I give a second Energy card?'}}
rows=[[x.strip() for x in l.split(' | ')] for l in M.split('\n')]
if __name__=='__main__':
    write='--write' in sys.argv
    shared=json.loads((W/'src/wiki/questions.json').read_text())
    for g in [x for x in sys.argv[1:] if x[0]!='-'] or G:
        asked=json.loads((W/f'tests/wiki/asked/{g}.json').read_text()); V=same.V[g]; lines=[]; none=[]
        for base,*ways in rows:
            q=base.format(**V); t=[a for a,v in asked.items() if q in v]
            to=[v for k,v in PUT[g].items() if base.startswith(k)]
            if to: t=[to[0]] if to[0] else []
            if not t: none.append(q); continue
            lines.append((t[0],[w.format(**V) for w in ways]))
        print('==',g,len(lines),'without a row:',none)
        if '--titles' in sys.argv:
            for t,w in lines: print('  ',t,'<=',w[0])
        if write:
            r=subprocess.run([sys.executable,str(L/'way.py'),g],input='\n'.join(' | '.join([t,*w]) for t,w in lines),capture_output=True,text=True)
            print('\n'.join(x for x in r.stdout.splitlines() if x.startswith('NOT')),r.stderr[-800:])
