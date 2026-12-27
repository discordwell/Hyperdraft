"""fresh.py: twenty questions a game, written before anything was tuned for them (round 3)"""
import sys; from lib import *
Q={'scp':"""they opened my lie and only lost one card, why so little
can i heat a door
is it smart to put two cards behind each other
the guards never close their doors, are they broke
what should i do with 12 money
which card burns the most
why did my card vanish from the cell
how do the thieves get past a wall without breaking it
do i get points for monsters in my hand
how many monsters does it take to win
can i lay a monster and lock it up in the same turn
they always turn back, how do i make them open my lie
should i heat everything the same
does the office have heat
what is a trap for
my doors are all open is that normal
is it worth breaking a door that costs 4 money
can the thieves break in on the first turn
what if i have no monster in my hand
can i see how much money they have""",
'clankers':"""my gun robot always dies first what can i do
should i put all parts on one robot
is it better to block or to take the damage
their robot has 9 power and i have three small ones
why does the number on my robot change
what does the crane do
can i attack the drone
should i keep a cheap robot at home
when do i get 10 compute
what happens if i attack with a robot that has 0 power
my part went to the yard can i get it back this turn
why did they get my cannon
can i block a robot with a drone on it
how do i kill the thing that hits me every turn from the back
does armour help against programs
what do i do when i have no robots
can i win in one big attack
is it good to have many cards in hand
do mounts come back when a part falls off
which part should be on the outside""",
'minecraft':"""zombies are in my base help
should i spend my wood on a wall or a mob
why is my farm not giving me anything
how deep should i dig
can i put two torches in one lane
do i need iron in every deck
the enemy has 8 oil on me is that bad
can i attack the bed directly
what happens when i die
my villager died in the cave why
how much damage does the dragon do
can i move my guard to another lane and still be safe
which lane is the most important
is it worth building a chest early
how do i use diamonds
can they hit my buildings
do i lose if my bed breaks
why can he hit me when i am at home
can monsters go into the forest
how do i stop creepers""",
'finance':"""should i pay back debt now or attack
is it bad to have a lot of debt
what happens if i cant pay my bill
why did their trader get stronger when it attacked
how much can i borrow on one trader
who pays when my trader dies with debt
which trader should i borrow on
can i block with a trader that attacked last turn
is it ok to end the turn with 5 debt when the rate is 3
the rate is 0 today what does that mean
how do i protect my best trader
can i give my debt to them
why did my card do nothing
should i save cash for next turn
when do i play my big trader
they have a face down card should i attack
what is the ticker
how do i win against someone who never borrows
does gear stay when the trader goes back to my hand
can i sell a trader""",
'hearthstone':"""should i burn a cheap or an expensive card
what do i do with ten mana and no good cards
my hearth is full what now
can i burn a minion that is on the table
why is that card green
does a burned card come back by itself
how do i kill something with a shield
is it good to keep a trap for later
their hero has 12 armor how do i win
what happens when the hearth is empty
should i trade minions or go face
can i attack with my hero without a weapon
does the ember work when i take the card back
how do i stop them from healing
why did my minion go back to my hand
can i use my hero power twice
which cards should i never burn
does freeze work on heroes
what does glow mean
how do i protect my hero""",
'pokemon':"""my active has no energy what can i do
should i retreat or attack
how do i get my charizard out fast
which pokemon should get the energy
can i use two items in one turn
they knocked out my pokemon do i lose
how do i do more damage
why cant i evolve my pokemon
is it good to have five pokemon on the bench
what does ex mean
can i attack the pokemon on their bench
how do i get energy out of the discard pile
what do the tools do
when should i play iono
why did they shuffle my hand
do special conditions go away when i retreat
how many prizes do i need to win
my deck is almost empty what now
can i attack with a pokemon i just evolved
what is the ability button"""}
if __name__=='__main__':
    for g in sys.argv[1:]:
        qs=Q[g].split('\n'); e=wiki('now',g); s=said(e); print('==',g)
        for i,(q,f) in enumerate(zip(qs,search([(e,qs)])[0]),1):
            print(f"{i} {q}"); 
            for j,z in enumerate(f[:3]):
                a,b=s.get(z,(z,'')); print(f"   {j+1} {a} -- {b[:200 if j==0 else 0]}")
            if not f: print('   NOTHING')
