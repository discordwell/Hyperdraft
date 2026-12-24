# guests: notes (UTC)
13:34 started. Worktree ~/wt/guests at 3fb2b9cb6 (pelagic/screen f0f51798c is one ahead: merge first).
13:35 read: contract, rules, toy, engine (observe/join/play), client fight/play/board/stand/pins/water/scene. Facts: 7 guest cards (Tongue Louse, Pearlfish, Remora, Pilotfish, Angler's Mate, Fire Urchin, Cloak Anemone); none asks. Mantis Shrimp practised carries THREE. `aims.followers` may hold a guest's id (aimsOf mine() lists guests too). Boarding emits join with the guest's id and no ghost (board.ts "is not told here"). berth() already has room for riders.
Plan: (1) STEPS_IN commit alone. (2) play.ts: aboard drops, full host. (3) board.ts Fish.guests/aboard/boards; riders.ts+saddle.ts in board/, drawn right after host in stage; pins for pressing? (4) plate second line, tip per guest. (5) scene: comes aboard, leaves, sinks for host, hands over. (6) sting look. (7) tests + browser run.
14:07 riders are in: play.ts (drops, full), board.ts (Fish.riders, stings), board/saddle.ts (seat), scene.ts (Actor.on/hangs/grip/lift, mount, ride, freed), pins, pale.ts paintBoarding, water.tsx RiderAnchor, stand.ts (rises, ranks, table side), draw order by height. aim.test green (81). Looked at 3 sizes in ~/play/guests/real (look.ts + scenes.ts, server on 5324): rest, strike, guard, eat good. LEFT: card covers the pale rider while held; leave/sink motions looked at in film; Cloak Anemone practised (told sink, goes to hand) in beats; Sting on bodies; unit tests of guestGoes/seat/mount; guests.browser.ts; 3D look; land with step 4 off.
15:24 landed step 4 with the guests' screen on pelagic/screen 37399aff2. Left: look at 1024 Sting, a guest put on by drag landing film, finger on a phone, 3D look.

16:04 Closed. Phone: MATH in the run bar, berths higher, a tapped guest's face at the right, wide plates kept inside the water. Landed: pelagic/screen a4530e9e2 (step 5 of steps in it). guests.browser.ts: 56 plays and 0 faults each at 1728x934 (mouse), 1024x768 (mouse), 844x390 (finger). Rules tests on a4530e9e2: 1290 of 1290. Client: guests, fight, water, aim, hand, turn, look, frames, facts green on that merge. sweep-sample did not finish in 590 s on the full machine: result unknown (hand saw the same at 13:12). All hosts of step 5 looked at with one and two guests. Server on 5324 stopped.

# guests, second time: Manta and Says Who? (24 December, UTC)
10:43 started. Worktree ~/wt/guests on pelagic/guests, fast-forwarded to c827c5308b (pelagic/screen). Ports 5451 to 5453.
10:48 Manta: the rule (floor.ts shares/servedBy/lentTo, queue host, join wardOf, verb growhosts), 13 rows green; figure in skin/pool/fish.ts. Tools: ~/play/guests2 (up.sh d.sh load.sh mk.ts, page 5451, browser 5452), figure: bash /tmp/fig-guests2/go.sh <key>. Next: FollowerView.lent, Fish.lent, ring + sign on plates, scene picture, wiki, questions, play.
11:10 Manta on the page: Fish.lent (board.ts), board/lent.tsx (row under the numbers, ring), said.ts tip. Looked at in both sizes (m1 save, boss-2). Next: picture in skin/shots, wiki line + proof, questions, rules.md, play against boss-2, bots, land.
11:20 Manta played by hand (engine, real mana, ~/play/guests2/glim/play.ts) against the Flasher (boss-2c, 85 health) and Auntie Glim. Small gang (2/5, 3/3, 1/1, 3/2, 1/2): Strike and Guard for all took 15 a turn off the Flasher, and each guard still sank under 8 to 15; the Manta sank on the second turn. Grown gang: 29 damage in the turn against 17 with Pilotfish on the best single follower, 8 health lost against 2. Auntie Glim keeps every striker in her mouth, so there it is a trap. Not easy: the cost stays 4.
11:25 Manta landed. Says Who? begun: own.ts (hushed entries of each word, ownWritten, hushes, ownStops), verb hush, card row says-who. Next: tests per word, table, sign, ring, picture, wiki, value.ts.

## Says Who?: every hunter's own rule, what a hushed round does, and the row of test/hush.test.ts that plays it (by the word)
word | hunter | hushed for the round | with the rule -> hushed in the row
fewer | Barracudinas | as many strikes as they show | 5 -> 6 strikes after a Nip
leaves | Tiger Shark | what it eats is not counted | 4 -> 2 of 9
ring | Humpback | all six places; as the ring comes back it closes on as many as stand there | 3 -> 6 places, then 6 followers -> 3
told | Gannets, Snake Mackerel, Blue Shark, Thresher | nothing to cross out | own test
tires | Blackfish | nothing to cross out (my addition: its sentence tells its turns too) | own test
smells | Rattails | no strength for food | 12,10 -> 7,5
crowds | Fangtooth | no strength for followers | 8,7 -> 5,4
arms | Brisinga | its turn as written | 4 -> 2 strikes
buried | Lizardfish | strikers find it, guards do not hit it back | 0 -> 3 damage
ribbons | Phantom Jelly | those that are down, no new one | 4 -> 3 arms
breath | Goosebeak | turn as written, no breath spent | 5 -> 6 left
feeds | The One That Hasn't Eaten | no health for one it sinks | 208 -> 200
wards | Hairy Crab | hits are whole | Nip 0 -> 2
curls | Giant Isopod | curled it can be hurt, and hurt it does not curl | 0 -> 6
carries | Carrier Crab | the Sponge stays at its side and steps before nobody | 0 -> 3
tall | Long Legs | every strike reaches | 0 -> 3
hooks | Frozen Squid | a guard is not tired | tired -> not
slimes | Hagfish Knot | nobody slimed | slimed -> not
keeps | Lancetfish | what it sinks sinks; who is inside stays | 1 -> 0 inside
sleeps | Hooded Seal | asleep: sleeps on, not woken, gains nothing; awake: nothing to cross out | woken -> asleep
cap | Oarfish | whole hits | 4 -> 8
cuts | Daggertooth | no cuts | krill sinks -> stands
jets | Long Arms | no limit, and back in reach if it had gone | 20 -> 28
lights | Stoplight Loosejaw | found | Nip 0 -> 2
lamps | Dragonfish | clouds light nothing, lit lamps do not strike | 3 -> 2 strikes
holds | Swallower | swallows nobody (a turn without the swallow is new in content/foes.ts, "still") | moray gone -> stands
barrels | Pram Bug | takes nobody | gone -> stands
cannibal | Cold Squid | eats none of its dead, turn as written | 3 -> 2 strikes
bites | Cookiecutters | the small ones strike Maren as other kin do | 6/5 -> 12/11
sword | Broadbill | his sword stays his; broken: nothing to cross out | taken -> not
mouth | Auntie Glim | strikers come home, those inside stay; the dark turn as written; her light out: nothing | in her mouth -> home
blood | Gloves | his pack bites nobody; those his blood called still come | 13 -> 11 lost
clasp | Mother Holdfast | no new arm; those that hold stay | 2 -> 0
smallest | Carmine | eats nobody; 45 a turn and the turn he rises in stay | krill eaten -> stands
whale | Carmine | eats nothing of the whale | 4 -> 12 food left
inks | Carmine | covers nothing | 4 -> 2 cards gone
steals | Sea Lion | takes nothing; what he dropped comes back | 1 -> 0
parts | Man o' War | no strike harder for the fallen; a fallen body stays down; the brood goes on by itself, and no more for the fallen | 9,7 -> 7,5
blinds | The Flasher | blinds to nothing next turn; this turn's stays | blind -> not
splits | The Fire Body | does not break this round; broken: nothing to cross out, a fallen half stays down | breaks -> does not
A mark on health passed in a hushed round is passed as the next round without a hush starts (own test).

12:10 Says Who? LANDED on pelagic/screen a5193a4985 (read back). Page: client/board/crossed.tsx (ring, bar, struck words, comes back), sign.tsx, OwnRule in water.tsx; HandView.hushes, OwnView.hushed = rounds left. Played: Humpback at three places (mouse, finger), Man o' War (finger, with a fall), Fire Body under half (28 + 28 a turn later in place of 44 + 44), Hooded Seal asleep and awake, Oarfish with a thrown Moray (23 in place of 4). Tests: 14 game files 1506 passed; 26 client files 525 passed, 1 red that was red before (facts: fight-rise). Browser and server closed.
Not done: the bots' look ahead does not know that a practised one still holds next turn (value.ts), so they rate it a little low.
