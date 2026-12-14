# Only Skating: story draft 4

Story, cast and world for the sixth YARD game (id `only-skating`). Stage T2, round 1, draft-4, written blind on
2026-12-13 from the owner's theme (`run.json`) and his rows (late notes LN257 to LN274), the research
(`docs/yard/only-skating/research/`, chiefly research.md sections 1, 3, 4, 6 and 7, `what-binds.md`, `grimdark.md`,
`xenos.md`, `chaos.md`, `skate.md` and the founder's `parity.json`), the reference's screen table
(`yard/harness/reference/parity.json`), the story types (`yard/packages/lint/src/story/types.ts`), DESIGN 6.2 and
`docs/yard/harness/WORDS.md`, which every line a player reads here is held to.

**The frame.** No late note or research line names a frame for a seat. Research.md 4.1 offers four, numbered, so this
fourth seat takes Frame 4 (F-grimdark-2): the story seen from the empire's side. A sergeant has an order for the
skater's loot and no way to catch anything that fast. The conscripts never joke; the comedy is their orders and
paperwork taken at their word. Played straight, the frame does not turn the stakes into a joke: the order is the whole
weight of a state at war put on one kid's board, and every boss is that weight in another shape. I took it whole and
built one thing on it that the frame left open: who signed the order, and why he cannot let it go.

Lines the owner worded are his and are kept as he wrote them (WORDS rule 10), each marked where it stands with a dated
comment naming its row.

## On one page

- **The hook.** The army has signed an order for your booty, board and all, and the only man who can cancel it is the
  Quartermaster at the top of the city, so you skate there.
- **As a player would say it.** "You're a skater in this grim dark far future city at war, and the army has put in an
  order for your booty. Not that booty, your stuff: your board, your wheels, your bag. There's this sergeant who has
  to collect it and he can never catch you. Only the Quartermaster who signed it can cancel it, so you skate all the
  way to the top of the city to make him. On the way the brutes want to eat you, a thing older than the city wants you
  off his floors, and the dark gods in the drains keep offering you power you pay for later. Unless you land a 720."
- **The title.** *Only Skating*, the owner's own two words, kept.
- **The villain.** Quartermaster Ormerod, who keeps the count of everything the city owns. Every wheel in the city is
  in his ledger except the four under the skater's board. He is seen in the intro's first picture and comes down to
  the front in person halfway through Act 1.
- **The premise in three sentences (L14).** In the city of Obedience everything belongs to the war, and the
  Quartermaster has counted all of it except one skater's board. He signs an order for her booty, board, wheels, bag
  and all, and gives it to Sergeant Tolley, a conscript who has never failed an order and has never caught anything
  on wheels. Only the hand that signed an order can cancel it, so Bex skates across the front, under the city and up
  into the high city to make the Quartermaster cancel it, with Tolley one step behind her the whole way.
- **The run, act by act.**
  - Act 1, *The Wire*. The outer wards at the front, trenches cut through the boulevards, under flares at night. The
    brutes have broken the wall. The Quartermaster gives their chief, the Carver, a licence to eat her.
  - Act 2, *The Galleries*. The halls under the city, kept polished for ages by Lord Aumbry, who wants every wheel off
    his floors. They are the best skating in the world, and he would sooner bury them than see them worn.
  - Act 3, *The High City*. White towers and gilt bridges above the smog, and the Counting House under its dome. Tolley
    has been arrested for failing the order, and the Quartermaster means to make an example of him.
- **What it costs.** The army takes coins out of her bag in every fight it wins a hand in, and Tolley writes each one
  down against the order. The dark gods' power is always paid for at a later fight, unless she lands a 720 first. The
  map shows every stop ahead, so every route is a plan, and every plan leaves some spot unridden. The turn: the
  Quartermaster bought his perfect count from the dark gods long ago, and their price is the day his count is wrong.
  The whole army has been chasing four wheels to pay one man's debt.

## 1. The hook

**One sentence.** The army has signed an order for your booty, board and all, and the only man who can cancel it is
the Quartermaster at the top of the city, so you skate there.

"Booty" is the owner's (LN259: "The Imperial Guard wants your booty"), in its first sense, an army's plunder
(research.md 3.3). The sentence goes in `game.json` as `hook` beside `title`. No identifier carries it: keys name roles
(`player`, `villain`, `pursuer`, `trader`, `boss-1` to `boss-3`) and facts (`hook.order`, `villain.count`).

**As a player would say it.** See the page above. The player's "not that booty" is the player's own joke; the game
never makes it.

**Its stakes fit the tone (B5.14-hook).** The theme is comic and the owner made it so. The stake under the comedy is
played straight: if the order is filled, she loses her board, and with it the one thing in the city nobody ordered.
The joke sits with the empire's voice, taken at its word: a sergeant who reads "booty" off a form without a flicker, a
Quartermaster who licenses the enemy to eat a child so his ledger will close, a clerk at the last door asking whether
she has an appointment. The war, the hunger, the falls and the price are never joked about.

**It carries the whole run.** The intro's first picture is the ledger with four wheels unticked. Act 1 opens on the
order read to her face. Every act closes on Tolley's report against the order. Every boss is the order in another
shape: a licence, a bribe, the man himself. The ending is the order closed in Tolley's hand. The loss is the board on a
shelf in the Quartermaster's stores, tagged as counted.

**The owner's words, and where each is.**

| The owner said | In the story | On the screen |
|---|---|---|
| "in the grim darkness of the far future there is only Skating" (LN258) | A city at war where everything belongs to the war, and one kid skates through all of it. The line itself does not appear: its sentence is Warhammer 40,000's tagline (LN274, grimdark-3) | The title, *Only Skating*, his two words |
| "The Imperial Guard wants your booty." (LN259) | The Levy, the city's conscripts, carry an order for her booty; Tolley reads it to her face | Act 1's call: "I have an order for your booty." |
| "The Orks want to eat you." (LN260) | The Grubbers, green tusked brutes in butchers' aprons, talk about her the way cooks talk about a joint | Every Grubber's line; the Carver, Act 1's boss |
| "Trazyn wants you off his lawn, metaphorically speaking." (LN261) | Lord Aumbry, the Proprietor, wants every wheel off his polished floors | Act 2's call: "Get off my floors." |
| "You can absolutely choose the power of chaos, which will of course never end well" (LN262) | The voices in the drains offer power at every drained pool; it is always paid for at a later fight; the Quartermaster is what it looks like when it ends | The drained-pool stops; the slip in her bag; Act 3's boss |
| "if you can do a 720 even the dark gods will be like 'yeah, consequences are for other people.'" (LN263, LN264) | A 720 landed while she owes the drains tears up the slip, and the voices say his line | After any such 720, and as the game's last line |
| "You can make it very obviously a fucking Space Marine and very obviously Warhammer art." (LN266) | Declined by the session (BRIEF 5.39): every party is a trope a player knows at a glance, named and drawn the game's own way | Section 5.4 |
| "You should include as many of the factions as possible as well." (LN273) | Twenty-five parties over three acts, each with a want of its own | Section 5.4 |

## 2. The title

Each title was searched on the web on 2026-12-13 for a game, film or book of that exact name, and run through the
research's names check (`belongs.py check`, section 10).

| Title | Checked | Verdict |
|---|---|---|
| ***Only Skating*** | No game, film or book of the name found; the nearest are skating games under other names (SKATR, Faily Skater, Game of SKATE!). `belongs/own.txt` lists "only skating" as the owner's own words and the run's working title, so no match string catches it | **The pick.** It is the owner's, the manifest's title already, and the story makes it plain: in a city where everything is ordered, she is the only one skating. His full opening line never appears, since its sentence is the tagline LN274 places with Warhammer 40,000 |
| *Nobody Ordered This* | No work of the exact name found; the nearest is *Nobody Ordered Wolves*, a 1939 comic novel by Jeffrey Dell | Second. It is this frame's own title: the empire orders everything, and the one thing nobody ordered is a kid on a board. Taken if the owner wants the title to carry the story rather than his joke |
| *Grind Dark* | No work of the exact name found; the nearest are *Grind* (a 2003 skating film and a 2021 skating game) | Third. It says skating and grim dark at once, but it is a pun, and a pun as the joke is the Last Train's spent frame |

No identifier will carry the title or the hook.

## 3. The villain, and why each boss must fall

### 3.1 Quartermaster Ormerod

**Who he is.** The Quartermaster keeps the city of Obedience's stores: every rifle, every boot, every ration tin and
every wheel. He has never lost count of anything. He is tall and stooped in a long black coat with ink to the
wrists, and he is carried about in a closed chair by his clerks, because he does not like to walk where things are
not counted. He is never cruel for pleasure. He is exact, and he would see a district burn before he let a line in
his ledger stay open.

**What he wants.** His count closed. Every wheel in the city belongs to the war, and every one is in his ledger but
four. **What he fears.** A wrong count. **His line.** "Every wheel in this city has been counted, except four."

**Where he is met.** He speaks the game's first line, in the intro's first picture, at his desk in the Counting House.
He comes down to the front himself at Act 1's midpoint, in his chair, to see why the order is not filled, and speaks
to Bex face to face. Every act after that carries something he signed or paid for.

**The turn (default 2).** Long ago the Quartermaster went to the drains and bought a perfect count from the voices that
live in them: he knows what is in every store, every pocket and every bag in the city. Their price, on their own
terms, is the day his count is wrong. A board that never stops moving is the one thing his gift cannot count. So the
order is not the war's. The whole army has been chasing four wheels so that one man does not have to pay what he owes.
The player learns it at the top of the Counting House, when he lifts the lead off the drain under his desk to ask the
voices for help (section 7.4).

**How he differs from the yard's villains.** He owns no ground and wants nobody off it (the King Below's King); he was
robbed of nothing and rides after no one (the Last Train's Devil); he is no alderman behind a paper trail (Her Mark):
the paper he signed is the pursuit, not the clue. He is the state's own clerk, and the dark gods' debtor.

### 3.2 The chain from each boss to him (default 4)

| Boss | Act | Tie | What the player sees |
|---|---|---|---|
| The Carver, chief of the Grubbers | 1 | paid by the Quartermaster: a licence to eat her, on condition the board and bag come back | The Quartermaster hands a clerk a folded paper at the end of his visit; Tolley takes the licence off a Grubber's belt and reads the name on it; the licence is pinned to the Carver's apron |
| Lord Aumbry, the Proprietor | 2 | paid by the Quartermaster: a very fine clock from the city's stores, to put her out at the east door where the Quartermaster's men wait | Aumbry says so in the late scene; the clock stands on a plinth in the Whale Hall with a Counting House tag on it |
| Quartermaster Ormerod | 3 | the villain | His own roof |

Others who answer to him: Sergeant Tolley and the Levy, Minder Grieve and the Minders, the Clerks, the Goldcoats, and
the Quiet, whose contract carries his name.

### 3.3 Why each boss must fall, in the words read before the fight (default 3)

- **The Carver.** In Act 1's late scene, in a crater by the broken wall, Tolley reads the paper he took off a Grubber:
  "This is a licence to eat you. The Quartermaster signed it." At the scene's close he looks through the breach and
  sees his section tied up by the Carver's fire: "He's got my section by his fire. And he's got a licence for you."
  The player has outskated that section all act. Now they are going in the pot.
- **Lord Aumbry.** In Act 2's late scene, while the shutters come down: "Your Quartermaster has sent me a very fine
  clock for you. I'm to put you out at the east door, where his men are waiting." Then he means to close the galleries
  for good, so nothing in them is ever worn again. Bex: "There are soldiers down here. They followed me." Aumbry: "They
  should have stayed up there." He is burying the best floors in the world, with Tolley's section inside, and he has
  sold her for a clock.
- **Quartermaster Ormerod.** In Act 3's call, Minder Grieve marches Tolley across a gilt bridge in irons. Tolley:
  "Failing to fill an order. They're going to make an example of me at the Counting House." At the Counting House door
  a clerk says: "The Quartermaster is making an example of a sergeant upstairs. You'll have to wait."

## 4. The cast

Recurring people, each with a want, a fear and a line, and who brings each one on. A refrain is kept to one a speaker
(default 12).

| Person | Role | Want | Fear | Line | Introduced by |
|---|---|---|---|---|---|
| **Bex**, the skater (the player) | hero | To ride wherever she likes with nobody's name on her board | Standing still | "Then I'll go up and ask him to." | The intro's pictures; her name is said once, by herself, at the end |
| **Sergeant Tolley** | recurring, the pursuer | To fill the order and take his section home | Being made an example of, and losing a lad to it first | "I have an order for your booty." Refrain, in every report: "The order stands." | Himself, in Act 1's call |
| **Quartermaster Ormerod** | villain, boss 3 | His count closed | A wrong count | "Every wheel in this city has been counted, except four." | Himself, in the intro; Tolley names him in the call |
| **The voices in the drains** (the dark gods) | recurring | To sell power, and be paid later | Nothing; they are bored | "You'd pay for it later, of course. Everybody pays later." Refrain: "Everybody pays later." | Themselves, at Act 1's drained pool |
| **Captain Fairweather**, licensed trader | recurring, the shop | A fair price for everything, from anyone | A city with nothing left to sell | "I've a licence for that." (her refrain) | Herself, at her first stall; she mentions "the old gentleman under the city" before anyone meets him |
| **Minder Grieve** | recurring, minor | The Quartermaster's orders kept to the letter, and an example made | Being seen to go soft | "Rifles up, and nobody steps back." | The Quartermaster's visit in Act 1, standing at his chair |
| **The Carver** | boss 1 | To eat her, licence and all | Going hungry | "She'll need a long, slow braise." | Tolley, reading the licence |
| **Lord Aumbry**, the Proprietor | boss 2 | Every wheel off his floors | Wear: anything worn away that cannot come back | "Get off my floors." | Himself, in Act 2's call |
| **Private Nye** | minor, pool | To see one trick before the war gets him | The sergeant finding out he watched | "Is it hard? The spinning?" | Himself, on sentry, in an Act 1 pool piece |

**Bex.** A teenager with a scuffed skateboard, a canvas bag and a coat too big for her, the only bright colour in a
grey city. She grew up in the outer wards and has skated them since before the war reached them. She talks little and
plainly, and is never cruel to the people chasing her, because they are kids too. She does not hate the army. She just
will not hand it her board.

**Sergeant Tolley.** A conscript sergeant of thirty with a lined face, a long greatcoat, a gas mask on his chest and a
clipboard he never lets go of. He has never failed an order. He reads every word on a form as written and never makes
a joke, though the player will laugh at most of what he says. He follows her through the whole run, always a step
behind, and closes every act with a report. He is the frame: the story told from the empire's side. His turn is the
last scene: the first order he ever closes his own way, in words that are still true.

**The voices.** Several dark gods speak as one from the drain at the bottom of every drained pool, never seen: one voice
over another, polite and bored, like lenders who have seen every kind of borrower. They do not hunt. They wait in the
drains and offer, and when a bill comes due they send the Bailiffs. They are never four, never numbered, never given a
colour, a mark or a name (chaos-44).

**Captain Fairweather.** A big woman in an old naval coat covered in licences, permits and stamps. She holds a licence
to trade with anyone, and she does: the army, the brutes, the thing under the city. She buys the bag's finds and sells
tricks. She appears in every act: an armoured lorry in Act 1, a canal barge in Act 2, a stall in the high market in
Act 3.

**Lord Aumbry.** A tall figure of dark old metal in a stiff, high-collared robe of no age the city knows, with a face
like a polished mask and long careful fingers. He has kept his galleries under the city since before the city was built
on top of them: everything every age lost, polished and in its place. He does not want to keep the skater. He wants
her gone, because every grind takes a little of his rails away (section 5.3).

## 5. The world

### 5.1 How it works

Obedience is one city at war, built in tiers: the outer wards at the bottom, where the fighting is; the old halls under
it, which were there first; and the high city above the smog, where orders come from. The army is the Levy, endless
conscripts in steel helmets and greatcoats, driven by Minders who walk behind the line. Everything belongs to the war,
and the Quartermaster keeps the count of it. Under every drained pool and every dry fountain, the voices wait in the
drain. Skating is not a crime here. It is simply not on any list, which is worse.

The world is the grim dark far future as a kind (LN258), drawn from its older roots: the trenches of 1914 to 1918, the
Gothic church, the clerk's ledger, folk bargains, the orc of fantasy and the mummy's tomb. None of it is Warhammer
40,000's (section 5.5).

### 5.2 Three acts, three depths

| Act | Place | Ground colour | Light | What lives there | Why it fights |
|---|---|---|---|---|---|
| 1, *The Wire* | The outer wards at the front: trenches cut through boulevards, sandbagged tram lines, shell craters in the plazas, a bombed villa with its pool drained, and the outer wall with a breach in it | Grey concrete, black mud, sand-coloured sacking | Night under drifting white flares in a cold blue haze; searchlights; the high city a row of lit towers far above the smog | The Levy, the Minders, the Beadles, the Grubbers through the breach, the Changed in the craters, the Low Choir in the sewers | The Grubbers broke the wall, the city throws its Levy at the breach, the Beadles fine anyone off the line, and the Minders stop anyone walking backwards |
| 2, *The Galleries* | The halls under the city: long galleries of polished stone, marble ramps and stairs, bronze rails, dry fountains, a whale's skeleton hung from a vault, and on plinths everything every age lost: a tram, a throne, a bell, a hundred clocks | Pale cream stone, veined, polished to a mirror | The cold, steady light of lamps that have never gone out; violet shadow in the vaults | The Attendants, the Grubbers tunnelling after her, the Fair Folk passing through, the Mummers, the Assayers, the Teeming in the lowest galleries, the Hunter | Aumbry keeps his halls clear; everyone else came down for what is on the plinths, or for her |
| 3, *The High City* | The top of Obedience above the smog: white stone towers, gilt bridges, the cathedral, the high market, and the Counting House under its great dome | White stone, gilt, black iron | Hard noon sun in a clear sky; short sharp shadows; the smog a floor of grey far below | The Vowed, the Goldcoats, the Lamp, the Wrights, the Examiners, the Clerks, the Quiet, a Strider, the Broken Vow | The high city keeps everyone from below below, and the Quartermaster's whole office has turned out for four wheels |

The ground is skating's own concrete and stone (Q-skate-12), made out of the war and the ages: a trench is a
half-pipe, a crater is a bowl, a tram wire is a rail, a gun stair is a set of stairs, a gallery is a mile of
polished flat, a dome is a wall to ride.

### 5.3 Lord Aumbry, and how he differs from the King Below's King (Q-house-9, Q-xenos-3)

- **Who he is.** An ancient collector of everything lost, not a king, and the city was built on top of him without
  asking. He owns no sky and wants nothing taken down.
- **What his ground is.** A museum: miles of polished galleries and plinths. It is the best skating in the world.
- **Why he pushes rather than keeps.** Every collector the research read keeps what he takes (xenos 3.3). Aumbry
  keeps things, and that is exactly why he wants her gone: wheels wear. Grinding strips paint and wears concrete, and
  owners have always fitted devices against it (skate 5.1). Every rail she grinds loses a little of itself, and he has
  kept those rails perfect for ages.
- **What he does about it.** He changes the ground, as skating's real owners did (xenos 3.2, the two "change the
  ground" rows): his Attendants pour sand in the bowls, bolt spikes along the rails and drop stone shutters across the
  galleries. At the last he would sooner bury the galleries than have them ridden: LOVE Park rebuilt "to
  intentionally destroy the skateable elements", told as a thing older than the city.
- **What he never is.** He keeps nothing as hard light, wears no Egyptian sign, sleeps in no pyramid, and is never
  called the Collector or by any of Trazyn's names or titles (xenos-15 to xenos-22, xenos-73; LN270).

### 5.4 The parties (LN269, LN273)

Twenty-five parties, each a trope a player knows at a glance, each with a want of its own and its own way of coming at
her (xenos finding 7: Pac-Man's ghosts each chase their own way). Bold names are the game's; the trope in plain words
is research.md 3.2's. "Core" marks the parties I would paint first if the art cannot carry all of them (A3 and T6
decide).

| Party | Trope | Act | Want of the skater | Known at a glance by | How it comes at her |
|---|---|---|---|---|---|
| **The Levy** (core) | the conscripts | 1, 2, 3 | Her booty: the board, the wheels, the bag (LN259) | Steel helmets, greatcoats, gas masks, rifles, always more of them | Many weak bodies, one arriving at a time; their hits take coins from the bag, which Tolley writes down against the order |
| **The Minders** (core) | the political officers | 1, 3 | Her made an example of, so the Levy stops watching her and starts chasing | Long black coats and peaked caps, a pistol, standing behind the line | Make the Levy beside them hit harder |
| **The Beadles** | the police who sentence on the spot | 1 | Her off the public way, where skating is an offence | Tall hats, short capes, a book of fines, a truncheon | Fine her: pay in coins or fight |
| **The Clerks** | the clerks who run the empire on paper | 3 | The form filled in | Sleeve-guards, ink to the wrist, a stamp in each hand | Stamp her tricks so they cannot be played this turn |
| **The Vowed** (core) | the armoured knights | 3 | Her stopped, because a thing that moves without orders offends them | Giants in heavy plate with hidden faces, a shield and a hammer | Slow, huge blows she must not be under |
| **The Lamp** | the warrior nuns | 3 | Her on her knees and still, because speed is vanity | Armour over a habit, a lantern on a pole, fire | Burn the ground behind her |
| **The Wrights** | the machine priests | 3 | Her board, an unlicensed machine, for their shrine | Hooded robes, metal arms, a wheel on a chain | Grab at the board itself |
| **The Goldcoats** | the golden guard | 3 | Nobody from below in the high city | Tall gold armour, long spears | Hold a line she cannot pass without a trick over it |
| **The Examiners** (elite) | the inquisitors | 3 | The bag opened and everything in it confiscated | Long coats, tongs, a lantern, a portable furnace | Take a find out of the bag |
| **The Quiet** (elite) | the assassins of a secret order | 3 | The contract on her, signed by the Quartermaster | A masked figure in a close grey suit | Unseen until the hit lands; shows its intent only through the hand it raises |
| **A Strider** (elite) | the knightly walkers | 3 | A joust | A single noble pilot in a tall walking machine with a painted shell | Charges in a straight line; she can ride under it |
| **Captain Fairweather** | the licensed privateers | 1, 2, 3 | Everyone's loot, paid for fair | An old naval coat covered in licences | Never fights: the shop |
| **The Grubbers** (core) | the brutes | 1, 2 | To eat her (LN260) | Green, tusked, long-armed, heavy-jawed brutes in butchers' aprons, with cleavers and pots | Bite her and fatten on it; the more of her they take, the harder they hit |
| **The Attendants** (core) | the collector's metal dead | 2 | Every wheel off the floors | Skeletons of dark metal in long attendants' coats, with brooms and lamps | Sweep her back the way she came and lay spikes on the ground ahead |
| **The Fair Folk** | the space elves | 2 | Her off a path they saw closed long ago | Tall, slender, proud, in old finery, very fast | Strike first, then stand off |
| **The Mummers** | the clown troupe | 2 | Her cast in their play, which they have played for ages | Masks, coats of paper ribbons, a hobby-horse, a wooden sword | Give her a part: a card she must play |
| **The Assayers** | the space dwarves | 2 | The toll, paid in metal; her wheels will do | Short and broad, lamps on their helmets, scales and picks | Weigh her bag and take the heaviest find |
| **The Teeming** (elite) | the devouring swarm | 2 | To eat the galleries and her with them | A carpet of small biting bodies over the exhibits | Grow each turn until thinned |
| **The Hunter** (elite) | the trophy hunter | 2 | The hardest prey there is | A lean hunter in trophies, a long rifle, a net | Marks her, then hunts the mark |
| **The voices in the drains** (core) | the dark gods | 1, 2, 3 | To sell her power that she pays for later (LN262) | Never seen: a voice from a drain | Never fight: the drained-pool stops |
| **The Bailiffs** (core) | the daemons | any | To collect when a slip comes due | Horns, hooves and tails, in long collectors' coats | Join the fight a slip comes due at; a 720 sends them home |
| **The Low Choir** | the cultists | 1 | Her as their saint | Robed ordinary people singing into a sewer grate | Sing; their song feeds the voices' next price |
| **The Changed** | the mutants | 1 | Someone to share the bill | People changed by what the drains took: a limb too many, skin like wet stone | Lean on her, slowing her line |
| **The Broken Vow** | the traitor knights | 3 | Her brought to the drains, as they were | Vowed knights in plate gone black and split | Hit hard and offer her power mid-fight |
| **The Carver**, **Lord Aumbry**, **Quartermaster Ormerod** | bosses | 1, 2, 3 | Section 3 | Section 4 | T3 |

The five held-back rows of research.md 3.2 (the skull-servants, the big and small auxiliaries, the god who eats stars,
the bird-headed hirelings, the minor aliens) are left out. The Grubbers are green because the owner's row names green
brutes (LN269), and their green is the brutes' only: T6 keeps it off the ground (research.md 9.2).

### 5.5 What the story keeps light, and what it leaves out (B5.14-tone, B5.26-send-up, B5.25-kind)

- **Kept light.** War, conscription, people eaten and people made an example of are this world's facts, and the
  story never shows the worst of them. The Carver's pot has soldiers tied up beside it, never in it. "Made an
  example of" is said and never shown. The Changed are drawn and not described. The Quartermaster's end is an open
  drain and papers drifting over the city.
- **The joke.** It sits with the empire's voice taken at its word, and with the brutes, who talk about her the way
  cooks talk about a joint. Tolley, the Levy and the Clerks never joke. The game mocks nothing real.
- **"Booty".** Said once by Tolley, as an army's word for plunder, and printed once as the order's heading. No one
  in the game plays the second sense; the player may (Q-grimdark-4).
- **Taken from Warhammer 40,000: nothing.** Not its tagline (the owner's opening line is not on any screen), its
  millennium, factions, names, chapters, regiments, characters, mottoes, war cries, shoulder badges, eagles, purity
  seals, cog-and-skull, fleur-de-lis crests, death's-head caps, Krieg masks as drawn, Cadian kit, ankhs, green-lit
  pyramids, fungal green brutes with glyphs, Cockney talk, red-paint speed, skyboards, flip-belts, or four gods with
  numbers and colours (research.md 4.3). The game carries no notice that anything is anyone's copyright (LN268).
- **Taken from the skating kind's founder: its verbs only.** Tricks chained into a line, cashed on landing, lost on a
  bail; goals at a spot. None of its names, parks, letters to collect, tapes, two-minute session, display, sounds or
  bail lines (founder-21). Aumbry's "Get off my floors" is not the founder's bail line.
- **No crowd.** No one cheers, bets or watches a show; a crowd and its hype are Everybody Back In's (house-40,
  Q-house-14). Private Nye watches once, alone, and asks her not to tell.
- **Which skating (Q-skate-1).** A skateboard with wheels, never a hoverboard: the Quartermaster counts wheels, and a
  board of the far future keeps the skateboard's tricks only if it keeps its wheels. The word is the owner's
  "skater"; every picture shows the board, so no British reader thinks of ice.

### 5.6 The setting's name (Q-grimdark-7)

The city is Obedience. It is printed at the head of the order and the map sheets ("City of Obedience. Office of the
Quartermaster.") and Fairweather says it once, at her first stall. The far future around it has no name on any screen.

## 6. The run between fights

### 6.1 The map: Tolley's board (B5.27-run-page)

The run page is Sergeant Tolley's map board, seen from the empire's side: a field map pinned to a board on an easel,
with his pins, his string and his red pencil. A pin with a paper flag marks where Bex is. The way she has come is his
red pencil line, drawn behind her as she goes. The ways open are the sheet's printed roads, trenches, galleries and
bridges. The ways shut are stamped over: the army's red bar in Act 1, Aumbry's shutters drawn as black bars in Act 2,
the Goldcoats' closed bridges in Act 3. The boss stands at the top of the sheet as a photograph pinned there. The
order itself is clipped to the board's corner, with Tolley's running tally of coins collected against it.

The sheet changes with the act, and the board does not: in Act 1 the army's trench map of the outer wards; in Act 2 a
floor plan of the galleries that Tolley tore off a gallery wall, room numbers and all; in Act 3 the Counting House's
own survey of the high city.

**Every stop ahead is marked with its kind, so the player can plan a route through the act (the golden rule).**

| Stop | Mark on the sheet | What it is |
|---|---|---|
| A fight | The party's badge, with the spot's shape beside it: a rail, a bowl, stairs, a gap, or flat | A party at a spot |
| A harder fight | The same, ringed in red pencil | An elite |
| The hide | A bunk | Rest, or tune the board (upgrade a trick) |
| The trader | A coin | Captain Fairweather |
| A drained pool | A drain grate | The voices' offer: take power now or leave it |
| A cache | A strongbox | A find |
| A scene | A question mark in Tolley's hand | A pool piece with a choice |
| The boss | The pinned photograph | The act's last fight |

The spot's shape is the route's point (L23). A deck heavy on grinds picks the tram wires and the gallery rails; a deck
that spins picks the craters and the fountain bowls; a deck of flips picks the stairs. A lopsided deck routes to the
spots that suit it, and the sheet shows all of them ahead.

### 6.2 Home, and the services (B5.14-office)

There is no single home: she never goes back. The services are stops on every act's map, offered the same way in each,
and each is taken instead of a fight.

- **The hide.** A burnt-out tram, a gallery bench under a lamp, a bell loft. Rest, or tune the board: new grip, new
  bearings, a trick upgraded.
- **The trader.** Captain Fairweather: buy a trick or a find, sell her a trick to be rid of it.
- **The drained pool.** A pool or a dry fountain with the voices in its drain. Take one gift, or leave. The gift is
  power now; its slip goes in the bag with the fight it lands at written on it (section 6.3).

### 6.3 What she carries, and what she can lose

- **The board.** Her tricks: the deck.
- **The bag.** Her coins and her finds (the relics): a tin of wax, a spanner, a brass doorknob, whatever she picked up.
  The Levy's hits take coins, and Tolley writes each one down against the order on his board. The Examiners take a
  find. The Assayers take the heaviest.
- **Her skin.** Health, carried from fight to fight, nearly all of it back at each seam.
- **The slips.** Each gift from the drains puts a black slip in the bag saying which fight it lands at, so she sees
  the bill before it lands (chaos finding 2). When it lands, the Bailiffs join that fight. A 720 landed while a slip is
  owed tears it up.
- **What the run is.** If the board is taken or she falls, the order is filled (section 8.5).

### 6.4 No clock (L75)

Nothing counts down. No fight is timed, no stop closes on a turn, and no rule fires on an announced turn. The skating
kind's two-minute session is left out by L75's default; the owner has the open question (ask `T1-session-clock`).
The 720 is a count she builds herself, not a countdown.

### 6.5 The reference, read for its reasons

Slay the Spire's map shows every room's kind ahead so a route is a plan, and its rest site makes healing and upgrading
one choice at one stop. Both stay, for those reasons. The skating founder's park goals stay as one optional goal at a
spot (section 7.5), because its makers made goals by drawing a place and asking what could be done in it
(founder R12). Its timer, its tapes and its letters do not.

## 7. The spine, the pool, and three runs

Each act has a fixed spine every run sees and a pool of one-off pieces around it, the largest in Act 1 (L15). Every
piece has an opening and a close (L111); the passage between two pieces is the map. A pool piece names only what the
spine has shown before the first day it can come, or what it shows itself. Days order the scenes: an act's opening
is 0, its call 0.5, its closing 13.

### 7.1 Act 1, *The Wire*

**The spine.**

| Day | Slot | Scene | Fight | What happens, and the lines |
|---|---|---|---|---|
| 0 | intro | *The Count* | no | Section 8.1 |
| 0.5 | call | *The Order* | no | Under the flares, Tolley climbs out of the trench below her overpass with a paper in his hand. Tolley: "I have an order for your booty." Bex: "My what?" Tolley: "Your board, your wheels, your bag and whatever's in it. The Quartermaster signed it, and nobody else can cancel it." Bex looks up past him at the towers above the smog. Bex: "Then I'll go up and ask him to." She drops into the trench. Tolley, to his section: "After her!" |
| 1 | cold-open | *The Long Trench* | the Levy | Opening, a private: "She's on the duckboards! Head her off!" The first fight teaches the line by riding a trench. |
| 2 | office | *The Drained Pool* | no | A bombed villa; its pool drained, the tiles cracked; a drain at the deep end. She drops in and carves. Voices: "You're quick, little skater. We could make you quicker." Voices: "You'd pay for it later, of course. Everybody pays later." She takes a gift or leaves it. |
| 6 | midpoint | *The Quartermaster Comes to the Wire* | the Minders and the Levy | His chair is carried along the parapet by clerks, Minder Grieve beside it. Quartermaster, to Tolley: "Sergeant, your section is one order behind." To Bex, up on the parapet: "I know to the coin what's in that bag, child. Give it to me with the board, and you can walk wherever you like." Bex: "How do you know what's in my bag?" Quartermaster: "Counting is my job." Grieve: "Rifles up, and nobody steps back." Close: no line; the chair is carried off, and the Quartermaster hands a clerk a folded paper. |
| 10 | late | *The Licence* | the Grubbers | A crater by the broken wall. Bex and Tolley are both in it, and the Grubbers are coming over the rim. Tolley holds a paper off a Grubber's belt. Tolley: "This is a licence to eat you. The Quartermaster signed it." Bex: "Can he do that?" Tolley: "He can sign anything." Opening, a Grubber sniffing the air: "Smell that? She's been running all day. That's the leanest meat there is." Close: Tolley at the rim, looking through the breach at his section tied up by a fire. Tolley: "He's got my section by his fire. And he's got a licence for you." |
| 12 | boss | *The Carver's Fire* | the Carver | Opening, the Carver, sharpening a cleaver, the licence pinned to his apron: "There she is. All that running makes a tough joint. She'll need a long, slow braise." Close: the Carver on his back in the ashes; Tolley cutting his section loose. Tolley: "Thank you. The order still stands." Bex: "I know." She drops through the breach into the dark under the wall. |
| 13 | cutscene | *Tolley's Report* | no | Section 8.2 |

**The pool.** Fourteen pieces; a run sees a handful.

| Piece | Kind | Opening (and close) | Optional goal, and its pay |
|---|---|---|---|
| *The Tram Wires* | the Levy | A corporal: "The sergeant wants that bag. Rifles up, lads." | Grind the whole wire in one go: a little gold |
| *The Crater Bowl* | the Changed | One of the Changed: "We took what the drains offered too. Come down and see what it cost us." | Ride the crater's lip all the way round: a card pick |
| *The Beadles' Fine* | the Beadles; a choice | A Beadle: "Skating on a public way is an offence. That's a fine, payable now." She pays coins, or rides through them. Close if she rides: "It's on file." | none |
| *The Beadles' Court* | elite, follows *The Beadles' Fine* when she rode | A Beadle in a judge's wig: "You've an unpaid fine on file. The court sentences the board." | Grind the dock rail: a little healing |
| *Private Nye* | a scene | A young conscript alone on sentry. Nye: "Is it hard? The spinning?" She shows him a trick, or skates on. If she shows him: Nye: "Don't tell the sergeant I watched." | Show him: a tip later (*Nye on the Line*) |
| *Nye on the Line* | a scene, follows *Private Nye* | Nye, in a whisper as she passes: "They're waiting for you on the gun stair. Go round by the tram wires." The sheet marks *The Gun Stair* ahead in red. | The tip is the pay |
| *The Gun Stair* | elite, the Minders | Grieve: "Tolley's section can't catch a child. I'll fill his order myself." | Drop in from the top step: a card pick |
| *The Bakery* | the Grubbers | A Grubber in a bombed bakery: "Somebody light the oven. Dinner's come to us." | Ride the oven chimney's lip: a little gold |
| *The Field Kitchen* | elite, the Grubbers; follows *The Bakery* | A Grubber at a wagon of pots: "Fetch the big pot. She'll feed the lot of us." | Grind the wagon's rail: a little healing |
| *The Low Choir* | the Low Choir | A singer at a sewer grate: "Sister! The voices told us you'd come. Sing with us." Close as she rides away: "Bless you, sister!" | Ride the sewer pipe end to end: a little gold |
| *Fairweather's Lorry* | the trader | Fairweather: "Licensed to trade with anybody in Obedience, love, brutes included. What are you selling?" Once, on her first stall: "The old gentleman under the city buys anything old, if you're ever down that way." | none |
| *The Hide* | rest | A burnt-out tram. No words. | none |
| *The Cache* | treasure | A strongroom in a shelled bank. No words. | none |
| *Another Drained Pool* | the voices | Voices: "Back again? We rather thought you might be." | none |

**The Bailiffs** join any fight a slip lands at, in any act. One of them, as the fight opens: "We've come about your
slip." If she lands a 720 while the slip is owed, the voices say the owner's line (section 7.6) and the Bailiffs leave.

### 7.2 Act 2, *The Galleries*

**The spine.**

| Day | Slot | Scene | Fight | What happens, and the lines |
|---|---|---|---|---|
| 0 | cutscene | *Under the City* | no | Section 8.2 |
| 0.5 | call | *Lord Aumbry* | no | A tall metal figure on a balcony above the gallery. Aumbry: "I have kept these floors since before your city was built on top of them, and every rail you grind loses a little of itself to your wheels." Bex: "They're the best floors I've ever ridden." Aumbry: "Then you'll understand why I would sooner bury them than see them worn. Get off my floors." |
| 1 | cold-open | *The Long Gallery* | the Attendants | Opening, an Attendant, sweeping: "No wheels in the galleries, please." |
| 6 | midpoint | *The Fountain Court* | no | A dry fountain whose basin is a perfect bowl, with a drain at its heart. Voices: "Down here too? You do get about." Voices: "Give our regards to the Quartermaster. He keeps such careful books." She takes a gift or leaves it. |
| 10 | late | *The Shutters* | the Attendants | Stone shutters dropping across the galleries; Attendants pouring sand into the bowls and bolting spikes along the rails. Aumbry, from above: "Your Quartermaster has sent me a very fine clock for you. I'm to put you out at the east door, where his men are waiting." Bex: "And then?" Aumbry: "Then I close these galleries, and nothing in them is ever worn again." Bex: "There are soldiers down here. They followed me." Aumbry: "They should have stayed up there." |
| 12 | boss | *The Whale Hall* | Lord Aumbry | Under a whale's skeleton hung from the vault, with marble ramps all round and the clock on its plinth. Opening, Aumbry: "Off my floors, child, one way or the other." Close: Aumbry sits among his exhibits; the shutters stop halfway down. Aumbry: "Go up the crypt stair, then. It comes out in their cathedral, and nobody up there ever sweeps it." Aumbry: "Your Quartermaster counted every room down here once, without ever setting foot in one. I've never known how." |
| 13 | cutscene | *Tolley's Report* | no | Section 8.3 |

**The pool.** Ten pieces.

| Piece | Kind | Opening (and close) | Optional goal, and its pay |
|---|---|---|---|
| *The Tunnel* | the Grubbers | A Grubber through a broken wall: "Down here! I can smell the wax on her wheels." | Ride the tunnel's curve: a little gold |
| *The Play* | the Mummers; a choice | A masked player: "A new player! You can be the dragon." She takes the part, or rides off through them. | Play the part to the end: a card pick |
| *The Old Way* | the Fair Folk | A tall figure in old finery: "You're on a path we saw closed long ago. Step off it." | Ride the path to its end: a tip (the next elite marked) |
| *The Toll* | the Assayers | A broad miner with scales: "The toll's paid in metal down here, and those wheels will do." | Grind the ore rail: a little gold |
| *The Lowest Gallery* | elite, the Teeming | No one speaks; the scene's name over its first frame | Clear the plinth rail: a little healing |
| *The Trophy Room* | elite, the Hunter | The Hunter: "They say you can't be caught. I'd like your board on my wall." | Ride the antler rack: a card pick |
| *Tolley Lost* | a scene | Tolley and his section in a dark gallery, an Attendant sweeping them along. Tolley: "Which way is up from here?" She points him up, or points him the long way round. Close: Tolley: "Thank you. The order stands." | Point him the long way: her next Levy fight is gone from the sheet. Point him up: a little healing, since nobody chases her for a while |
| *Fairweather's Barge* | the trader | Fairweather, poling a barge along a black canal: "Down here as well, love? Everybody needs something." | none |
| *The Hide* | rest | A gallery bench under a lamp. No words. | none |
| *The Reliquary* | treasure | A cabinet of finds left open. No words. | none |

### 7.3 Act 3, *The High City*

**The spine.**

| Day | Slot | Scene | Fight | What happens, and the lines |
|---|---|---|---|---|
| 0 | cutscene | *Above the Smog* | no | Section 8.3 |
| 0.5 | call | *Tolley in Irons* | no | Minder Grieve marches Tolley in irons across a gilt bridge; Bex is on the rail beside them. Tolley: "Failing to fill an order. They're going to make an example of me at the Counting House." Bex: "That's because of me." Tolley: "It's because of the order. Don't you hand that board in on my account." Grieve: "Move." |
| 1 | cold-open | *The Cathedral Steps* | the Vowed | Opening, a Vowed knight: "Halt. You are moving without orders." |
| 6 | midpoint | *The Leaded Drain* | no | A dry fountain in a white square. Its drain is covered by a lead plate stamped with the Counting House's mark, with a crack across it. Voices, muffled: "He's had every one of our drains up here stopped with lead. Such a tidy man." Voices: "There's always a crack, though." She takes a gift or leaves it. |
| 10 | late | *The Counting House Door* | the Clerks and the Goldcoats | A head clerk at a great door: "Have you an appointment?" Then: "The Quartermaster is making an example of a sergeant upstairs. You'll have to wait." High above, on the blind of the Quartermaster's window, his shadow is counting on more fingers than a hand has. |
| 12 | boss | *The Dome* | Quartermaster Ormerod | The Counting House roof under the great dome, his desk set out on it, Tolley chained to the rail. Opening, Quartermaster: "Four wheels. Every wheel in this city is counted except yours." He kneels and prises up the lead over the drain beneath his desk. Quartermaster: "I've paid for every count I ever made. I'll pay for this one too." Voices: "Oh, you will." The ink in every ledger on the roof runs uphill into his hands, and his shadow stands up and starts to count. Close: section 8.4. |
| 13 | ending | *The Order Closed* | no | Section 8.4 |

**The pool.** Nine pieces.

| Piece | Kind | Opening (and close) | Optional goal, and its pay |
|---|---|---|---|
| *The Lamp* | the Lamp | A nun with a lantern on a pole: "Such speed is vanity, child. Kneel down and be still." | Wallride the chapel's pillars: a little healing |
| *The Shrine of Wheels* | the Wrights | A hooded priest with a metal arm: "That board is an unlicensed machine. Its wheels belong to the shrine." | Grind the shrine's chain: a card pick |
| *The Gilt Bridge* | the Goldcoats | A Goldcoat: "Nobody from below crosses this bridge." | Grind the bridge's rail end to end: a little gold |
| *The Examination* | elite, the Examiners | An Examiner with tongs: "Open the bag. Everything in it is under examination." | none |
| *The Contract* | elite, the Quiet | No one speaks; the contract on a café table, signed by the Quartermaster, is the first frame | none |
| *The Joust* | elite, a Strider | The pilot, leaning out of the shell: "A skater, up here? Splendid. I haven't had a proper joust in years." | Ride under it twice: a card pick |
| *The Black Plate* | the Broken Vow | A knight in split black plate: "We went to the drains too. You'll come round, the way we did." | none |
| *Tolley's Section* | the Levy | A corporal, leaderless: "The sergeant's order still stands, miss. Sorry." | Grind the parade rail: a little gold |
| *Fairweather's Stall* | the trader | Fairweather: "I've a licence for up here too. Costs more, mind." | none |

The hide (a bell loft) and the cache (a gilt reliquary) are as in the other acts, with no words.

### 7.4 The turn, and how it is teased (defaults 2 and 7)

**The turn.** The Quartermaster bought his perfect count from the voices, and their price is the day his count is
wrong. It is stated, plainly and in his own mouth, on the spine at Act 3's boss: he lifts the lead off the drain to
pay for one more count, the voices answer him, and his shadow stands up. The first thing nothing explains is that
shadow.

**The teases.** Each has its plain reading in the same scene, and they grow by act: one in Act 1, two in Act 2, three
in Act 3.

| Act | Scene | The tease | Its plain reading |
|---|---|---|---|
| 1 | *The Quartermaster Comes to the Wire* | He knows to the coin what is in her bag | He is the Quartermaster: Tolley's reports and his clerks tell him everything. "Counting is my job." |
| 2 | *The Fountain Court* | The voices: "Give our regards to the Quartermaster. He keeps such careful books." | Everyone knows him; he is the city's book-keeper, and the voices know everyone |
| 2 | *The Whale Hall* | Aumbry: he counted every room in the galleries without ever setting foot in one | Surveyors and clerks; Aumbry is old and does not understand the city's ways |
| 3 | *The Leaded Drain* | Every drain in the high city is stopped with lead | "Such a tidy man": he cannot stand the damp |
| 3 | *The Leaded Drain* | The lead is stamped with the Counting House's mark | The Counting House runs the high city's works |
| 3 | *The Counting House Door* | His shadow on the blind counts on more fingers than a hand has | The clerks standing behind him |

The turn is a reveal within a world that has shown its dark gods since Act 1's drained pool, so it is not Her Mark's
turn into the occult (house-10): nothing new enters the world at the turn. What turns is the joke. The comedy of an
army chasing a kid's board becomes the plain grim fact that it was chasing her for one man's debt.

### 7.5 Optional goals (B5.14-optional-pays)

Most fights stand at a spot with one optional goal, the skating kind's goal at a spot: grind the duckboards end to end,
ride the crater's lip all the way round, drop in from the top step. Each pays something small at once from the owner's
list: a little gold, a card pick, a little healing, or a tip to a harder fight ahead (a red ring drawn on the sheet).
A goal can be left alone, and nothing says it was. Goals and pays are in the pool tables above; T3 and A3 price them.

### 7.6 The 720 (LN263, LN264)

A 720 is two full turns in the air, four half turns, the biggest spin anyone landed for fourteen years (skate section
3.1). When she lands one while a slip is owed, the slip tears in the bag, the Bailiffs (if they have come) tip their
hats and leave, and the voices say, from wherever the nearest drain is:

<!-- 2026-12-13, LN264: the owner's line, built first exactly as given ("yeah, consequences are for other people"). -->
> Voices: "Yeah, consequences are for other people."

It is the game's last line too (section 8.4). The 720 is a count she builds, not a timer (L75). How big it looks and
sounds is T6's (Q-skate-5): the whole screen should stop for it.

### 7.7 Three runs, as players would tell them

**A first run, lost in Act 1.** "I took the first thing the drain offered, because who wouldn't, and I was flying
through the trenches. Then the slip came due at the gun stair, and that's the one Nye told me to go round, and I
didn't. Horned debt collectors plus the Minders. I lost most of my coins to the Levy before that, and the sergeant
just kept writing them down on his board. The Carver got me. The loss screen is my board on a shelf in the
Quartermaster's stores, with a tag on it that says 'Counted.' Brutal."

**A grind run that walked Act 1 and nearly lost the galleries.** "I built all grinds, so I went tram wires, the long
trench, the bakery chimney, every rail on the sheet, and skipped the crater bowls. I sold the voices nothing. The
Carver was easy. Down in the galleries the Attendants bolt spikes on the rails, which is horrible for a grind deck,
so I had to go round through the Mummers and the Fair Folk. I found Tolley lost down there and sent him the long way
round, which took a Levy fight off my map. Aumbry sold me for a clock. A clock! I beat him in the whale hall and he
just told me the way up."

**A winning run on the drains.** "This time I took everything the drains offered. Three slips in the bag by Act 3.
The trick is you can see on each slip which fight it lands at, so I built for spins and made sure I had a 720 ready
for those fights. Every time I landed one, the voices go 'Yeah, consequences are for other people,' and the debt
collectors just leave. Then at the top it turns out the Quartermaster did exactly what I did, except he never landed
the 720. The whole army was after my board because he owed the drains. Tolley closes the order at the end. Best
ending."

## 8. The intro, the seams, the ending and the loss

The seams follow B5.14-seams: the boss's close, the rewards, the closing cutscene, a heal (full on Regular, nearly full
on Hard), the next act's card, its opening cutscene, then the map, a safe place, where the player picks the first
stop. No fight is forced between a boss and the next map. The cutscenes' budget is the screen's, never the sentence's
(WORDS rule 6): each is two or three pictures and a few lines.

### 8.1 The intro: *The Count*

Three pictures, so that before the first fight the player knows he is a skater, that the army wants everything she has,
and who signed for it. The call that follows says why she skates up.

1. **The Counting House.** A hall of clerks with no end under shaded lamps. At a high desk a stooped man in a black coat
   runs an inky finger down a ledger of drawings of wheels, every one ticked but four. Quartermaster, to the clerk at
   his elbow: "Every wheel in this city has been counted, except four."
2. **The front at night.** Trenches cut through a boulevard under drifting flares; far above the smog, lit towers and a
   great dome. On a broken overpass, small against all of it, a kid with a skateboard. No words.
3. **The sergeant.** A sergeant climbing out of the trench with a paper in one hand, his section behind him, looking up
   at the overpass. No words. Then Act 1's call (section 7.1).

### 8.2 Seam 1 to 2

- **The boss's close.** The Carver on his back; Tolley's section cut loose; she drops through the breach.
- **The rewards.** As after any boss: a pick of three finds from the Carver's things, gold, a trick.
- **The closing cutscene: *Tolley's Report*.** The report form on the board, in his hand; his voice reads it. Tolley:
  "Report for the Quartermaster. The brute with your licence is down, and my section is safe. The skater went down
  through the breach into the old halls under the city. I'm going after her. The order stands."
- **The heal.** Bex asleep on a polished bench under an old lamp at the foot of the breach.
- **The act's card.** *The Galleries.*
- **The opening cutscene: *Under the City*.** A gallery with no end: mirror-polished floors, marble ramps, bronze rails,
  plinths of lost things under steady lamps. Bex, quietly: "Nobody's ever skated this." Act 2's call follows at
  once (section 7.2).
- **The safe place.** The galleries' floor plan on Tolley's board, where the player picks the way to the first stop.

### 8.3 Seam 2 to 3

- **The boss's close.** Aumbry among his exhibits, telling her the way up (section 7.2).
- **The rewards.** A pick of three of Aumbry's finds, the clock among the choices.
- **The closing cutscene: *Tolley's Report*.** Tolley: "Report for the Quartermaster. The one under the city didn't put
  her out at the east door. She went up the crypt stair into the high city, and I'm going after her. My section is
  with me, and nobody has been eaten. The order stands."
- **The heal.** Bex asleep in a cathedral's bell loft, the bells hanging still above her.
- **The act's card.** *The High City.*
- **The opening cutscene: *Above the Smog*.** She comes up out of the crypt into an empty nave as tall as a cliff, then
  out onto the steps: white towers, gilt bridges, the Counting House's dome, hard sun, the smog a grey floor far
  below. No words.
- **The safe place.** After Act 3's call (section 7.3), the Counting House's survey on Tolley's board, where the player
  picks the way to the first stop.

### 8.4 The ending: *The Order Closed*

After the last blow at *The Dome*, no fight follows.

1. **The drain.** The Quartermaster is gone; the drain under his desk is open; papers drift off the roof over the whole
   city. Voices: "He owed us. You know how it is."
2. **The order.** Tolley, freed, picks the order up off the roof, writes on it and signs it. Tolley: "Board, four wheels,
   bag and everything in it. Lost in the fighting." Bex: "That's a lie." Tolley: "The army lost them, in the fighting.
   That's true enough. The order's closed." He looks at her. Tolley: "What's your name? It isn't on the form." Bex:
   "Bex." Tolley: "Good. Keep it off."
3. **The 720.** She drops in off the top of the dome and spins two full turns above the high city in the morning light.
   Voices: "Yeah, consequences are for other people." <!-- 2026-12-13, LN264: the owner's line, as given. -->

### 8.5 The loss

One picture, from the empire's side: the Quartermaster's stores, shelves of wheels without end (prams, carts,
bicycles, gun carriages), and on one shelf her board with a paper tag tied to it. The tag reads "Counted." No other
words.

## 9. The screen list against the parity tables

Each line of the reference's table (`yard/harness/reference/parity.json`, Slay the Spire) and of the game's own
(`docs/yard/only-skating/research/parity.json`, the skating founder), marked ours, changed (and how) or absent (and
why). The synthesis writes these as `bible/screens.json`.

**The reference.**

| # | Screen | Mark | How, or why |
|---|---|---|---|
| 1 | Title and character select | changed | One skater, the story's; the title offers Regular and Hard and nothing else (the owner's two settings); the bag's first find is shown at the start |
| 2 | Neow (run start) | changed | The run's first offer is Act 1's drained pool, a spine scene on day 2: power now for a later slip, or nothing |
| 3 | Map | changed | Tolley's map board (section 6.1): the whole act, every stop's kind and spot shape ahead, the boss pinned at the top, a legend, the order and its tally clipped on; open from any screen; the player may draw on the sheet |
| 4 | Top bar (every screen) | ours | Skin, coins, finds, slips with the fight each lands at, act, setting; open the board (deck) and the map |
| 5 | Combat | ours | Intents above each foe, the piles, statuses under each body, end turn, no timer; the line of tricks is a fourth place on the screen (T3) |
| 6 | Card reward | ours | One trick of three, or skip; a large view with the upgrade shown; rarity by the card's border |
| 7 | Combat rewards | ours | Coins, a find, a trick pick, each taken or left; the spot goal's pay with them |
| 8 | Rest site | ours | The hide: rest, or tune one trick (shown beside its upgrade before confirming) |
| 9 | Merchant | ours | Captain Fairweather: look and leave freely; tricks and finds; she buys one trick a visit to be rid of it |
| 10 | Event (? room) | ours | Pool scenes with choices (*The Beadles' Fine*, *Private Nye*, *The Play*, *Tolley Lost*), each choice stating what it costs and gives |
| 11 | Treasure | ours | The cache: take the find or leave it |
| 12 | Boss relic choice | ours | One of three of the boss's things, or none |
| 13 | Deck view | ours | Her board's tricks: see all, inspect one with its upgrade, sort |
| 14 | Death and victory | changed | The loss is the board on the shelf, tagged "Counted" (section 8.5); victory is the ending (section 8.4); then the run summary as Tolley's report on the run |
| 15 | Run history and compendium | ours | Tolley's file of reports, one a run, each replayable stop by stop; every trick, find and party seen |

**The skating founder.**

| # | Screen | Mark | How, or why |
|---|---|---|---|
| 1 | First launch: calibration and the tutorial | changed | No calibration, since a card game has no black point to set; no separate tutorial: Act 1's first fight teaches the line by riding one trench |
| 2 | The hub and its top bar | absent | A run starts from the title; there are no modes to choose among, and no featured challenges |
| 3 | Skater select | absent | One skater: she is the story's hero, and the order is for her board |
| 4 | Create-A-Skater | absent | Her look is the story's; nothing is bought for looks |
| 5 | Skater: tricks and trick slots | changed | Her tricks are her deck; more come as card picks, never as slots |
| 6 | Skater: stats and stat points | changed | Growth found at spots comes as finds in the bag (relics) |
| 7 | Tour and park select | changed | The act's map is the tour, and the route through it is the choice |
| 8 | Loading screen | absent | No tips between fights (WORDS rule 5); a tip is a pay, from Nye, the Fair Folk or a spot goal |
| 9 | A park's goal list | changed | One optional goal at a spot, paying something small at once (section 7.5); no letters, tapes or score tiers |
| 10 | The session: the skating screen and its display | changed | The fight screen; no session timer (L75); the line of tricks and its count stand where the trick string stood |
| 11 | The chain: how a combo scores and ends | ours | Tricks chained into one line, cashed on landing; what it counts is T3's, never cards played (house-38) |
| 12 | A bail | ours | A bail loses the line; how much is T3's; the fall is shown, and none of the series' bail lines are used |
| 13 | Competition parks | absent | No judges and no crowd: a crowd and its hype are Everybody Back In's (house-40) |
| 14 | The end of a session | changed | The end of a fight: rewards, then the map |
| 15 | Pause menu | ours | Pause and options; no retry, since a lost run starts again from the title |
| 16 | The gaps list | changed | The spot shapes on the map, and the compendium's list of spots ridden |
| 17 | Challenges | absent | Spot goals carry what challenges asked; no lists to clear |
| 18 | Skate Shop and level | absent | No level and no cosmetic shop; Fairweather sells power, not looks |
| 19 | Profile | absent | No leaderboards; the run history is Tolley's file |
| 20 | Free Skate and Single Session | absent | No timer and no score to post; the run is the game |
| 21 | Speed Runs | absent | A race against time is a clock (L75) |
| 22 | Create-A-Park | absent | Out of a deckbuilder's scope; the spots are the acts' |
| 23 | Multiplayer | absent | A single-player run |
| 24 | Options and Game Mods | ours | Sound, music, display, controls; Regular and Hard; no other assists |

## 10. Every proper name, checked

### 10.1 The names

- **The game and its places:** Only Skating; Nobody Ordered This; Grind Dark; Obedience; the Wire; the Galleries; the
  High City; the Counting House; the Long Trench; the Tram Wires; the Crater Bowl; the Gun Stair; the Long Gallery; the
  Fountain Court; the Whale Hall; the crypt stair; the Cathedral Steps; the Gilt Bridge; the Leaded Drain; the Dome.
- **The people:** Bex; Sergeant Tolley; Quartermaster Ormerod; Captain Fairweather; Minder Grieve; Private Nye; the
  Carver; Lord Aumbry; the Proprietor; the voices in the drains.
- **The parties:** the Levy; the Minders; the Beadles; the Clerks; the Vowed; the Lamp; the Wrights; the Goldcoats; the
  Examiners; the Quiet; a Strider; the Grubbers; the Attendants; the Fair Folk; the Mummers; the Assayers; the Teeming;
  the Hunter; the Bailiffs; the Low Choir; the Changed; the Broken Vow.
- **Things:** the order; the slip; the hide; the drained pool; the cache; the reliquary.

### 10.2 What the check found

`python3 yard/tools/research/belongs.py check --dir docs/yard/only-skating/research <this file> --section "10.1 The
names"` finds no hit (exit 0, 2026-12-13). A planted list (Trazyn, the Space Marines, Hype Man, Grimdark Future, the
King Below) fails the same command with six rows, so the check reads.

The yard's own games were also searched by hand for each name (`grep -rw` over `yard/games`, `yard/packages` and the
other games' stories). Three collisions were renamed before this draft: "Sallow" is a town in a King Below story
draft (the Quartermaster became Ormerod), "The Cook" is a Her Mark case title (the Grubbers' chief became the Carver),
and "Gilded" is a Her Mark bar (the golden guard became the Goldcoats). "Lusk" is a Her Mark name and was not used.

- **One Page Rules' Grimdark Future (grimdark-80).** No party name is one of its 27 or a plain two-word trope name in
  its manner: each is a word of the city's own (the Levy, the Minders, the Vowed), not "Human Defense Force" or "Orc
  Marauders".
- **The collector (LN270, Q-xenos-8).** Lord Aumbry: an aumbry is a cupboard in a church wall where relics are kept.
  The Proprietor is his title. Neither is "the Collector" nor near any of Trazyn's names or titles.
- **"The dark gods"** is the owner's phrase (`own.txt`), and the game says "the voices" and "the drains" on screen.

## 11. The owner's rows and late notes, met

| Row | How this draft meets it |
|---|---|
| L5 | Slay the Spire's run and screens are the base (section 9); the skating founder is read for its reasons (section 6.5) |
| L13-story, L32 | This outline is written from the research, before any mechanic |
| L14 | Premise in three sentences; one spine an act; follow-ups link pieces (*Private Nye* to *Nye on the Line*, *The Beadles' Fine* to *The Beadles' Court*, *The Bakery* to *The Field Kitchen*) |
| L15 | A fixed spine an act; pools of 14, 10 and 9 |
| L23 | Spot shapes on the map let a lopsided deck pick its fights (section 6.1) |
| L75 | No clock (section 6.4) |
| L80 | The references are read for their makers' reasons (sections 5.3, 6.5); figures are directions |
| L111 | Every piece has an opening, said in the room or shown as its name over the first frame, and the map joins each to the next |
| B5.14-seams | Section 8: a closing and an opening at each seam, a heal, no forced fight after a boss |
| B5.14-outline, B5.14-villain | One villain behind all three bosses (section 3.2); a recurring cast with wants, fears and lines (section 4) |
| B5.14-boss-reason | Section 3.3 |
| B5.14-pieces | Pool pieces name only what the spine has shown, or show it themselves |
| B5.14-tease | Six teases, each with its plain reading, one, two and three by act (section 7.4) |
| B5.14-optional-pays | Spot goals pay at once from the owner's list (section 7.5) |
| B5.14-hook | Section 1 |
| B5.14-tone | Section 5.5 |
| B5.14-office | Hide, trader and drained pool as stops in every act (section 6.2) |
| B5.27-run-page | Tolley's map board (section 6.1) |
| B5.25-kind | Skating's verbs, spots and board; the deckbuilder's map, fights and picks; nothing of the founder's own (section 5.5) |
| B5.26-send-up | No real person, company or product is sent up; nothing of Games Workshop's |
| B5.17-hook-swept | The hook and title are set here; section 12 lists every place they live |
| P17 | The report ends with what was done and what is open |
| LN258 | A grim dark far future at war; she skates |
| LN259 | The Levy's order for her booty; their hits take coins |
| LN260 | The Grubbers and the Carver want to eat her |
| LN261, LN270 | Lord Aumbry wants her off his floors; his own name and design; Trazyn never named |
| LN262 | The voices sell power at drained pools; always paid at a later fight; never ends well, shown on the Quartermaster |
| LN263, LN264 | A 720 tears up an owed slip; the owner's line as given, with a dated comment |
| LN265 | No choice here is made or explained by Games Workshop's possible objection; the limits are the session's (BRIEF 5.39) |
| LN266, LN272, LN274 | Read as the session declined them: no name, design, text or look of Warhammer 40,000's |
| LN267, LN271 | The look is T6's; section 12 hands it each place's ground and light |
| LN268 | No notice that anything is anyone's copyright |
| LN269 | Each party a trope known at a glance, drawn the game's own way (section 5.4) |
| LN273 | Twenty-five parties, each with a want of its own |

## 12. Handed to the later stages, by name

### 12.1 Where the hook and title live (B5.17-hook-swept)

`game.json` (`title`, `hook`); the title screen; the intro's first line; Act 1's call; the order on Tolley's board; every
closing report; the ending; the loss tag; the wiki's front page. A change to either changes all of these.

### 12.2 The built things of a fight

- **Bex on her board**, at the left, at a spot whose shape (rail, bowl, stairs, gap, flat) is the fight's ground.
- **The line**: her tricks chained across the turn, cashed on landing, lost on a bail (T3).
- **The parties** at the right, each with its intent; the Levy arriving one at a time.
- **The bag**: coins and finds, and the slips with the fight each lands at.
- **Tolley**, when his section fights, standing behind them with his clipboard, writing down each coin taken. He never
  fights.

### 12.3 The light and dark of each place

| Place | Light | Dark |
|---|---|---|
| The Wire | White flares, searchlights, the lit towers far above | Black mud, the trench floor, the smog |
| The Galleries | Steady lamps on polished cream stone | Violet vaults, the lowest galleries |
| The High City | Hard noon sun on white stone and gilt | Short black shadows, the open drain |

### 12.4 What is made from what

The spots are made from the war and the ages: trenches as half-pipes, craters as bowls, tram wires and dock rails as
rails, gun stairs as stairs, galleries as long flats, dry fountains as bowls, bridges' rails, cathedral pillars as
wallrides, the dome as a wall. Each act's map sheet is a thing of its place: the army's trench map, Aumbry's floor
plan, the Counting House's survey.

### 12.5 The kinds, by act, for A3

- **Act 1:** the Levy, the Minders, the Beadles, the Grubbers, the Changed, the Low Choir; elites the Beadles' Court,
  the Gun Stair (the Minders), the Field Kitchen (the Grubbers); boss the Carver.
- **Act 2:** the Attendants, the Grubbers, the Fair Folk, the Mummers, the Assayers; elites the Teeming, the Hunter;
  boss Lord Aumbry.
- **Act 3:** the Vowed, the Lamp, the Wrights, the Goldcoats, the Clerks, the Broken Vow, the Levy; elites the
  Examiners, the Quiet, a Strider; boss Quartermaster Ormerod.
- **Any act:** the Bailiffs, when a slip lands.

### 12.6 To T3, the mechanic

- The Levy's hits take coins (K7), shown on Tolley's tally; the Grubbers bite and fatten (K8); the Attendants sweep her
  back and lay spikes ahead (K9); the voices' gift is a slip billed at a named later fight (K4); a 720 tears it up
  (K3, K5).
- The Bailiffs are the price arriving: a fight joined, which a 720 sends away.
- What the line counts, how big a bail is and whether a slip's fight shows on the map are T3's.

### 12.7 To T6, the look

Each place's ground and light (section 5.2); Bex as the only bright colour in a grey city; Tolley's map board as the run
page; the Grubbers' green kept on the brutes only; every party drawn from its trope's older cues and none of Games
Workshop's (section 5.5); the 720 as the moment the screen stops.

## 13. Decided here

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Frame 4, the empire's side, for this seat | Frames 1 to 3 | Research.md 4.1 numbers four frames and names no seat; this is the fourth | Take another draft's frame at synthesis |
| The title *Only Skating* | *Nobody Ordered This* (the frame's own), *Grind Dark* | The owner's words, on `own.txt`; no work of the name found | One line, `title` in `game.json`, and the places in section 12.1 |
| One villain behind every boss, the Quartermaster | The collector or the dark gods as villain | An owner who wants the intruder off his ground is the King Below's spent villain; a devil who hunts is the Last Train's (what-binds finding 3, 7) | Drop the ties of section 3.2 |
| A turn: the Quartermaster owes the drains | No turn (default 2 dropped) | It shows LN262's "never ends well" on screen and makes the 720 line land on the villain | Cut section 7.4 and the boss's drain beat; the story still stands |
| Her want: the order cancelled, so her board is nobody's | Escape; skating the best spot | Escape, home, a house and caging everyone are spent (what-binds Q-house-13) | Change the call's last line |
| The collector pushes because wheels wear | He keeps her as an exhibit | LN261 asks for "off his ground"; every collector read keeps, so his push needs a reason (Q-xenos-3) | Section 5.3 |
| Twenty-five parties | Five, one per owner's word | LN273's "as many as possible"; the census sizes 6 to 12 a run | Cut by the "core" marks in section 5.4 |
| "Booty" said once, by Tolley, in the army's sense | The word kept off screens | It is the owner's word; the frame keeps the speaker straight-faced | Replace Tolley's line with "I have an order for your loot." |
| A skateboard with wheels | A hoverboard; inline skates | The Quartermaster counts wheels; the hoverboard is 2000 AD's and Back to the Future's image | Section 5.5 |
| No clock | A session timer | L75; ask `T1-session-clock` is the owner's | The owner's answer to that ask |
| The collectible dropped (default 6) | A kit spent at a boss | The bag already carries what a run found; a second kit would be a second count of one job (LN174) | Add a collectible in the synthesis |

## 14. Left for later stages

- What the line counts, the bail's size, the slips' prices and when they land: T3.
- How many of the twenty-five parties are painted, and which: A3 and T6.
- The voice page and its period and trade list: the synthesis. Words for it: order, requisition, section, sergeant,
  corporal, the line, the wire, duckboards, parapet, billet, minder, levy, beadle, fine, on file, braise, joint, larder,
  exhibit, plinth, toll, ollie, grind, carve, drop in, bail, coping, bowl, rail.
- Whether the slip's landing fight is drawn on the map sheet: T3 and T7.
- The owner's answer on a session clock (ask `T1-session-clock`).
