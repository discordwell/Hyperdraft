# Mothlight's pool, on paper: "hands"

`cards-hands.json`: 86 reward cards (39 common, 29 uncommon, 18 rare), the 4 starters, 6 starting lanterns, 24 relics to find, 6 from bosses. Of the 86, 22 are today's (20 of them with a new upgrade), 33 are changed, 31 are new. The middle card is 11 words, the longest 19; four upgrades run to 21 or 23.

**What three text runs on Hard told me** (one into Act 2, one past the Act 1 boss, one past the Act 1 midpoint; none to the end).
- The joy is a turn that comes out on exactly one: First Light early, Afterglow last, and a Cocoon burned in between only to land on it. Cards that move the last energy are the best commons.
- By Act 2 the lantern gave 12 Flame, and a card's own number (4, 7, 10) no longer mattered: only its hits did. So here a plan's number grows by its own means, and Flame can be spent.
- With almost everything costing 1, landing on one was nearly automatic. Here 20 cards cost 2, two cost 3, and eleven cards or relics move a cost (some only once upgraded).
- I put the lantern out twice by killing with energy to spare. A delayed hit that won at the start of a turn left it dark too: energy was back at 3.

## Words

- **Spark:** with exactly 1 energy left. The wick, the win and the cards all read this one thing.
- **Burn:** out of the fight. It replaces "Exhaust"; "Burns." replaces the keyword at the end of a card.
- **Moth:** 0 energy, deal 3 damage, burns. **Night:** one fight your lantern has stayed lit. **Mark:** Bleeding, Exposed or Shaken.

## The six plans, and how a run comes to play them

- **Wick: hold one back.** Land on Spark, gather Flame, then choose when to spend it: on cards, on a blow, or the whole streak on one night.
  You are in it from the first fight. Trim the Wick or Lantern Spark says "go on"; Anchor Light or Night Watch makes it your defence or your hand.
- **Harbour wall: Block is the weapon.** Build it once, then hit with it, throw it, or let the foe break on it.
  Breakwater does both halves alone and leaves one energy. Shellback in the same hand shows that the wall is still standing. Spray turns every guard into an attack.
- **Ash: burn it down.** Every burned card makes the rest stronger and the deck smaller.
  Live Ember says what burning is for; Smoky Oil's Shadows ask to be burned. Then cards that are bad to play (Oil Rag, Driftwood) become the good picks.
- **Brine: open the wound.** Bleeding and marks, worth more the more kinds a foe carries. The one plan that needs no Flame, so the one for a dark lantern.
  Salt Spray guards while the wound grows, Wring Out takes tomorrow's bleeding today, and Night Current is best when your light is out.
- **Tide: let it come.** Set things for next turn, then count them, double them or pull them in. The draw pile is the water: high in a thick deck, low in a thin one.
  Signal Flare and Ripples are fair alone. Undertow is the card that makes you count what is waiting.
- **Wings: many small beats.** Moths, plays and order.
  Hatch in a hand with Afterglow or Sea Foam explains itself. After that every free card is worth a look, and which card goes third is the game.

A changer at each rarity: Trim the Wick / Night Watch / Burn at Both Ends; Turn the Wave / Spray / High Harbour; Driftwood / Oil Rag / Moth to the Flame; Wring Out / Feeding Frenzy / Black Water; Undertow / Second Wave / Moon's Pull; Hatch / Porch Light / Every Third Wave.

## The ten I am proudest of

1. **Trim the Wick** (common, 0): *Spend all but 1 energy. Gain 5 Block for each spent.* Looks like a poor Block card. On the third fight you see it lands you on the wick from anywhere.
2. **Break the Glass** (rare, 0): *Give up every night of your lantern. For each, gain 1 energy and draw a card. Burns.* The streak becomes something you save for one boss. It also puts you in the dark, where Night Current and Owl Feather wake up. No card says so.
3. **Port and Starboard** (common, 1): *Deal 8 damage or gain 8 Block. Spark: both.* Drop it on a foe or on yourself: the hand teaches it, not the words.
4. **Drift Net** (common, 1): *Gain 7 Block. Give a foe every mark you carry.* Turns the foe's best move around. With the boss relic Long Night, being marked is a plan.
5. **Driftwood** (common, 1): *Gain 8 Block, whether you play this or burn it.* The card that makes a person want to burn things.
6. **Burn the Boats** (rare, 1): *Burn your draw pile. Gain 1 Flame for each card. Burns.* A thick deck becomes a thin one in mid-fight. It turns the fair cards you took into fuel, and it takes your good ones too.
7. **Moth to the Flame** (rare Power, 2): *Cards from your deck that burn when played go to your discard pile for 2 health. They still count.* Every one-time card comes back for as long as you can bear it.
8. **Moon's Pull** (rare, 1): *Everything waiting for next turn happens now. Burns.* Two quiet turns in one loud one.
9. **Warm Nest** (relic): *Whenever you play a Cocoon, add a Moth to your hand.* The four cards you wanted to remove become the engine.
10. **Plimsoll Line** (relic): *Fewer than 15 cards in your deck: 1 more energy each turn. More than 25: draw 2 more cards.* A fair card now has a price you can see.

## Bridges (none is named on a card)

- Every plan buys cards in its own coin: Shade the Lamp (Flame), Spun Silk (Block), Kindling (cards), Red Buoy (marks), Signal Flare (a wait), Kingfisher (a kill), Marsh Wisp (stopping at one).
- Four plans turn their own number into Flame: Hard to Port (Block), Salt Kiln (ash), Moonrise (a wait), Sounding Line (marks). Nettle Sting goes the other way, from Flame to Bleeding.
- Gain Flame, Anchor Light gives Block, Spray turns the Block into hits, and Flame adds to each of them.
- A Moth is a hit, a play and a burned card, so wick, wings and ash all want Hatch.
- Red Tide and Black Water multiply each other. Hush and Dead Calm give Bleeding, Ripples and Slow Match one more turn.
- Burn at Both Ends makes Low Flight's last energy a Spark too.

## Rules the engine must gain

Everything else is written in what is there: Anchor Light, Feeding Frenzy and Sounding Line use `statusApplied`; Oil Jar, Lantern Hook, Long Haul and the energy of North Star are statics. "Has" means the module contract offers the hook (`costLess`, `keepsBlock`, `cardOp`), so the work sits in `mechanics/wick.ts`. I read the contract; I built nothing.

| Rule | Cards and relics that want it | Where it stands |
| --- | --- | --- |
| Spark is one condition, and can be widened | 7 name it or widen it; the wick and the win read it | today a plain "energy is 1" in three places |
| The lantern can be read, spent, held | 12 | run state is there; no condition or operation reads it |
| Cards made in hand (Moth, Shadow) | 6 | `addCard` exists, not allowed on cards |
| "When burned", "whenever a card burns", take back the last one | 7 | new hook |
| What waits can be counted, repeated, called in | 5 | the fight already keeps the list (`delayed`) |
| The foe bleeds now; Bleeding that stays | 5 | new operation, small |
| Costs that move | 11 | has |
| Spend Flame, Block or energy | 4 | new operation, small |
| A card happens twice | 3 | new |
| Marks given or copied | 3 | new operation |
| What Block stops can be read | 3 | partly: the module's `afterHit` hears each hit |
| Block that stays | 3 | has |
| Turns held in hand | 3 (Slow Match, Oil Rag's upgrade, Warm Hands) | new count |
| Two uses by where you drop it | 3 (Port and Starboard, Dusk Oil, Moonrise) | new, needs the page |
| Draw pile and deck size as counts | 3 | new counts, trivial |

If the build must be smaller, drop in this order: two uses by drop, turns held, marks copied.

**One rule to settle whatever pool wins:** a fight won at the start of your turn, by something that was waiting, should read the energy you ended the last turn on. Today it reads 3, so a tide deck puts its own lantern out.

## What makes a fair card cost something

- Today a turn holds about half the deck and leaves nearly three cards unplayed in Acts 2 and 3 (60 logged runs of the test player). A fair card costs the better card it pushed out of the hand. That stays true only while draw is not free.
- So no card gives cards or energy for nothing. Each is paid in a burned card, a wait, Flame, a night, health, a kill, or energy. Star Chart (2 cards a turn, nothing asked) and Bell Buoy are changed or gone.
- By my reading 43 of the 86 are worse than a plain First Light or Cocoon until your plan feeds them. Out of its plan a card is not fair, it is bad, and passing is right.
- Size is felt from both ends: Low Water and Plimsoll Line for thin, High Water and Burn the Boats for thick, Twin Keel for whoever wants every choice to weigh double.

## Endless loops

I put each play's energy, Flame, cards and Moths into a linear program and asked whether any mix can repeat without giving up something that does not come back (`cards-hands.loops.py`, needs scipy). It covers the cards that move energy, Flame or cards, upgraded, with conditions taken as met; Ash Pan and Sounding Line; and up to every card happening twice. Left out: what works once a turn (Cast Off, Paper Lantern) or is paid by a kill or a wait. It found none in the final pool, and it does find the known loop when I put that back.

| Loop | What stops it |
| --- | --- |
| Low Water + Lantern Spark (or Full Sail) + Shade the Lamp, under Every Third Wave | Was truly endless when Low Water gave 1 energy back. It now *costs* 0, so nothing is gained. |
| White Flame + Shade the Lamp in a tiny deck | White Flame still burns when upgraded. Without that, 3 energy made 60 plays; now about 9. |
| Any one-time card under Moth to the Flame | 2 health a card. At 10 Flame, 10 health buys about 75 plays in a perfect tiny deck; at 20 Flame about 150. That is a won fight, paid for in blood. |
| Two Relights fetching each other | 3 health each, and Relight only takes the last card burned. |
| Smoky Oil brought back again and again | Two Shadows a time fill the hand. |
| Borrowed Light every turn | Nights run out, and the next fights start colder. |

The rule behind it, worth keeping for later cards: **no card that stays in the deck gives energy back on the turn you play it**, unless it is paid by a kill, a night, or being the first card.

## What the checker still says, and why I leave it

- *Same effect:* Cocoon, Anchor Light, Warm Ashes ("gain Block") and Sounding Line, Whalebone ("gain Flame"). It drops the "whenever", which is the whole card.
- *Only a number:* Hatch, Moth Swarm, Queen of Moths, Porch Light, Red Tide, Black Water are short because the rule they touch is the point. Life Raft is truly plain: tide needs one simple Block for Second Wave and Undertow to find.
- *Upgrades that are a number:* First Light and Afterglow, one step of their multiplier. *A keyword:* Marsh Wisp gains Pocket and a third card.
- The tags behind "wants" and "supplies" are mine, so that part being clean proves little.

## Gone from today's pool (27)

Copies of a clearer card: Flashbulb (a Moth), Sun Fleck and Fresnel Lens (First Light), Arc Lamp (Afterglow), Cinder Coat (Moult), Beach Fire (Daybreak), Match Safe and Flood Tide (Dusk Oil), Ink Cloud, Razor Shells and Rust Water (Salt Spray, Wring Out), Fog Horn, Lamp Shavings, Sootfall, Mist Veil (Trim the Wick), Lightkeeper (Anchor Light), Wing Beats (Low Flight), Spark Shower, Tinderbox (Warm Ashes), Charcoal. Plain: Skim, Shallows, Mooring Line. Free cards or energy: Fan the Wick, Bell Buoy. Dawn Chorus made one blow per card drawn, which Flame alone turned into a win. Bottle Shard's opening is Cast Off's.

From the branch I took Lantern Hook, Ember Pot, Wind Chime and Sounding Line. Every "+N on turn 1" relic is gone.

## What I doubt

1. **Flame still multiplies too much.** Spray, Feeding Frenzy, Queen of Moths and Echo Chamber add it to every small hit. If one plan wins every run it will be this one. First dial: powers' damage takes no Flame.
2. **Night Watch, Paper Lantern and Fisher's Lamp** may be draw that is still too cheap.
3. **Slow Match upgraded** doubles each turn held: a safe wall can wait for one enormous blow.
4. **Fifteen rules is a lot to build and to meet.** A run meets few at a time, but the wiki carries all of them.
5. **"Night" and "Spark"** are new words. Someone who has not seen the game should read Borrowed Light and Lantern Spark cold.
6. **No number here has been simulated.** The test player will undervalue waiting, holding and the streak, so a card it never takes is not yet a bad card.
