# Pelagic: story draft 4

Story, cast and world for the YARD game `pelagic`. Stage T2, round 1, draft-4, written blind on 2026-12-19
from the owner's sentence ("It's a game about fighting through teh deep sea but it plays like MTG."), the run's late
notes LN2001 to LN2040, the research (`docs/yard/pelagic/research/`, chiefly research.md sections 1, 4, 5, 7, 8 and
9.1, `deep.md`, `owned.md` and `what-binds.md`), the two parity tables (`yard/harness/reference/parity.json` and the
research's `parity.json`), the story checks (`yard/packages/lint/src/story/`) and `docs/yard/harness/WORDS.md`, which
every line a player reads here is held to.

**The frame.** No late note or research line gives this seat a frame. research.md 4.3 offers three seeds; this draft
takes none of them whole, because each leaves the run without a villain a player meets, and F-deep-2's "home is below"
is a want the yard has spent (what-binds.md section 4: "a home or a house; one place to reach at the end"). It takes
from F-deep-1 the small craft and the deep that comes to a light, and adds what the theme's second half asks for: a
duel. Magic is two people calling creatures against each other. So Pelagic's world has callers, people whose hands
make light the way the deep's animals do, whom the deep answers when they ask; and its villain is the one man who could
never make his hands light, and learned to hook instead. The player asks; the villain hooks. Every fight follows from
that, and the last one is a duel against a man who plays the same game from a deck of his own.

## On one page

- **The hook.** A famous fisherman is going down to the bottom of the sea to land the giant squid your town has talked
  to for as long as anyone remembers, and you're going down after him in a glass ball with your gran.
- **As a player would say it.** "You're a kid from a fishing town where some people can talk to sea creatures with
  light from their hands. This big-shot fisherman turns up to catch the giant squid that lives at the bottom, the one
  the town's always been friends with. So you and your gran go down after him in this glass ball. Everything he's
  hooked on the way down, you have to fight it till it's worn out and then cut it loose, and at the bottom it's you and
  him."
- **The title.** *Pelagic*, the owner's (LN2001), kept.
- **The villain.** Captain Ambrose Trigg, the most famous fisherman alive: big, sunburnt, cheerful, in a white coat,
  with a long white craft and two brass reels the size of cottages. He grew up on the player's quay wanting to be a
  caller, and his hands never lit. He is met in person on the quay before the first fight, and every boss is on his
  line.
- **The premise in three sentences (L14).** Jowan's town sits on a cliff above a sea canyon that runs from its harbour
  mouth all the way down to the deepest trench in the sea, and its callers, people born with light in their hands,
  have always talked to the deep with it. At the bottom lives the Neighbour, a squid bigger than a fishing boat that
  has answered the town's callers since Jowan's great-great-grandmother's day, and Captain Ambrose Trigg, once his
  gran's pupil, has come back with a craft full of hooks to land it. Gran's hands are too old to call that deep, so
  she and Jowan go down after Trigg in the town's glass globe, cutting loose everything he has hooked on the way.
- **The run, act by act.** The canyon goes down through the sea's real zones, one an act, each named the way the town
  names it.
  - Act 1, *The Dim*. The upper canyon, where the last daylight fades. Follow Trigg's line down through the evening
    rise, and free the oarfish he has staked across the Narrows to stop anyone following.
  - Act 2, *Midnight*. The lower canyon, where no sunlight reaches and every light is something alive. Trigg trawls
    for bait with a net as big as the harbour and makes his deckhand Tobin call fish into it, then cuts the net loose
    to go down faster, with Tobin still on it. Tear open the Ghost Net before it reaches the bottom.
  - Act 3, *The Floor*. The plain at the canyon's mouth and the trench the town calls the Well. Trigg hangs over the
    Well with a lamp that makes Gran's own call, and the Neighbour is coming up to it. Stop him before it reaches his
    hooks.
- **What it costs.** The globe goes down by its weight and can only come up by dropping its ballast, which it does
  once, at the end. So every branch of the canyon it passes is a branch it can never go back to, and every creature
  staked in a gully not taken stays on Trigg's line. What the player wins is plain: the Neighbour answers Jowan, for
  the first time, and not Trigg.

## 1. The hook

**One sentence.** A famous fisherman is going down to the bottom of the sea to land the giant squid your town has
talked to for as long as anyone remembers, and you're going down after him in a glass ball with your gran.

The sentence is `hook` in `game.json` beside `title` when the synthesis writes it. No identifier carries it or the
title: keys name roles (`player`, `gran`, `villain`, `deckhand`, `salvager`, `neighbour`, `boss-1` to `boss-3`), facts
(`hook.*`, `villain.*`, `boss-1.*`) and slots.

**As a player would say it.** "You're a kid from a fishing town where some people can talk to sea creatures with light
from their hands. This big-shot fisherman turns up to catch the giant squid that lives at the bottom, the one the
town's always been friends with. So you and your gran go down after him in this glass ball. Everything he's hooked on
the way down, you have to fight it till it's worn out and then cut it loose, and at the bottom it's you and him."

**Its stakes fit the tone (B5.14-hook).** The tone is an adventure with wonder in it: the deep as its science shows it,
alive and lit, with its dread touched lightly. The stakes are of the same size: a friend of the town, an old woman's
mistake she wants to put right, and a boy cut loose on a net. Nobody's world ends. Trigg is not a monster; he is a man
who wanted one thing he could not have and decided to take the next best thing by force. A hook that big and that
personal fits a story that never kills anyone on screen.

**It carries the whole run.** The first picture is the Neighbour answering Gran's light. Trigg is met on the quay
before the first fight. Every act follows his line down: Act 1's boss is staked on it, Act 2's boss is his own net, and
Act 3's boss is Trigg himself, hanging over the Well with the Neighbour rising to his lamp. The ending is the
Neighbour answering Jowan. The loss is the globe rising empty, with Trigg's reels still singing below.

## 2. The title

| Title | Checked | Verdict |
|---|---|---|
| ***Pelagic*** | The research searched it in five sources: the zone, fish, a cormorant, a record label and 67 more, no game, film or book of the kind (research.md 4.4; `names/searched.json`). Not a Magic card title (owned section 4) | **The pick.** It is the owner's (LN2001: "New game: Pelagic."), the manifest's `title` already, and it is the sea's own word for open water, which the whole run goes down through. LN309 holds it: only the owner changes a title |
| *Deep Calls Deep* | `names.py search`, 2026-12-19: no work in English Wikipedia, Wikidata, Open Library, MusicBrainz or Steam holds the phrase (`names/searched.json` in this seat's scratch copy). The words are a Psalm's, public domain. But it sits near Nauctis's coined "deepcalling" (owned-30) | Second. It says the story: the deep answers a caller. But a title from scripture asks for a weight the story does not carry, it leans toward Nauctis's word, and it is not the owner's |
| *The Long Line* | `names.py search`, 2026-12-19: a 1993 film of that title (Wikidata), a painting, a topology term; Steam and MusicBrainz none | Third. It names Trigg's tackle and the run's shape, but it is the villain's word, and a film holds it |

Neither the title nor the hook goes into any identifier.

## 3. The villain, and why each boss must fall

### 3.1 Captain Ambrose Trigg

**Who he is.** The most famous fisherman alive. He has landed the biggest of everything in every sea: the record tuna,
the record swordfish, a shark nobody believed in. He is big and sunburnt, wears a white coat and a white cap with a
gold band, and laughs easily. His craft is long and white with TRIGG in gold letters on its side, two great brass
reels on its back, and lamps all along its keel. He never raises his voice. He tips everyone. He means it when he says
he admires the town.

**Where he came from.** He was a boy on Jowan's quay thirty years ago, at fifteen the keenest pupil Gran ever had. He
learned every call she taught him, the Neighbour's too, and his hands never lit. He went to sea, and found that a hook
does in a moment what a caller does by asking.

**What he wants.** To land the Neighbour, the one thing in the sea nobody has ever brought up. He believes this is a
tribute.

**What he fears.** Going home empty, the way he left: the boy whose hands never lit.

**His voice.** Warm, unhurried, sure of himself, a "Kerensa" in most sentences, never a threat. His lines:

- "Evening, Kerensa. I've landed the biggest of everything in every sea. There's one thing left, and you told me where
  it lives."
- "That was a fine fish, Kerensa. I'd have let it go myself in the morning."
- "You're too late, Kerensa. It's coming up to say hello."
- "Thirty years I've tried to make my hands do that."

**How he differs from the yard's earlier villains (Q-house-10).** The King Below's King is a ruler under the ground who
sends things up; Last Train's Devil is robbed and rides beside the train; Her Mark's Ashworth works behind his bosses
out of sight. Trigg is none of these: he is a rival in plain sight, going down the same canyon a little ahead, and what
is at the bottom is not his. Nothing in Pelagic is sent up from below, and Trigg pays nobody: two of his bosses are
things he has hooked or cut loose, and the third is himself (what-binds.md section 4's table).

**Where he is, act by act.** The quay, in person, in Act 1's call. His lights below the globe through Act 1, his line
glinting through the rise at its midpoint, and his voice up through the water at its close. In Act 2, seen far below
dragging his net, and gone over the canyon's last edge when he cuts it. In Act 3, hanging over the Well with his lamp
from the act's opening to its boss.

### 3.2 The chain from each boss to him

| Boss | What it is | Tie to Trigg, as every run hears it |
|---|---|---|
| The Oarfish (Act 1) | The silver oarfish, as long as three rowing boats, with a red crest, that comes up to the harbour mouth every spring. Trigg hooked it and staked it across the Narrows on a short line, so nothing can follow him down | Gran, in *The Narrows*: "He's staked it across the Narrows on a short line, so nothing can get past." (staked by) |
| The Ghost Net (Act 2) | Trigg's trawl, a net as big as the harbour, full of the midnight's animals he has caught for bait. He cut it loose to go down faster, and it drifts down the canyon on its own, catching more, with Tobin tangled in it | Gran, in *Cut Loose*: "He says the Captain cut the net loose to go down faster, with him still on it." (serves) |
| Captain Trigg (Act 3) | Trigg in his white craft over the Well, his reels out, his lamp flashing Gran's call | Himself |

### 3.3 Why each boss must fall, in the words read before the fight

- **The Oarfish.** In *The Narrows* (Act 1's late scene, every run): Gran, "That's the oarfish that comes up to the
  harbour mouth every spring. He's staked it across the Narrows on a short line, so nothing can get past." Jowan, "We
  can't cut it loose with it thrashing like that." Gran, "No. You'll have to tire it out first." Way out, Gran, "Every
  time it pulls, the hook goes in deeper." It must fall because it blocks the only way down and the hook hurts it
  more each time it pulls, and wearing it out is the only way to get close enough to cut it free.
- **The Ghost Net.** In *The Net* (Act 2's call): Gran, "Ambrose can't call a thing, so he makes the boy call them into
  the net." In *Tobin* (Act 2's midpoint), Tobin, "He says it doesn't hurt them if you're quick." In *Cut Loose* (Act
  2's late scene): Gran, reading Tobin's hands, "He says the Captain cut the net loose to go down faster, with him
  still on it." Jowan, "It's going all the way to the bottom." Gran, "With everything in it." In the boss scene: Gran,
  "A net like that keeps catching till it hits the bottom, and nothing in it ever comes out." It must fall because
  Tobin is in it, and so is everything it has caught.
- **Captain Trigg.** In Act 2's close: Tobin, "He's built a lamp that makes your call." In Act 3's opening: Gran,
  "That's my call. He's making it with a lamp." Jowan, "And the Neighbour's answering it." Gran, "It thinks it's me."
  In *The Lip of the Well* (Act 3's late scene): Gran, "If it takes one of those hooks, he'll haul it up into the air,
  and nothing from down here lives up there." He must fall because the Neighbour is rising to a call it trusts, and
  his hooks are waiting at the top of it.

## 4. The cast

Each with a want, a fear and a line. **Met** says where a run first meets them and who brings them in.

| Who | What they are | Want | Fear | Their line | Met |
|---|---|---|---|---|---|
| **Jowan** (player) | Seventeen, the youngest caller in the town, Gran's grandson. His hands light easily and brightly, and he has called shoals and squid and once a shark, but never the Neighbour: only Gran ever has. Polite, stubborn, quick, a little too sure of his own light. He is the straight man; Gran gets the jokes | To call the Neighbour himself and have it answer | That he'll call it and nothing will come | "Nobody's landing the Neighbour. Not while I've got a light." | The intro, by his own narration |
| **Gran** (Kerensa) | Eighty-two, the town's oldest caller. Her hands are too stiff to light much any more, but she knows every animal in the canyon and every gully on its chart. Tart, funny, practical, never without tea. She taught Trigg the Neighbour's call | To put right what she taught him | That Jowan will learn the quick way instead of hers | "You don't pull them up, Jowan. You ask, and they come if they like." | The intro, named by Jowan's narration; named Kerensa by Trigg in the call |
| **Captain Ambrose Trigg** (villain, Act 3's boss) | Section 3.1 | To land the Neighbour | Going home empty | "I've landed the biggest of everything in every sea. There's one thing left, and you told me where it lives." | The intro's second picture; in person in *The Quay* (Act 1's call) |
| **Tobin** (recurring) | Fifteen, Trigg's deckhand, a boy from another harbour with a little light in his hands. Trigg took him on to call fish close to the hooks. Quiet, ashamed of the work, loyal until he is cut loose. From Act 2's close he rides in the globe | To call something that doesn't have a hook waiting for it | Being sent back to the reels | "He says it doesn't hurt them if you're quick." | Seen on Trigg's deck and named by Trigg in *The Quay*; speaks in *Tobin* (Act 2's midpoint) |
| **Nettie** (recurring) | A stout, cheerful salvager in a patched craft of old tanks welded together, with glass floats lashed round it and a long grabbing arm. She lives on what sinks and follows Trigg down for what he drops. An old friend of Gran's, and nobody's servant. She trades for brass | Something nobody's ever salvaged before | Getting tangled in his lines | "Everything that sinks in this canyon ends up on the bottom, love. I just get to it first." | *Seen Off* (Act 1, before the first fight), brought in by Gran |
| **The Neighbour** (no lines) | A squid bigger than a fishing boat, pale, with eyes the size of cartwheels and a ring of lights round each eye. It lives in the Well and answers a caller it knows by lighting its eyes. It has never harmed anyone. It is an animal, not a god, and it grants nothing | (to be left alone) | | | The intro's first picture, named by Jowan's narration |
| **The Oarfish** (boss-1) | Section 3.2 | | | | Named by Gran in *The Narrows* |
| **The Ghost Net** (boss-2) | Section 3.2 | | | | Seen in *The Net* (Act 2's call); named by the boss plate |

**Who introduces whom.** Jowan's narration introduces himself, Gran and the Neighbour, over the intro's first picture,
and shows Trigg in its second. Trigg introduces himself on the quay, calls Gran Kerensa, and names Tobin ("Tobin, cast
off."). Gran brings in Nettie. Gran explains Tobin's work in Act 2's call, before he speaks at its midpoint. Gran names
the Oarfish; the Ghost Net is seen whole before its plate names it.

**Nobody dies.** No person dies in the story and no creature is killed on screen: a beaten foe swims off, a staked one
is cut free. Gran is old, and the story never asks how long she has; she is the one making the tea in the last
picture.

## 5. The world

### 5.1 How it works

**The callers.** In Jowan's town some people are born with light in their hands, a pale light that comes when they
want it and in the colours the deep's own animals make. They call with it: they speak to the deep the way its animals
speak to each other, by light, and what is down there comes if it likes. Nobody in the town thinks this is magic. It
is a trade, like fishing, and it is passed on like one: Gran taught Jowan, and her grandmother taught her. A caller
never makes anything come. That is the whole difference between Jowan and Trigg, and the story never says it in so
many words after Gran's one line.

**The globe.** The town's craft for going deep: a sphere of thick green glass in an iron cradle, with ballast hoppers
of iron shot under it, a small grabbing arm, a little stove, Gran's chair, and the chart hanging inside the glass. It
sinks by its weight and can only rise by dropping its ballast, and once the ballast is gone it goes straight up. So it
goes down only, until it is finished. Through the glass the deep can see the callers' light, and the callers can see
the deep. The glass never cracks in the story; Gran says once, at the iron snails, that it always holds, and she is right.

**Why the deep fights.** Every light in the deep is either food or a hunter, so a new light draws both. Some of what
comes is curious and goes away; some is hungry; some is frightened. And Trigg's lines are everywhere below him: a
creature on a hook fights anything that comes near it.

**Why it fights for Jowan.** Jowan asks, and some of what he asks comes and stays a while. That is his deck: every card
is something he can call, a creature that answers and stays (LN2028's creatures that stay), a trick of light, or a
draught of the deep's own light to call with (a source). What the fight's rules make of each is T3's.

**Why the way is down.** Trigg is going down, the Neighbour is at the bottom, and the globe cannot go anywhere but
down until it is done.

### 5.2 Three acts, down the canyon

The bounds are the sea's real zones as the research gives them (deep.md section 2), drawn the town's way: the bounds
are conventions, so the town draws its own lines (research.md 4.1).

| Act | Where and how deep | Ground and light | What lives there | Why it fights |
|---|---|---|---|---|
| 1, *The Dim* | The upper canyon, from the harbour mouth down to where the sunlight gives out: the twilight zone, about 200 to 1,000 m | Olive to grey-green water, the last daylight a pale yellow-green overhead that fades as the act goes down; grey-green mudstone walls; silver fish catching the last light, the first living lights pale green and white | Lanternfish, hatchetfish, firefly squid, krill, comb jellies, salps, siphonophores, swordfish and bigeye tuna down from the top to hunt, a sixgill shark, the oarfish | Its animals live by hiding in the last light, and a light from the wrong way is a hunter; and at dusk the evening rise comes up through it, with every hunter that follows the rise |
| 2, *Midnight* | The lower canyon, its bends and its last drop: the midnight zone, about 1,000 to 4,000 m | No sunlight at all: a dark bottle-green ground, never black, lit only by what is alive: green-white sparks, the dragonfish's rare red, the globe's own light. Slate walls with pale corals and sponges, cream and grey-pink | Anglerfish, viperfish, gulper eels, dragonfish, vampire squid, barreleyes, Atolla jellies, pyrosomes, a sleeper shark, a frilled shark, deep corals thousands of years old | Food is scarce and everything waits for it; a light is a lure or a meal. What waits strikes |
| 3, *The Floor* | The plain at the canyon's mouth, about 4,000 m, and down the wall of the Well, the trench the Neighbour lives in, below 6,000 m | The globe's light in a pool on pale cream and ochre mud; the vents' sulphur-yellow and white mats and shimmering water; lime-green glows; the Well's walls grey, its depth a dark olive-grey | Sea pigs, tripod fish, giant isopods, hagfish, yeti crabs, tube worms, scaly-foot snails at the vents, brine lakes, snailfish and sand hoppers in the Well | The floor lives on what falls, and the globe is something that fell; the vents' life fights for its warmth; Trigg's stakes are all over the plain |

**How a player sees he has gone deeper (Q-deep-11, Q-look-6).** Act 1 keeps a fading light from above, Act 2 has none,
and Act 3 has only the globe's pool of light on the floor. Gran's red scarf looks grey from Act 2 on (red is the first
colour the water takes away, as the first biologist to go down saw it; deep.md section 4). The animals get fewer,
stranger and slower. The chart's sheet for each act is longer and darker. The story asks for no depth figure on the
screen; T7 may add one.

**The deepest place has its own name.** The town calls the trench *the Well*. It is not the Deep End (Only Skating's),
the Abyss (a film's title and a Magic card's), or any name of Nauctis's.

### 5.3 The deep's colours, Pelagic's own (Q-owned-1, Q-deep-6, LN2027)

The callers draw their light from what the deep lives on, and there are four kinds of it. A source is a draught of one;
a card asks for its colour. These are the story's proposal; T3 sets how many a deck may hold (research.md 10.2) and
whether a fourth is one too many.

| Colour | What it is in the sea | What it is in a fight, as a proposal for T3 | Its creatures | Where the run finds most of it |
|---|---|---|---|---|
| **Glow** | The light the deep's animals make: to lure, to hide by matching the light above, to startle, to raise an alarm (deep.md section 3) | Drawing a foe where you want it, startling it still, hiding your own | Lanternfish, hatchetfish, firefly squid, dragonfish, Atolla jellies, vampire squid | The Dim and Midnight |
| **Drift** | The drifting many: plankton, swarms, colonies that act as one animal, the nightly rise and fall | Many small things, joining up, coming and going | Krill, salps, comb jellies, siphonophores, pyrosomes, sand hoppers | The Dim |
| **Murk** | The dark water and the snow of dead things sinking through it: what dies above feeds what waits below | Waiting, ambush, what is gone coming back as food | Anglerfish, viperfish, gulper eels, sleeper and sixgill sharks, hagfish, sea pigs, isopods | Midnight and the Floor |
| **Vent** | The floor's hot springs and cold seeps, where life eats chemistry instead of light: heat, iron, fast growth and short lives | Sudden heat, iron shells, growing fast and burning out | Tube worms, yeti crabs, scaly-foot snails, vent shrimp | The Floor |

- **Why not Magic's.** Four, not five; on no wheel, with no allies or enemies named; each named for a thing in the sea
  and meant as what that thing does, not as an ideal. Drift holds both what Magic splits between two of its colours
  (many small things and growth), and Murk holds the dark's patience, not ambition. None is white, blue, black, red or
  green under another name (owned-1's line).
- **The word not taken.** The deep's falling food is "marine snow", but "snow" is a kind of mana in Magic, so the
  colour is Murk.
- **Their marks**, proposed for T3 and T6, none a Magic symbol: Glow, a ring of small dots (a light organ); Drift, three
  small rings touching (a colony); Murk, a falling flake; Vent, a chimney with a shimmer over it.
- **Checked.** None of the four is a Magic card or set title (`titles.py check`, exit 0); each is a common word that
  games and records also use (section 10).

### 5.4 What the story keeps light, and what it leaves out (B5.14-tone, B5.26-send-up)

- **Hooks and nets.** Trigg's work is cruel, and the story shows that by what it does to the animals, not by dwelling
  on it: a creature on his line is in pain and fights; cut free, it swims off. No creature dies on screen. The Ghost
  Net is a real thing (lost nets keep catching), shown once, torn open, and emptied.
- **The pressure.** The glass holds. Nothing in Pelagic implodes, and the 2023 loss of a real submersible is left out
  entirely (research.md 4.1; deep.md section 4).
- **Real dives (Q-deep-10).** The story tells none. The globe takes the real physics of a craft that sinks by its
  weight and rises by dropping shot, and Gran's scarf going grey is the colours falling away as the first biologist to
  watch the deep saw them (deep.md section 4); no real dive, person or craft is named, and no real person's words are
  put in anyone's mouth.
- **Gran's age.** Played as a fact of her, never as a clock or a death waiting.
- **Tobin cut loose.** The story's darkest moment; it lasts one scene and ends with him in the globe, dry, in Gran's
  scarf.
- **No real person, company or craft.** The globe takes no real craft's name, shape or crew. No real diver, scientist
  or explorer is named or quoted. Trigg is nobody
  real; he is no send-up of anyone. Fishing as a trade is not mocked: the town fishes too.
- **No Lovecraft.** Nothing at the bottom is older than the world, asleep or worshipped. The Neighbour is an animal.

### 5.5 What the kinds take, and what they leave (B5.25-kind, Q-kin-6, Q-owned-6, Q-deep-12)

- **Magic, as a player knows it on sight.** Two sides call creatures and spells against each other from decks that
  hold their own sources. Jowan is a caller with a deck; every fight is the deep's creatures against his; and the last
  fight is a man with a deck of his own: Trigg's hooked creatures and his tackle. It takes nothing of Magic's own: no
  planeswalker, no plane, no colours of Magic's, no names (LN2027; section 10).
- **The deep, as its games' players expect it** (research.md 4.2's table): the descent zone by zone (three acts by
  depth), the unknown below (the chart's Unknown marks, the Well), a creature far bigger than the player (the oarfish,
  the net, the Neighbour), the craft (the globe), failing light (the acts' light). It leaves out air running out and
  pressure as a count (L75 bars both as clocks), sonar screens and bases.
- **Slay the Spire's run**: a branching map shown whole, fights, harder fights, rests, a shop, events, a boss an act
  (section 6).
- **Against Nauctis (owned-26 to owned-36, owned-38).** No tiers named as Nauctis names them, no barrier of cold water,
  no whale gods or magics granted by gods, no whale at all in the story, no dead creature leaving power where it lies,
  no merfolk or folk of any sea people, no divers in armour, no evasion called diving, no manta ray, and no summoning
  from the deep under Nauctis's word for it ("deepcalling", owned-30): the callers ask the living by light, never
  summon, bind or raise, and no compound like "deep-caller" is ever used. A giant squid at
  the bottom is the sea's (the colossal squid) and old myth's (the kraken), and is neither god nor monster here.
- **Against Fathom Reach (deep-34).** No salvage sub raiding sea-floor bases chamber by chamber, no core at the bottom,
  no hull figure carried as a theme. The foe is a fisherman and the deep's animals, and the fight is Magic's.
- **Against the yard (what-binds.md section 4).** Not a descent to a ruler below who sends things up (the King Below):
  the thing at the bottom is a friend and sends nothing anywhere. Not a crossing by night over water (Mothlight): the
  globe goes down, and its creatures are named by their species, none by Mothlight's coined names. Not an escape on a
  stolen vehicle (Last Train): the globe is the town's own and goes down to stop someone. Not a want for a home or a
  place: Jowan wants to be answered.
- **Public-domain matter drawn on, never named in the game.** Moby-Dick's hunter who will not stop (Trigg is not
  vengeful; he is proud); Verne's giant squid; the Psalm's "deep calleth unto deep"; the ghost net and the ballast
  craft as real things.

## 6. The run between fights

### 6.1 Gran's chart (B5.27-run-page)

**What it is.** The callers' chart of the canyon: a long roll of sailcloth that generations of the town's callers have
drawn on in a pale paint that glows in the globe's dark. It is drawn as a section, the canyon seen from the side, so
down the page is down the sea: its gullies split and join as they go, the way a real canyon's branches do as they run
down a slope. At each act's start Gran unrolls the next length of it, and it hangs against the inside of the glass.

**What it shows** (the golden rule). The whole act, from where the globe comes in at the top of the sheet to the act's
boss drawn at its bottom: the Oarfish across the Narrows on Act 1's sheet, the net in Act 2's last bend, Trigg's craft
over the Well on Act 3's. Every stop shows its kind before it is chosen, by the callers' marks, so the player plans a
route through the act.

| Key word | On the chart | What is there | The reference's kind |
|---|---|---|---|
| Fight | the outline of what lives there, painted in the colour of its water (Glow, Drift, Murk, Vent) | a fight from the act's pool | Monster |
| Hard fight | the same outline with a hook drawn through it: one of Trigg's stakes. His brass catches the light from a long way off, so it is marked before the choice. What it pays is drawn small beside it | a creature Trigg has staked on a short line: harder, pays more, and when it is cut free it follows the globe (7.4) | Elite |
| Unknown | Gran's eye mark: something she has never seen there | an event from the act's pool: a short scene and two or three things to do, each saying what it costs and what it gives (LN2015) | Event |
| Wreck | a sunk hull | something sunk long ago; the globe's arm takes what is in it, or leaves it | Treasure |
| Ledge | a ledge with a teacup | rest or a lesson, one or the other (6.3) | Rest site |
| Nettie | her patched craft | Nettie's hatch (6.3) | Merchant |
| Boss | the boss, drawn at the bottom of the sheet | the act's boss | Boss |

**The colour of a fight (L23).** Every Fight and Hard fight is painted in the colour of the water its creatures live in
and call from. A deck strong against swarms takes the Drift gullies; one that beats ambushers takes the Murk. Whether
a fight's colour changes its rules is T3's; the story promises only that the paint is true.

**How the globe moves.** Down, one stop at a time, never back up. Where the canyon branches the player picks a gully,
and Jowan traces the way taken down the chart with a lit finger, so it glows behind him. The gullies he did not take
dim on the chart, because the globe cannot climb back to them: it only goes up by dropping its ballast, once, at the
end. Nobody says this; the chart shows it.

**Where the spine sits.** Every gully of a canyon meets the others twice before the act's boss, because that is how a
canyon runs: at a confluence in the middle (row 6), and at a last narrows (row 10). The act's midpoint and late scene
play there. Then a row of ledges (row 11), then the boss (row 12). The bible's `day` is the row.

### 6.2 The shape of an act

How many rows, and how many of each kind, are A1's numbers. The story asks for this shape and says why.

| Row | What is there | Why |
|---|---|---|
| 0 | The globe, and the chart unrolled | Nothing is chosen until there is a chart to choose on |
| 0.75 | Act 1 only: *Seen Off*, the opening choice | The reference's run-start choice, before the first fight |
| 1 | One fight, the act's cold open, dealt from a small set | The first fight is on every route |
| 2 to 5 | Stops of every kind on branching gullies; no Hard fight, Ledge or Nettie on rows 2 and 3 | The reference keeps elites off its first floors while the deck is a starter's; a rest is no use before anything is hurt |
| 6 | The confluence: the midpoint | Every route reads the story in the same order |
| 7 to 9 | Stops of every kind on branching gullies | |
| 10 | The last narrows: the late scene | As row 6 |
| 11 | Ledges | So that the player meets the boss rested or with a call made better: the choice the boss tests |
| 12 | The boss | |

The story holds a shorter act if a Magic fight runs long (Q-kin-8): the spine needs only rows 0, 1, 6, 10, 11 and 12,
and the pool's pieces stand on any row from the lowest they name.

### 6.3 The services, as stops on every act's chart (B5.14-office)

Every service is a stop on the chart, taken in place of another stop, and offered the same way in every act.

| Service | Who | On the chart | What it is |
|---|---|---|---|
| Ledge | Gran | a Ledge | The globe settles on a quiet ledge, and Gran puts the kettle on the little stove. Either Jowan sleeps against the glass (heal), or Gran shows him a better way to make one of his calls (upgrade one card, shown before and after, cancellable). One or the other |
| Nettie | Nettie | a Nettie stop | Her patched craft bumps alongside and docks its hatch to the globe's. She sells calls she has picked up and salvage; she charges nothing for looking; and once a stop she takes a call Jowan would rather forget, for brass (card removal) |
| Wreck | Jowan | a Wreck | Jowan works the globe's arm into the hull, and whatever it brings out is his, to keep or leave |

Gran's line at a Ledge, one an act: Act 1, "Kettle's on. Sleep, or come here and I'll show you something." Act 2, "Tea.
Your hands are shaking, and it isn't the cold." Act 3, "Last ledge before the Well. Drink it while it's hot."
Nettie's line at her hatch, one an act: Act 1, "Look all you like, love. Looking's free." Act 2, "Prices go up the
deeper I have to come for it." Act 3, "Last chance. I'm not going any nearer that lamp of his."

### 6.4 What the player carries, and what can be lost

- **Carried between fights.** Jowan's strength, the run's health (what the fight calls it is T3's, Q-house-13). The
  deck: Jowan's calls, from a starter of the calls he already knows (LN2004) and the basic draughts of the deep he
  can always make (LN2005), which the button balances (LN2006; T3). Brass: Trigg's hooks and swivels, pulled from
  what Jowan frees or picked up where Trigg dropped them, and the only money Nettie takes. Salvage, the relics: things
  from wrecks and from Nettie, each hung inside the globe where it is seen (a ship's compass, a coil of good line, a
  glass float, Gran's spare kettle). In Act 3, the freed (7.4). Gran's chart, with Jowan's glowing track down it.
- **What can be lost.** Strength, and the run when it is gone: Gran pulls the ballast lever and the globe goes up with
  its light out (section 8, the loss). Nothing else is ever lost: nobody aboard, no salvage, no freed creature.

### 6.5 The reference, read for its reasons, and how this differs (L5, L80)

The reference shows the whole act so that a route is planned, and each room is a risk weighed against its reward
(beast's synthesis 6.6 reads its makers on it). Its rest is a room taken in place of another, rest or a better card,
never both, so health is spent and bought back by choices. Gran's chart keeps all of that and adds one thing, the colour
of each fight's water, so the plan can suit the deck (L23).

| | The reference's map | Gran's chart |
|---|---|---|
| What it is | an abstract tower of rooms | the callers' chart of the canyon, a section, hanging inside the glass |
| Which way it reads | bottom to top, going up | top to bottom, going down |
| What is seen | the whole act and every room's kind | the whole act, every stop's kind, the colour of each fight's water, and Trigg's stakes |
| How you move | up one room at a time, never back | down one stop at a time, never back: the globe only rises once |
| What a choice costs | the rooms not taken | the gullies not taken, and whatever Trigg staked in them stays on his line |
| Rest and shop | rooms on the map | a Ledge and Nettie's hatch |
| What it becomes | the path you took | Jowan's glowing track down three lengths of sailcloth |

## 7. The spine, the pool, and three runs

The spine is what every run sees, act by act (L15). The pool sits round it in the chart's stops, and Act 1's is the
largest (17, 14, 12). Every piece has a way in and a way out (L111): the way in is said as the stop comes up, by
whoever in the globe sees it first or by someone at the stop; the way out as the globe drops past it. A pool piece
names only people the spine has brought in by its row, or brings them in itself. Every optional step pays something at
once, and every way out is true whether the step was taken or not (B5.14-optional-pays, B5.14-pieces). Every Unknown
offers two or three things to do, each saying what it costs and what it gives, and none simply hands over a card
(LN2015); what each gives is A1's to number, from the kinds named. Each act links pairs as follow-ups (L14), and a
follow-up is dealt only on a run that played the piece it follows, so *Her Mother* never meets a run that saw the
viperfish instead.

**Row** is the chart's row (6.2); a pool piece's row is the lowest it can stand on. **Kind** is the chart's key word,
and for a fight the colour of its water.

**What an optional step pays** (B5.14-optional-list). Brass: Jowan pulls one of Trigg's hooks out of something on its
way off. A little healing: Gran's tea, or a quiet minute. A card pick: Jowan watches how something makes its light
and learns a new call from it (one of three, or none). A tip: Gran or Nettie points out one of Trigg's stakes just
ahead, which pays more if it is taken next and is gone if it is not. A piece: something Jowan frees follows the globe
down to Act 3 (7.4).

### 7.1 Act 1, *The Dim*

| Slot | Row | Scene | What it shows and says |
|---|---|---|---|
| intro | 0 | *The Light in Our Hands* | Section 8 |
| call | 0.5 | *The Quay* | Dusk on the town's quay. A long white craft moored alongside with TRIGG in gold on its side and two brass reels as big as cottages on its back; a thin boy on its deck coiling line; a big sunburnt man in a white coat and cap on the quay, facing an old woman in a red scarf; a young man beside her; behind them, the town's glass globe in its iron cradle at the end of the quay. Trigg: "Evening, Kerensa. I've landed the biggest of everything in every sea. There's one thing left, and you told me where it lives." Gran: "I told a boy who wanted to be a caller, Ambrose. I never told a fisherman." Trigg: "Same boy. Tobin, cast off. We're going down tonight." (His craft slides under the harbour water with every lamp lit.) Gran: "My hands won't call the Neighbour that deep any more, Jowan. Yours will. Get in." |
| office | 0.75 | *Seen Off* | The globe on its cradle with its hatch open; the whole town on the quay holding things up to it; in the harbour, a patched craft of welded tanks and glass floats sinking after Trigg's lights. Nettie, from her hatch: "If he's going down, I'm going down under him. Whatever he drops is mine." Gran: "That's Nettie. Wherever something's sinking, she's underneath it." Gran: "Take one thing, Jowan. There's no room for the rest." (three things held up to the hatch: the opening choice, some with a cost; A1 sets what each does: the baker's flask of tea, the net-mender's coil of good line, the children's jar of glowing water) |
| cold open, one of 3 | 1 | *Hatchetfish* / *Krill* / *A Swordfish* | Below |
| midpoint | 6 | *The Rise* | Where the canyon's gullies meet. Millions of small lights pouring up past the globe like snow falling upward: lanternfish, krill, small squid; among them, bigger shapes following; far below, one thin bright line running straight down through it all. Way in, Gran: "Here comes the rise. Every night half the sea comes up to eat, and everything that eats them comes up behind." The fight is the hunters behind the rise. After it, Jowan: "Did you call all those?" Gran: "Nobody calls the rise. They come up because they want to. You don't pull them up, Jowan. You ask, and they come if they like." Jowan: "There's a line going straight down through them." Gran: "That's his. He's below us." Way out, Gran: "They've all gone up past us. Follow the line." |
| late | 10 | *The Narrows* | The canyon pinched to a narrow gap. Across it, a silver ribbon of a fish as long as three rowing boats, with a red crest, thrashing; a brass hook in its jaw and a line running from it down into the dark; small fish tangled in the slack. Gran: "That's the oarfish that comes up to the harbour mouth every spring. He's staked it across the Narrows on a short line, so nothing can get past." Jowan: "We can't cut it loose with it thrashing like that." Gran: "No. You'll have to tire it out first." The fight is what is tangled in the slack. Way out, Gran: "Every time it pulls, the hook goes in deeper." |
| ledge | 11 | a Ledge | 6.3 |
| boss | 12 | *The Oarfish* | The oarfish turned on its line to face the globe, crest up, the hook in its jaw, the line taut into the dark below. Jowan: "It doesn't know we're trying to help." Gran: "It knows it hurts. Tire it out, and then we'll cut it free." Way out: the oarfish lying still in the water; the globe's arm cutting the line; the brass hook in the arm's claw; the oarfish rising away toward the faint light above, rippling. Gran: "There it goes, back up to the harbour mouth." Jowan: "I've still got his hook." |
| cutscene | 13 | *His Voice in the Water* | Section 8 |

**The cold opens** (a run sees one).

| Scene | Kind | Way in | Way out |
|---|---|---|---|
| *Hatchetfish* | Fight, Glow | Gran: "Hatchetfish. They hide by lighting their bellies to match the light from above, and ours is coming from the wrong way." | Jowan: "They've gone back to hiding in the light." |
| *Krill* | Fight, Drift | Gran: "That's krill coming up for the night, millions of them, and every one thinks we're in the way." | Jowan: "They've gone on up. They didn't even slow down." |
| *A Swordfish* | Fight, Murk | Gran: "A swordfish, down from the top to hunt, and it's taken a fancy to our light." | Gran: "It's gone back up. They never stay down here long." |

**Pool** (17).

| Piece | Row | Kind | Way in | Way out | Optional step, and its pay |
|---|---|---|---|---|---|
| *Lanternfish* | 2 | Fight, Glow | Gran: "Lanternfish. There are more of them in the sea than you could count, and every one of them comes to a light." | Jowan: "They've gone up with the others." | Watch how they flash to each other: a card pick |
| *Comb Jellies* | 2 | Fight, Drift | Jowan: "What are those? They're all running with rainbows." Gran: "Comb jellies. The rainbows are our light, catching on their combs." | Gran: "They've drifted off. They never mean to go anywhere." | Let one drift right up to the glass: a little healing |
| *The Pilot Boat* | 2 | Wreck | Gran: "That's the old pilot boat. It went down in a storm when I was a girl, and nobody ever came for it." | Jowan: "The arm's got hold of something." | |
| *A Line Going Down* | 2 | Unknown | One of Trigg's long lines running down past the globe, with a little shoal of hatchetfish hooked along it, flashing. Gran: "He's set a line to see what bites. Those little ones are only in the way." Cut them free: the line whips the glass (lose a little strength), and the shoal follows the globe (a piece). Follow the line down a way: a tip. Leave it | Jowan: "The line's still singing behind us." | |
| *Firefly Squid* | 3 | Fight, Glow | Gran: "Firefly squid, the whole cloud of them, and they're all flashing at us at once." | Jowan: "They've stopped flashing. I think they've decided we're not worth it." | Flash back at them the way they do it: a card pick |
| *Salps* | 3 | Fight, Drift | Gran: "That's a salp chain. Every one of them is its own animal, and they swim together like a rope." Jowan: "It's as long as the harbour wall." | Gran: "It's swum on. It wraps itself round anything that stops." | Let the chain pass under the globe without touching it: a little healing |
| *A Glass Float* | 3 | Unknown | A green glass fishing float from the town, drifting down with a torn scrap of net. Gran: "That's one of ours. It's broken off somebody's net." Take it aboard and hang it in the globe (salvage, and Gran says it's lucky). Fill it with your light and let it go, so the next caller down finds it (lose a little strength, upgrade a card) | Gran: "Somebody'll be glad of that." | |
| *Shrimp That Spit Light* | 4 | Fight, Glow | Gran: "Those shrimp spit a cloud of light when they're frightened, so whatever's after them can't see. Keep your eyes off it." | Jowan: "I can still see spots." | Keep your eyes shut through the first cloud: brass, from a hook in one's tail |
| *Nettie's Box of Hooks* | 4 | Unknown | Nettie's patched craft bumps against the glass. Nettie: "I've got a box of his hooks I picked up on the way down. Buy them back off me, and he can't use them on anything else." Buy the box (lose brass, and the next of Trigg's stakes on the chart is gone). Sell her what Jowan's pulled out so far (gain brass, lose a salvage). Wave her off | Nettie: "Suit yourself, love. I'll be underneath you." | |
| *A Swordfish on a Line* | 5 | Hard fight, Murk | Gran: "He's staked a swordfish across our way on a short line. It'll go for anything that comes near." | Gran: "There it goes, with the hook out of its mouth." | |
| *A Bigeye* | 5 | Fight, Murk | Gran: "That's a bigeye tuna, down after the squid. It thinks we're one." | Jowan: "It's gone back up. I'm a bit insulted." | Pull the hook out of its lip as it turns: brass |
| *The Rest of the Shoal* | 7, follows *Lanternfish* | Fight, Glow | Jowan: "It's the lanternfish again, and they've brought everyone." | Gran: "That's the last of them up. Now it's dark." | Watch them all flash at once: a card pick |
| *A Sixgill on a Line* | 7 | Hard fight, Murk | Gran: "There's a sixgill shark on a line in that side gully. He's staked it there like a dog at a gate." | Jowan: "It's off the line. It's not in any hurry, is it?" | |
| *The Callers' Ring* | 7 | Unknown | A ring of glowing paint on the canyon wall. Gran: "Callers left that. Every one of us who ever came this far down put a hand to it." Put your hand to it (upgrade a card). Stay a while and read the old marks round it with Gran (a little healing, and a tip). | Gran: "Your hand's on it now too." | |
| *The Whole Bay* | 8, follows *Firefly Squid* | Fight, Glow | Gran: "The firefly squid are back, and they've brought the rest of the bay." | Jowan: "They've gone. My eyes hurt." | Flash back at all of them at once: a card pick |
| *A Curtain of Hooks* | 8 | Unknown | One of Trigg's lines strung across a gully, with hooks hanging off it like a bead curtain. Gran: "He's hung that so nothing big follows him through." Cut straight through it (lose some strength, gain a lot of brass). Pick the hooks off one by one (gain a little brass, and a little healing while you're at it). | Jowan: "That's his curtain down." | |
| *Siphonophore* | 9 | Fight, Drift | Jowan: "Is that one animal?" Gran: "It's hundreds, all holding on to each other, and every one of them stings." | Gran: "It's drifted off down the canyon. We'll likely see its cousins." | Count how long it is as it goes: a tip |

Nobody but Gran, Jowan and Nettie speaks in Act 1's pool, and Nettie only at her own stop. No piece below row 10 names
the oarfish; it comes in at *The Narrows*. A Hard fight on rows 2 and 3 is barred by 6.2, so the first stake stands at
row 5.

### 7.2 Act 2, *Midnight*

| Slot | Row | Scene | What it shows and says |
|---|---|---|---|
| cutscene | 0 | *No Sun* | Section 8 |
| call | 0.5 | *The Net* | The globe looking down into the lower canyon. Far below, a net the size of the harbour dragged along the canyon floor by Trigg's white craft, glowing from inside with everything it has caught; at its mouth a boy in a heavy diving suit clinging to the net's rim with his hands lit, and fish swimming toward his light into the net. Jowan: "There's someone on the net, and his hands are lit." Gran: "That's the boy, Tobin. Ambrose can't call a thing, so he makes the boy call them into the net." Jowan: "What does he want with all those?" Gran: "Bait. You need a great deal of bait for something the size of the Neighbour." |
| cold open, one of 2 | 1 | *Anglerfish* / *Viperfish* | Below |
| midpoint | 6 | *Tobin* | A wide bend where the gullies meet. On a ledge just outside the glass, Tobin in his heavy suit, his hands lit, his face close behind his faceplate; far off behind him, the net. Way in, Tobin, through his suit's horn: "You're from her town. The Captain says you can call anything." Jowan: "I can't call anything. I can ask." The fight is what comes to both their lights. After it, Tobin: "He says it doesn't hurt them if you're quick." Jowan: "Does it?" Tobin: "I don't watch that part." Way out, Tobin: "He'll be wondering where I've got to." (He goes back down to the net.) |
| late | 10 | *Cut Loose* | The net drifting down the canyon on its own, no craft pulling it, its cut tow-ropes trailing; everything inside it flashing in a panic; near its mouth, Tobin's small light caught in the mesh, flashing in a pattern; far below, Trigg's lamps dropping away fast. Gran, reading Tobin's hands: "That's Tobin. He says the Captain cut the net loose to go down faster, with him still on it." Jowan: "It's going all the way to the bottom." Gran: "With everything in it." The fight is what is swarming the net's edge for an easy meal. Way out, Jowan: "It's still sinking, and it's catching more as it goes." |
| ledge | 11 | a Ledge | 6.3 |
| boss | 12 | *The Ghost Net* | The net filling the canyon, a bag as big as the harbour, sinking; the animals caught in it all lighting up at once; Tobin's light near the mouth; hunters outside tearing at the mesh. Gran: "A net like that keeps catching till it hits the bottom, and nothing in it ever comes out." Jowan: "Then we open it." Way out: the net torn open and a cloud of lights pouring out of it, up and away; Tobin swimming for the globe's hatch. Tobin: "I can't go back to him." Gran: "Nobody's asking you to. Come in and get dry." |
| cutscene | 13 | *He Didn't Look* | Section 8 |

**The cold opens** (a run sees one).

| Scene | Kind | Way in | Way out |
|---|---|---|---|
| *Anglerfish* | Fight, Murk | Gran: "See that little light bobbing out there on its own? There's a mouth behind it." | Jowan: "It's put its light out. I can't see where it went." |
| *Viperfish* | Fight, Murk | Gran: "Viperfish. Its teeth are too long to fit inside its own mouth." | Jowan: "It's gone. I'd rather not see it again." |

**Pool** (14).

| Piece | Row | Kind | Way in | Way out | Optional step, and its pay |
|---|---|---|---|---|---|
| *The Sunk Trawler* | 2 | Wreck | Gran: "That's a trawler that went down before my time, and it's still full of nets." | Jowan: "The arm's brought something up, and only a bit of net with it." | |
| *A Red Light* | 2 | Unknown | A single red light hanging in the dark. Gran: "Do you see that red one? Nothing down here can see red except the fish making it. It's how it hunts without being seen." Make your own hands red and answer it (upgrade a Glow card, lose a little strength). Follow it and see what it's found (a tip). Leave it be | Gran: "It's gone dark. It knows we saw it." | |
| *Gulper Eel* | 2 | Fight, Murk | Gran: "That's a gulper eel. It's nearly all mouth." | Jowan: "It's swallowed something else instead. I don't want to know what." | Get it to swallow one of Trigg's dropped floats instead of us: brass |
| *Vampire Squid* | 3 | Fight, Glow | Jowan: "That's a vampire squid!" Gran: "Don't let the name fool you. It eats snow. It's only frightened, so it's throwing light at us." | Gran: "It's wrapped itself up in its cloak and gone. Poor thing." | Put your light out until it calms down: a little healing |
| *Nettie Comes Alongside* | 3 | Unknown | Nettie docks alongside. Nettie: "I've had a look at that net of his. He's never going to haul it up with all that in it." Sell her a call you'd rather forget (remove a card, gain brass). Buy the chart she's taken off one of his wrecks (lose brass, and a tip for each act left). Wave her off | Nettie: "I'll be underneath you, love." | |
| *Atolla* | 4 | Fight, Glow | Gran: "That jelly lights up like a wheel when something grabs it, so a bigger thing comes and eats whatever grabbed it." Jowan: "So we don't grab it." Gran: "Something already has." | Gran: "Whatever it called has gone back down." | Keep everything off it till its light stops: a tip |
| *Barreleye* | 4 | Fight, Murk | Jowan: "There's a fish looking at me through the top of its own head." Gran: "Barreleye. Its head's clear as glass, and it doesn't like being looked back at." | Jowan: "It's gone. I still feel looked at." | Hold still and let it look: a card pick |
| *The Old Corals* | 4 | Unknown | A garden of pale corals and glass sponges on the canyon wall. Gran: "Those corals were old when the town was built." Settle down among them for a while (a little healing). Break off a branch to sell to Nettie (gain brass, lose a little strength: Gran doesn't speak to Jowan for an hour, and he doesn't sleep). | Gran: "Leave them be now." | |
| *A Sleeper Shark on a Line* | 5 | Hard fight, Murk | Gran: "He's staked a sleeper shark in the bend. They're older than I am and slower than I am, and they'll eat anything at all." | Jowan: "It's off the line." Gran: "Look at it go. Slowly, like everything else it does." | |
| *Pyrosomes* | 7 | Fight, Drift | Gran: "Pyrosomes. Every one's a tube made of hundreds of little animals, and they all light up together when you touch them." | Jowan: "They're still glowing where we brushed them." | Brush them all as you pass: a card pick |
| *A Frilled Shark on a Line* | 7 | Hard fight, Murk | Gran: "That's a frilled shark on his line. Hardly anybody's ever seen one alive." | Gran: "It's off his line and gone, quick as you like." | |
| *Her Mother* | 8, follows *Anglerfish* | Fight, Murk | Gran: "That anglerfish we met was a small one. This is her mother." Jowan: "Is that a little one stuck to her side?" Gran: "That's her husband. He lives there." | Jowan: "She's gone, and she's taken her husband with her." | Ask her husband nicely to let go: a tip |
| *It's Snowing* | 8 | Unknown | The water thick with falling white flakes, settling on the glass. Gran: "Marine snow. Everything that dies up top ends up drifting down here eventually." Sit still and let it settle (a little healing, and the next fight starts with less light: T3 sets what that means). Light up and push on through (a tip). | Jowan: "We're covered in it." | |
| *His Bait Line* | 9 | Unknown | One of Trigg's lines with a hundred baited hooks hanging off it, every one with a dead fish on it. Gran: "He's practising." Strip the bait off so nothing else gets hooked (lose a little strength; a piece if the globe has room: the small hunters that were circling it follow). Take the hooks (brass). | Gran: "That's one line he won't be using." | |

Tobin speaks only at *Tobin* and after Act 2's boss; between the midpoint's close and the boss's close he is away on
Trigg's craft and then in the net, and no piece gives him a line. *Cut Loose* has him only signalling, read aloud by
Gran.

### 7.3 Act 3, *The Floor*

| Slot | Row | Scene | What it shows and says |
|---|---|---|---|
| cutscene | 0 | *Out onto the Plain* | Section 8 |
| call | 0.5 | *It Followed Us Down* | The globe on the pale plain. Out of the dark above, the oarfish from the Narrows comes down to swim alongside, its jaw healed, the hook gone; behind it, whatever else this run set free (7.4). Tobin, in the globe in Gran's scarf: "That's the fish from the Narrows. It's followed you all the way down." Gran: "You cut it loose. It remembers." Jowan: "Stay with us. We're going to the Well." |
| cold open, one of 2 | 1 | *Sea Pigs* / *A Giant Isopod* | Below |
| midpoint | 6 | *Where Everything Ends Up* | The floor where the canyon's mouth spreads out: a field of things that sank, half buried in pale mud: anchors, crates, a ship's wheel, a fishing boat on its side; and Nettie's patched craft with its arm in the boat. Way in, Nettie: "Everything that sinks in this canyon ends up on the bottom, love. I just get to it first." The fight is what lives in the wrecks. After it, Nettie: "Your captain's lines are staked all over this plain. He isn't taking any chances." Gran: "He never did." Way out, Nettie: "Go on. If he drops anything good, it's mine." |
| late | 10 | *The Lip of the Well* | The edge of the Well, a cliff dropping into the dark; Trigg's white craft hanging out over it, a hard white lamp under it flashing Gran's call; dozens of baited lines hanging down into the Well; far down, two great round lights, nearer now. Gran: "Jowan, when it comes up it'll be looking for my light. Give it yours instead." Jowan: "What if it doesn't know mine?" Gran: "Then it'll learn. But if it takes one of those hooks, he'll haul it up into the air, and nothing from down here lives up there." The fight is what the lamp has brought up besides. Way out, Tobin: "He's seen us. He's winding in the slack." |
| ledge | 11 | a Ledge | 6.3 |
| boss | 12 | *Captain Trigg* | Trigg's white craft over the Well, both reels out and singing; Trigg at its big front window; his lamp flashing; under it, the Neighbour's eyes rising, ringed with light; around the globe, this run's freed (7.4). Trigg: "You're too late, Kerensa. It's coming up to say hello." Gran: "It's coming up because it thinks it's me, Ambrose." Jowan: "Nobody's landing the Neighbour. Not while I've got a light." Its close is the ending's first picture (section 8) |
| ending | 13 | *It Answered* | Section 8 |

**The cold opens** (a run sees one).

| Scene | Kind | Way in | Way out |
|---|---|---|---|
| *Sea Pigs* | Fight, Murk | Gran: "Sea pigs. They're harmless. It's what follows them about that isn't." | Jowan: "The pigs are still eating. They never even looked up." |
| *A Giant Isopod* | Fight, Murk | Tobin: "That's a woodlouse the size of a cat." Gran: "And it's been waiting a long time for something to land." | Tobin: "It's gone back under the mud." |

**Pool** (12).

| Piece | Row | Kind | Way in | Way out | Optional step, and its pay |
|---|---|---|---|---|---|
| *Tripod Fish* | 2 | Unknown | A row of fish standing on three long fins like stilts, all facing the same way. Gran: "Tripod fish. They stand there and wait for supper to drift into their mouths." Stand still beside them and wait too (a little healing). Let Tobin light his hands and see if they come to him (upgrade a card, and Tobin smiles for the first time). | Tobin: "They didn't move. I don't think they ever move." | |
| *The Brine Lake* | 2 | Unknown | A lake on the sea floor, with a shore and slow waves of its own. Gran: "It's water so salty it sinks under the sea. Anything that swims into it dies." Skirt the shore. Reach in with the arm for what's lying in it (salvage, lose some strength when the arm comes back stinging). | Jowan: "There's a lake at the bottom of the sea, and nobody up top will believe me." | |
| *Yeti Crabs* | 3 | Fight, Vent | Gran: "Those crabs grow their dinner on their own hairy arms, and they think we've come for it." | Tobin: "They've gone back to waving their arms at the vent." | Leave their dinner alone: a little healing |
| *Tube Worms* | 3 | Fight, Vent | Tobin: "Those worms are taller than I am." Gran: "They've no mouth and no stomach, and they still don't want us here." | Gran: "They've pulled back into their tubes." | Watch them come back out: a card pick |
| *A Ship on the Plain* | 4 | Wreck | Gran: "A cargo ship, sitting upright on the bottom like it's still at sea. It's been snowing on it for a hundred years." | Jowan: "The arm's got something out from under the snow." | |
| *Scaly-Foot Snails* | 4 | Fight, Vent | Gran: "Those snails make their shells out of iron. Mind the glass." | Jowan: "They've scraped the glass, but it's held." Gran: "It always will." | Pry one of Trigg's hooks off a shell: brass |
| *The Bait* | 5 | Hard fight, Vent | Tobin: "He's hung a giant squid out on the plain for bait. It's still alive." Gran: "Then it's still angry." | Tobin: "It's loose." Gran: "And I'd say it's had enough of hooks for one night." | |
| *Hagfish* | 7 | Fight, Murk | Gran: "Hagfish. Whatever you do, don't let them slime the glass." | Jowan: "They've slimed the glass." Gran: "Of course they have." | Wipe the glass with the arm before it sets: brass, from a hook in the slime |
| *Nettie's Last Trade* | 7 | Unknown | Nettie docks one last time. Nettie: "I'm turning back here. I'm not going anywhere near that lamp of his." Sell her everything of his you've got (gain brass, lose every salvage of Trigg's). Give her Gran's spare kettle for the long trip up (lose a salvage, a little healing, and a tip: she tells you where his last stake is). | Nettie: "Mind yourselves, Kerensa." | |
| *A Smoking Chimney* | 7 | Fight, Vent | Gran: "That chimney's pouring out water hot enough to melt lead, and everything that lives round it likes it that way." | Tobin: "We're past it. The glass is still warm." | Warm your hands on the glass: a little healing |
| *A Line into the Well* | 8 | Hard fight, Drift | Tobin: "He's run a long line down the wall of the Well, and there are little pale fish on every hook." Gran: "Snailfish. Nothing lives deeper. And look what's come to eat them." The fight is a swarm of sand hoppers on the line. | Jowan: "They're off. They're the palest fish I've ever seen." | |
| *Sand Hoppers* | 9, follows *A Line into the Well* | Fight, Drift | Gran: "Those sand hoppers are back, and there are thousands more of them." | Tobin: "There's nothing left of his bait." | Let them strip one of Trigg's lines clean: a tip |

Tobin speaks in Act 3's pool from row 1, after he came aboard at Act 2's close. Nettie's last stop is at row 7 so that
she turns back before *The Lip of the Well* and never stands near the lamp.

### 7.4 The freed: what a run set loose, at Trigg's fight (default 6)

The owner's ritual in the first game, made this story's own: the creatures Jowan cuts free remember, and follow the
globe down. At Trigg's fight they are round the globe, and whoever a run freed reads as the one that was always
coming.

- **The kinds.** A giant (something big: the sixgill, the sleeper shark, the giant squid), a hunter (something fast:
  the swordfish, the frilled shark, the hunters off the bait line), a shoal (many small: the hatchetfish, the
  snailfish).
- **The fixed piece, every run.** The oarfish (a giant), in *It Followed Us Down* (Act 3's call), freed at Act 1's boss.
- **Finds.** The Hard fights *A Swordfish on a Line* (hunter), *A Sixgill on a Line* (giant), *A Sleeper Shark on a
  Line* (giant), *A Frilled Shark on a Line* (hunter), *The Bait* (giant) and *A Line into the Well* (shoal). An
  elite's creature joins whenever the kit has room, whatever its kind.
- **Carried.** From *A Line Going Down* (Act 1: the hatchetfish, a shoal) and *His Bait Line* (Act 2: the small
  hunters, a hunter), when their step is taken; each joins only if the kit lacks that kind and has room.
- **Cap and floor.** At most three besides the oarfish. If a run reaches Trigg with fewer than two besides the oarfish,
  the animals Jowan let out of the Ghost Net, which every run freed, fill the empty places up to two (a shoal). So
  Trigg is always fought with three or four of the freed round the globe.
- **What it shows.** The boss scene's picture and the ending's first picture draw this run's freed, and no other. They
  are drawn as the creatures themselves, never as a count out of a set (LN2016). Whether each does anything in the
  fight is T3's; the story promises only that it is seen.

### 7.5 No genre turn

The story is a deep-sea adventure from its first picture to its last, and nothing in it turns genre or tone; defaults
2 and 7 are not taken. What it has instead is one setup and payoff, said once by each speaker (default 12's refrains):
Gran in Act 1, "You don't pull them up, Jowan. You ask, and they come if they like."; Trigg in the ending, "Thirty
years I've tried to make my hands do that."; and Jowan's last line, "I asked."

### 7.6 Three runs, as players would tell them

**A first run, Regular, won.** "I picked the jar of glowing water on the quay because the kids gave it to me. I kept to
the Drift gullies because my deck was all little swarming things, and I got a box of the fisherman's hooks off the
salvage lady so there was one less of his staked fish on the map. The giant ribbon fish at the end of the first part
nearly had me. In the dark part I met his deckhand, who seemed nice, and then the fisherman cut a whole net loose with
the kid still in it. I tore it open and the kid came in with us. At the bottom the fisherman was hanging over this
trench flashing a lamp, and this enormous squid was coming up to it. I had the ribbon fish and a sixgill shark with me
because I'd freed them earlier, and a cloud of the little fish out of the net. When I beat him the squid came right up to the glass and looked at me, and then it lit
its eyes."

**A hard-fight run, Hard, won.** "I took every hooked creature on the chart. Swordfish, sixgill, the sleeper shark,
which took forever. I skipped the frilled shark because I needed the rest. By the bottom I already had three of them following me,
so when I freed the giant squid he'd hung out for bait, it just swam off. Trigg's fight was me, the ribbon fish and
those three against him and his hooks."

**A run that lost.** "I died in the dark part. I kept taking the Murk fights, the ones that jump you, with a deck that
couldn't block anything big. My gran pulled the lever and we just floated up with the lights out, and you could hear his reels
singing down below. She said we'd go down again tomorrow night, and I started again."

## 8. The intro, the seams, the ending and the loss

**The intro: three pictures** (L109). The captions are Jowan's, in his own voice, telling it as he would to someone
across a table. The call (*The Quay*) follows the third, then *Seen Off*, then the chart and the first fight. No
picture has painted words except TRIGG in gold on the side of his craft. Each picture is a scene built in code (LN2033,
LN2035), not a painted file.

1. Dusk at the end of a stone quay below a cliff town of white houses with lamp-yellow windows. An old woman in a red
   scarf and a young man, side by side, holding their hands out over the water, both hands glowing a pale green-gold.
   Far down in the dark green water below, two great round lights, each ringed with small ones, lighting up in
   answer. Caption: "In our town, some of us are born with light in our hands. When Gran calls down into the deep, the
   Neighbour answers."
2. The harbour mouth, the next evening: a long white craft with TRIGG in gold letters and two brass reels as big as
   cottages coming in under its own lamps; the whole town crowding the quay to see; a big man in a white coat waving
   from its deck; the old woman at the back of the crowd, not waving. Caption: "Then the most famous fisherman alive
   sailed into our harbour, with reels on his craft as big as houses."
3. The end of the quay at nightfall: the town's glass globe in its iron cradle, its hatch open; the old woman with her
   hand on the hatch; the young man beside her; the big man in white walking along the quay toward them, smiling, his
   hand out. Caption: "He'd come to catch the Neighbour."

**Each seam** plays in this order, as the shell plays it: the boss's close, the rewards, a closing cutscene, a heal (full
on Regular, near-full on Hard; A6 sets the share), an act card, an opening cutscene, then the next act's call in the
globe, then the chart. No fight comes before the call (B5.14-seams). The heal plays over one picture with no words: the
globe resting on a ledge in the dark, Gran pouring tea, Jowan asleep against the glass. Each cutscene is one picture
with a few short lines under it; the Words column counts them.

| Cutscene | The picture | The lines | Words |
|---|---|---|---|
| Act 1's close, *His Voice in the Water* | The globe at the top of the canyon's first great drop; the oarfish rising past it toward the faint light above; far below, Trigg's white craft and the lamps along its keel, going down | Trigg, his voice booming up through the water from his craft's horn: "That was a fine fish, Kerensa. I'd have let it go myself in the morning." Gran: "You've never let anything go in your life, Ambrose." Trigg: "I'll see you at the bottom." Then his lamps drop away into the dark | 30 |
| Act card | | *Act Two: Midnight* | 3 |
| Act 2's opening, *No Sun* | The globe dropping out of the last grey-green into a dark bottle-green where every light is a living one; far below, a straight row of white lamps, Trigg's, still going down; inside, Gran in her scarf, which looks grey | Gran: "That's the last of the sun gone. Every light from here down is something alive, except Ambrose's lamps." Jowan: "Gran, your scarf's gone grey." Gran: "It's still red. Down here, nothing looks red." | 32 |
| Act 2's close, *He Didn't Look* | Inside the globe, Tobin out of his suit and wrapped in Gran's scarf; outside, the freed lights of the net scattering upward; below, the canyon opening onto a wide pale plain | Tobin: "He cut the net to go down faster. He didn't even look to see who was on it. And he's built a lamp that makes your call." Gran: "I taught him that call on our quay when he was your age." | 40 |
| Act card | | *Act Three: The Floor* | 4 |
| Act 3's opening, *Out onto the Plain* | The globe coming out of the canyon's mouth onto a wide pale plain; far off, the edge of the Well; over it, Trigg's white craft hanging in the dark with a hard white lamp under it, flashing; deep in the Well, two great round lights, rising | Gran: "That's my call. He's making it with a lamp." Jowan: "And the Neighbour's answering it." Gran: "It thinks it's me." | 18 |

Act 1's close names what ended (the fish, freed) and where Trigg is going (the bottom); Act 2's opening says where they
are and names the goal, Trigg's lamps below; Act 2's close names what ended (the net), why Trigg cut it, and what he
will do next (the lamp); Act 3's opening names the goal and shows the Neighbour rising.

**The safe place each act opens on** (the seam's `safe` step) is the globe itself: Act 1's call is on the quay with the
globe at its end, and Acts 2 and 3 open with their call inside the glass. No fight comes before it. The `office` slot
holds Act 1's *Seen Off*, the run's opening choice; the services that are offered the same way in every act are stops
on the chart (6.3).

**The ending, *It Answered*.** Six pictures every won run sees.

1. Trigg's white craft over the Well with its lamp smashed and dark and both reels' lines cut and drifting; this run's
   freed round the globe; Jowan at the glass with his hands lit. No line.
2. Out of the Well comes the Neighbour: pale, bigger than the globe, its eyes as big as cartwheels, right against the
   glass. Gran: "Go on, Jowan. Ask." Jowan lights his hands. The rings of light round the Neighbour's eyes light up,
   one after another. Gran: "It answered you."
3. Trigg at his craft's big front window, watching the Neighbour answer a boy's light. Trigg: "Thirty years I've tried
   to make my hands do that." Gran: "I know, Ambrose." His craft drops its ballast and rises away alone, empty.
4. The Neighbour sinking back down into the Well, its lights going down and down; the freed scattering away over the
   plain, each its own way. Jowan: "I asked."
5. The globe rising up the canyon at dawn, its ballast gone, while the whole night's rise sinks back down past it for
   the day, millions of small lights going the other way; Nettie's patched craft rising beside it. Tobin, his hands
   lit at the glass, and small fish turning to look.
6. The quay the next evening. Jowan alone at the end of it, holding his hands out over the water, lit. Far down in the
   dark, two great round lights answer. Behind him, Gran on a bench with a cup of tea.

Under it: this run's freed, drawn swimming. The end card shows the quay at dusk; no line, no title.

**The loss.** One picture: the globe rising up the canyon with its light out, Gran's hand on the ballast lever, Jowan
slumped against the glass; far below, a faint white lamp and the sound of reels. Gran: "We'll go down again tomorrow
night." Jowan: "I'm going straight back down." Gran: "Tomorrow night. Drink your tea." The next run starts at the
intro. The lines are in the bible's `strings`. Each run is the same night's dive made fresh; death does not move the
story.

## 9. The screen list against the parity tables

Two tables are marked: the reference's fifteen lines, and the research's own table of Magic: The Gathering Arena's
screens, 24 lines, since the theme names that game (research.md 2.1; `parityTables('pelagic')` loads both). The marks
go to `yard/games/pelagic/bible/screens.json` at the synthesis.

### 9.1 The reference's table

| Screen | Mark | How, or why |
|---|---|---|
| Title and character select | changed | One hero, so no character select. The title screen is the quay at dusk with the globe in its cradle and the town's windows lit, the title, and nothing under it. New run, continue, Regular or Hard, the run's seed. No Ascension ladder |
| Neow (run start) | changed | *Seen Off*: the town holds three things up to the globe's hatch, and Jowan takes one; some have a cost |
| Map | changed | Gran's chart (6.1). Every affordance is kept: the whole act seen, every stop's kind before choosing, the boss drawn on the sheet, a key of plain words, drawing on it, opened from any screen. Changed: it reads top to bottom, going down; each fight is painted the colour of its water; Trigg's stakes are drawn as hooks; gullies not taken dim, because the globe only rises once |
| Top bar (every screen) | changed | Strength, brass, salvage, the deck, the chart; from Act 3's call, the freed drawn as the creatures themselves (LN2016). Numbers and icons only. Potions are T3's |
| Combat | changed | Both sides facing across the water, each with its sources and its creatures that stay (LN2028; T3 builds it). The globe and Jowan's creatures on the near side; the foe's across. Intents or a foe's deck are T3's (LN2029). An end-turn button; no timer |
| Card reward | ours | One of three or skip; the offer leans to the deck's colours (LN2008, LN2031; T3); inspect with the upgrade toggle; rarity on the card; a boss offers rares |
| Combat rewards | ours | Brass, salvage, a card reward, each taken or left |
| Rest site | changed | A Ledge: sleep (heal) or Gran's lesson (upgrade one card, before and after shown, cancellable), one or the other |
| Merchant | changed | Nettie's hatch: look and leave free; calls and salvage for brass; one call taken off Jowan's hands a stop, for brass |
| Event (? room) | changed | An Unknown, Gran's eye mark: drawn at random from the act's pool; a short scene and two or three things to do, each saying its cost and gain; none simply hands over a card (LN2015) |
| Treasure | changed | A Wreck: the globe's arm takes what is in it, kept or left |
| Boss relic choice | ours | One of three pieces of Trigg's best tackle off the boss's line or out of his net, or none, after Acts 1 and 2 |
| Deck view | ours | Every call, its upgraded face on a toggle, sorted |
| Death and victory | changed | The loss: the globe rising dark, "Tomorrow night." The win: *It Answered*, then the end card. Under either, the run's freed. No score and no unlocks |
| Run history and compendium | changed | Past runs are lengths of Gran's chart with Jowan's track down them. The compendium is the callers' book: every animal and thing seen in the canyon, drawn as the callers draw |

### 9.2 Magic: The Gathering Arena's table (the research's `parity.json`)

| Screen | Mark | How, or why |
|---|---|---|
| First launch: the tutorial | changed | No separate tutorial games. The first fights of the first run are the lesson, with the game's own help on the table (T7, LN2010, LN2011). No guide character teaches rules: no rule lives in a story line (WORDS rule 5) |
| Color Challenge, starter decks and practice | changed | One starter deck, Jowan's first calls (LN2004). No colour challenge, no mono-colour starters to choose, no practice against a commentator |
| Home | absent | No hub of tabs, quests, news or currencies: the title screen leads straight to the run |
| Play blade: events and queues | absent | Single-player: no queues, no formats to switch |
| Events: entry, record and prizes | changed | The run is the one event: no entry fee; it ends at Trigg or at the loss; no record of wins and losses to a set number |
| Profile | absent | No ranks, avatars, companions or sleeves: no one else sees the player |
| Decks: the deck list | absent | One deck, the run's |
| Collection and crafting | absent | No collection or wildcards: the deck grows by rewards in the run |
| Deck builder | changed | Between fights the deck view adds or removes basic draughts of the deep freely, and the button sets how many of each colour and says why in one line (LN2005, LN2006, LN2030). No collection browser beside it |
| Mulligan: the opening hand | changed | T3 sets the hand and the mulligan for a deck of 15 to 40 (Q-mana-2, Q-mana-7); the story asks only that it reads as Magic's |
| Play screen: battlefield, hand and zones | changed | Both sides facing across the water; zones in Pelagic's own words (T3, Q-owned-7); no companion pet; the field is the act's water, drawn in code (LN2033) |
| Play screen: phase ladder and stops | changed | The game's own list of steps in its own look; none of Arena's icons (magic-1); stops as T3 and T7 set them |
| Play screen: pass button, priority and Full Control | changed | One button that ends the turn or passes, on a phone's reach (LN2009); answers in the foe's turn are T3's (LN2028, research.md 2.1); no Full Control |
| Play screen: the stack and targeting | changed | How a spell waits and what it aims at is shown in Pelagic's own look (T3, Q-magic-2) |
| Play screen: attack and block | changed | Attackers named, blockers chosen, made plain by touch (T3, T7, Q-kin-3) |
| Play screen: paying mana | changed | Paid for the player by default, by hand if wished (T3, T7), with Pelagic's own four marks (5.3) |
| Play screen: timer, the rope and timeouts | absent | No timer of any kind (L75) |
| Game end | changed | A fight's end leads to its rewards; no concession screen, no daily or weekly wins, no XP |
| Draft pick | changed | The card reward after a fight: one of three or skip, leaning to the deck's colours |
| Limited deck building | changed | Basic draughts added freely between fights, and the button with its one line (LN2030); a floor on the deck's size is T3's (Q-growth-6) |
| Store and packs | absent | No store and no bought currency; brass spends only at Nettie's hatch |
| Mastery and achievements | absent | No track, pass or achievements |
| Options: gameplay settings | changed | The settings the fight needs (auto-pay, auto-order) as T7 sets them; no account or social settings |
| Direct Challenge | absent | Single-player: no one to challenge |

## 10. Every proper name, checked

Every proper name and coined word this draft proposes is in 10.1. Each was checked three ways on 2026-12-19:

- against the research's 299 belongs rows (`python3 yard/tools/research/belongs.py check --dir
  docs/yard/pelagic/research docs/yard/pelagic/story/draft-4.md --section "10.1"`), and by reading the rows for the sea,
  Nauctis, the yard's games and the deep's games;
- against Magic's 34,375 card and set titles (`python3 yard/tools/research/titles.py check --dir
  docs/yard/pelagic/research` over every name and every scene title in this draft);
- in five sources by `python3 yard/tools/research/names.py search`, run on a copy of the research folder in this seat's
  scratch, so the research's own `names/searched.json` is not written; the synthesis searches its picks into it.

The owner's own word (`belongs/own.txt`) is his and is used as given: Pelagic.

### 10.1 The names

- **The owner's, used as given:** Pelagic.
- **People:** Jowan; Kerensa, Gran; Captain Ambrose Trigg, Captain Trigg; Tobin; Nettie; the Neighbour.
- **Places:** the Dim; Midnight; the Floor; the Well; the Narrows.
- **Things:** the globe; Gran's chart; the Ghost Net; brass; the freed.
- **The colours:** Glow; Drift; Murk; Vent.
- **The alternative titles:** Deep Calls Deep; The Long Line.

### What the checks found

- **belongs.py and titles.py.** No name in 10.1 is a match string of any belongs row, and none is a Magic card or set
  title. Three names were changed for that reason: Act 2 was first "The Dark", which is a Magic set's title; the
  shop's word was first "Salvage", a Magic card's; and an Act 2 piece was first "Snowfall", also a Magic card's. Act 2
  is *Midnight*, the piece is *It's Snowing*, and salvage stays only as a common noun for what sank, never a name or a
  label (the top bar shows it as the things themselves).
- **names.py, the names changed.** The villain was first "Captain Vell": Marvel's Captain Mar-Vell is too near. The
  salvager was first "Jago": JAGO is a real German research submersible, a real craft in this very sea. The hero was
  first "Jory" (a 1973 film, a novel and a Steam game of that title) and Gran "Loveday" (a Victorian lady detective's
  name, and a Cornish family saga's); Jowan and Kerensa hold no work's title.
- **names.py, the names kept, and why.** "Trigg": a county, a surname, a Perth suburb and a 2018 book called *Trigg*;
  no game and no fisherman. "Captain Trigg": nothing in any source. "Tobin": a given name and surname; *Tobin's Spirit
  Guide* (a Ghostbusters book) and *Tobin's War* (a novel) hold it in a title, neither as a deckhand. "Nettie": a given
  name; a few children's books (*Nettie's Trip South*, *Bringing Nettie Back*). "Jowan" and "Kerensa": Cornish given
  names, held by a few people and by no work. "the Neighbour": a common word; thrillers, a Rilke poem and recordings
  are called "The Neighbour", and no game of the kind. "Ghost Net": the real thing's own name in the fishing trade, a
  2017 film and several recordings; kept as the trade's word. "the Dim", "the Floor", "the Well", "the Narrows": plain
  words that many works use as titles (*The Well* is also a 2021 video game's; *The Narrows* novels by Michael Connelly
  and Ann Petry, and the strait at New York); inside the game they name places, never the game, and none of those
  works is a deep-sea one. The four colours: plain words; *Murk* and *Drift* are also small games' titles, and as
  colour words they name no world. "Deep Calls Deep": nothing found in any source.
- **"The freed" is this draft's working word, never a word on screen.** The search finds it chiefly in books on freed
  slaves, so no screen prints it: the creatures are drawn and need no label. The synthesis names the kit, if it wants a
  name, under the same checks.
- **The sea's own names, nature's and free:** every animal is named by its species' plain name (oarfish, hatchetfish,
  sixgill, snailfish), none by Mothlight's coined names (Velvet Ray, Organ Ray, Choir Gull and the rest, house-38). The
  kraken is never named.
- **Two near ones, kept with a reason.** Act 2's *Midnight* is the sea's own name for that zone, which house-37's
  "instead" calls nature's and free; Mothlight's coast is *Midnight Sound*, a place on a coast, and the match string
  "midnight sound" is not hit. The callers' "call" is a plain verb; Nauctis's "deepcalling" (owned-30) is never used,
  nor any compound of deep and call, which is one more reason *Deep Calls Deep* is not the pick.
- **Kept off.** No Nauctis word (owned-26 to owned-36, owned-38); no title of the deep's works (The Abyss, Under The
  Waves, Sunless Sea, Song of the Deep, Under Pressure; Q-deep-9); "Deep" in no name (Only Skating, Everybody Back In,
  Her Mark); no "Diver" as a name (Her Mark's).

## 11. The owner's rows and late notes, met

| Row | How this draft meets it |
|---|---|
| L5 | The run, map, rewards and services follow the reference's, read for why (6.5); one card pool |
| L13-story | This outline exists before the mechanic; it asks T3 for nothing the fight cannot hold |
| L14 | Premise in three sentences; one spine an act; follow-ups in every act (*Lanternfish*, *Firefly Squid*, *Anglerfish*, *A Line into the Well*) |
| L15 | A fixed spine an act; pools of 17, 14 and 12 |
| L23 | Each fight is painted the colour of its water, so a lopsided deck picks its fights (6.1) |
| L32 | Built on the research, cited by section |
| L75 | No line counts down and nothing fires on an announced turn. Trigg is ahead, but no count is ever kept; the Neighbour rises in pictures, never on a turn the player is told (section 12 asks T3 to keep it so) |
| L80 | The reference's map read for why its makers chose it (6.5) |
| L111 | Every scene has a way in and a way out (section 7) |
| P17 | The report ends with what was done and what is open |
| B5.14-seams | Each seam closes one act and sets up the next, heals full or nearly, and no fight comes before the call (section 8) |
| B5.14-outline | A written outline; a recurring cast with wants, fears and lines (section 4) |
| B5.14-boss-reason | Each boss's reason is said in spine scenes before its fight (3.3) |
| B5.14-pieces | Pool pieces name only who the spine has brought in by their row; Tobin is silent while away; the freed read as meant whoever they are (7.4) |
| B5.14-villain | Built as given: Trigg is behind every boss, by ties every run hears (3.2) |
| B5.14-tease | No genre turn; one setup and payoff (7.5) |
| B5.14-optional-pays, B5.14-optional-list | Every optional step pays brass, a card pick, a tip, a little healing or a piece (7, its key) |
| B5.14-hook | The hook's stakes are the size of the tone (section 1) |
| B5.14-office | Ledges and Nettie's hatch are stops on every act's chart, the same way in each (6.3) |
| B5.14-tone | Section 5.4 |
| B5.27-run-page | Gran's chart, with the way taken glowing, the ways open drawn and the ways shut dimmed (6.1) |
| B5.25-kind | A caller's duel with decks that hold their sources, the last fight against a man with a deck of his own; a deckbuilder's branching run; the deep's descent zone by zone (5.5) |
| B5.26-send-up | No real person, company, craft or product; nothing of Magic's or Nauctis's (5.4, 5.5, 10) |
| B5.17-hook-swept | The title is the owner's and unchanged; the hook lives in `game.json`, the intro, the call, the act cutscenes and the ending, which sections 7 and 8 list |
| LN309 | The title is not changed: *Pelagic* stands, and the two others are alternatives checked, not offered as a change |
| LN2001 | *Pelagic*, the pick (section 2) |
| LN2002 | The run goes down through the sea's real zones, fighting all the way (5.2) |
| LN2015 | Every Unknown is drawn from a pool, offers two or three things to do, and hands over no card (section 7) |
| LN2027 | Pelagic's own four colours, names, marks and creatures; nothing of Magic's names, symbols, colour words or frame (5.3, 10) |
| LN2003 | The story's part: a caller's duel that a Magic player knows on sight, with nothing of Magic's own (5.5) |
| LN2016 | The freed are drawn as the creatures held, never as a count out of a set (7.4, 9.1's top bar) |
| LN2026 | Every name is held to the belongs list, Magic's own included (section 10) |

## 12. Handed to the later stages, by name

### To T3, the mechanic

- The story holds either foe (LN2029). The deep's animals act from patterns a player can read, which suits shown
  intents; Trigg is a man with a deck of his own (his hooked creatures and his tackle), which suits a foe that plays
  the same game. A mixed run, animals by intents and Trigg by a deck, reads as meant too.
- The four colours, Glow, Drift, Murk and Vent (5.3), are a proposal with their meaning; how many a deck holds is T3's.
- Trigg's fight must hold no countdown (L75): the Neighbour rises in the pictures, and no rule fires when it arrives.
- The freed (7.4) are seen at Trigg's fight; whether they act is T3's.
- Each fight's colour on the chart is true to the creatures in it; whether colour changes a fight's rules is T3's.
- The fight's life is Jowan's strength; what it is called on screen is T3's (Q-house-13).
- Nettie takes one call a stop off Jowan's hands, for brass (the reference's removal).

### To T6, the look, built in code (LN2033, LN2037)

- **Jowan**, the hero: a young man in a fisherman's jersey and rolled trousers, bare hands that glow pale green-gold
  when he calls; read by his silhouette as slight, quick, always leaning toward the glass.
- **Gran**: small, stooped, a red scarf, a cardigan, a tea cup; her hands glow faint and yellow when she manages it.
- **Captain Trigg**, the villain: big and broad, a white coat to the knee, a white cap with a gold band; never a
  pirate, never a hook for a hand. His craft: long and white, TRIGG in gold, two brass reels on its back, lamps along
  the keel, and from Act 3 a hard white lamp hung under it.
- **Tobin**: thin, fifteen, in a heavy diving suit with a round faceplate until Act 2's close, then in Gran's scarf.
- **Nettie**: stout, in oilskins, in a craft of welded old tanks lashed with green glass floats, with a long arm.
- **The globe**: a sphere of thick green glass in an iron cradle with ballast hoppers, a small arm, a stove, the chart
  hanging inside. It is never drawn cracked.
- **The Neighbour**: pale, longer than the globe is wide, eyes as big as cartwheels ringed with small lights. Not a
  kraken with a sailing ship in its arms.
- **An enemy of each act**, for a treatment: Act 1, a hatchetfish (a thin silver hatchet shape with a lit belly);
  Act 2, an anglerfish (a round dark body, a rod with a light on its end, teeth); Act 3, a yeti crab (a pale crab with
  hairy arms) or a sea pig (a soft pink body on many little legs).
- **A bystander**: someone on the quay of the intro, or a sea pig on the plain, still eating.
- **The light of each place.** Section 5.2's column. None is led by orange or by black: the darkest act is bottle-green,
  and the floor's light is sulphur-yellow and lime. That leans to the research's directions D (emerald brine) and A
  (lime mat), with B's lamp yellow for the floor's vents (research.md section 6, the directions table); B carries the
  most orange of them, so T6 weighs it.

### What is made from what

The globe is the town's, built for going deep, and goes down only by its weight. Trigg's tackle is his own: lines,
hooks, reels, the net, the lamp. Brass is his hooks and swivels. Salvage is what sank. The four colours are what the
deep lives on.

### The kinds, by act, for A3

- Act 1: lanternfish, hatchetfish, firefly squid, light-spitting shrimp, krill, comb jellies, salps, siphonophores,
  a swordfish and a bigeye tuna down from the top, a sixgill shark; the oarfish.
- Act 2: anglerfish, viperfish, gulper eels, dragonfish, vampire squid, barreleyes, Atolla jellies, pyrosomes, a
  sleeper shark, a frilled shark; the Ghost Net and what is caught in it.
- Act 3: sea pigs, giant isopods, tripod fish, hagfish, yeti crabs, tube worms, scaly-foot snails, sand hoppers,
  snailfish, a giant squid used for bait; Captain Trigg and his tackle.
- No foe is ever a person but Trigg. No whale is ever a foe.

### The dates the lines state (default 12)

The story's now is one night's dive, from dusk to the next dawn, and the evening after. Jowan is seventeen, Tobin
fifteen, Gran eighty-two. Trigg was Gran's pupil on the quay thirty years ago, at Tobin's age, so he is forty-five, and
has tried for thirty years to make his hands light. The Neighbour has answered the town's callers since Jowan's
great-great-grandmother's day. The pilot boat went down when Gran was a girl; the cargo ship on the plain has lain
there a hundred years. Every line that states a span agrees with this list.

### The research's questions for T2 (research.md 9.1), answered

| Question | This draft's answer |
|---|---|
| Q-kin-5 | Both sides facing across the water, sources in play and in the deck, the chart with each fight's colour, rewards leaning to the deck's colours (section 9); the graveyard's word is T3's |
| Q-kin-6 | Not Shandalar: no open world map, no castles of colours, no wandering duellists; one canyon in three acts, each a chart shown whole, and one villain met on the quay. Not Dungeon Run: not a ladder of unrelated bosses; every boss is tied to Trigg and every act has a spine and services (sections 3, 6, 7). And four colours of its own (5.3) |
| Q-kin-8 | The spine needs only rows 0, 1, 6, 10, 11 and 12, so an act can shrink if a fight runs long; A1 sets the count (6.2) |
| Q-foe-8 | The deep's animals read as patterns; Trigg as a man with a deck; either reads true, and a mixed run too (section 12, to T3) |
| Q-magic-3 | Section 9.2, row by row |
| Q-owned-1, Q-deep-6 | Glow, Drift, Murk and Vent, each a thing the deep lives on (5.3) |
| Q-owned-5 | The three checks of section 10: the belongs rows, Magic's titles, and the five sources |
| Q-owned-6, Q-deep-12 | Section 5.5, against Nauctis and against Fathom Reach |
| Q-deep-1 | A craft and its crew: Jowan, Gran, and from Act 2's close Tobin, in the town's glass globe; they want to stop Trigg, and Jowan wants the Neighbour to answer him |
| Q-deep-2 | The real zones, three acts: the twilight, the midnight, and the abyssal floor ending in the hadal Well; the sunlit water is the quay and the intro (5.2) |
| Q-deep-3 | Every light in the deep is food or a hunter, so what lives there comes to the globe's light; Trigg's hooked creatures fight anything near them (5.1) |
| Q-deep-4 | The last foe is Trigg; the way is down because Trigg is going down and the globe can only go down until it drops its ballast (5.1) |
| Q-deep-5 | Wonder in the animals and the Neighbour; dread touched lightly in Midnight, the net and the Well's lip (5.4) |
| Q-deep-7 | The deck is Jowan's calls; a source is a draught of the deep's light of one colour; the creatures that stay are animals that answer his light and stay a while (5.1) |
| Q-deep-9 | Section 10, "Kept off" |
| Q-deep-10 | No real dive is told (5.4) |
| Q-deep-11, Q-look-6 | Yes: fading daylight, then only living light, then the globe's pool on the floor; Gran's scarf goes grey; the animals get fewer and stranger (5.2) |
| Q-house-10 | Section 3.1 and 5.5 |
| Q-house-12 | Animals by their species' plain names; places by the town's plain words; none of Mothlight's coasts or foes, and not the Deep End (section 10) |

## 13. Decided here

### Choices the owner might have been asked about

- **The frame.** A town of callers, a fisherman who hooks what they ask, and a race down one canyon. Alternative: one of
  research.md 4.3's three seeds whole. Evidence: no frame is given to this seat; this one gives every act a boss tied to
  one villain the player meets on the quay, makes the last fight a duel against a man with a deck (LN2003, LN2029),
  and spends nothing the yard has spent (5.5). Overrule: name a frame in a late note.
- **The title kept.** *Pelagic*, the owner's. Alternative: *Deep Calls Deep*, which no work holds. Evidence: LN2001,
  LN309. Overrule: say which title.
- **Four colours, Glow, Drift, Murk and Vent.** Alternative: five, or living light's hues. Evidence: five reads as
  Magic's wheel renamed (owned-1); hues would be colour words Magic uses; the deep's own energies are free (deep.md
  section 1). Overrule: at T3.
- **The Neighbour is a squid and a friend.** Alternative: a whale, or a monster to fight. Evidence: a whale walks into
  Nauctis's whale gods (owned-38); a monster at the bottom is the King Below's dragon (what-binds.md section 4).
  Overrule: a late note.
- **Bosses that are victims.** The Oarfish and the Ghost Net are fought to be freed, not killed. Alternative: three
  monsters. Evidence: it keeps the one villain behind every boss and the tone light (5.4). Overrule: a late note.
- **The freed (default 6 taken).** Alternative: no kit. Evidence: it pays off every Hard fight at the last one, and the
  owner asked for such a ritual in the first game. Overrule: drop it at T3.
- **No genre turn (defaults 2 and 7 not taken).** Alternative: a twist at the bottom. Evidence: the Lovecraftian twist is
  the deep's most spent frame (research.md 4.2); the adventure is whole without one. Overrule: a late note.
- **The globe goes down only.** Alternative: a craft that can climb back. Evidence: it is how a ballast craft works, and
  it is why the chart's ways shut (B5.27-run-page). Overrule: at T3 or A1.
- **No whale, no implosion, no real person or craft** (5.4). Overrule: a late note.

## 14. Left for later stages

- The synthesis writes `bible/story.ts`, `bible/screens.json`, `words/VOICE.md` and `hook` in `game.json`, and searches
  its picked names into the research's `names/searched.json`; this draft writes none of them and runs no gate.
- The voice page's period and trade, proposed: a fishing town on a cliff above a sea canyon, in no stated year, among
  callers, fishermen and a salvager. Words: caller, call, quay, globe, ballast, cradle, hatch, reel, line, stake, hook,
  swivel, trawl, bait, gully, narrows, ledge, plain, salvage, brass, oilskins, love (Nettie's), Kerensa. Never
  "deepcalling" or any compound of deep and call (owned-30). Words on a control (Fight, Hard fight, Unknown, Wreck,
  Ledge, Rest, Shop) stay plain and off the list.
- How many stops of each kind, rows and the heal share: A1 and A6.
- The fight, the colours' count, the foe's kind, the button and the freed's part in Trigg's fight: T3.
- The look of every place and of the cast, in code: T6, from section 12.
