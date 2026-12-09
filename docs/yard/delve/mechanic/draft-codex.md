# What is scarce

I chose the work already put into a stroke because it makes the decision to wait survive the draw.
**The scarce thing each turn is the force in Wren's unfinished stroke, which can grow only while she keeps working at that same stroke.** I kept this starting point.

The mechanic is **Held Stroke**. Raise a pick and the enemy gets a move. Keep bearing down and the room gets another. When the cut finally lands, the force belongs to that particular swing. A better tool from the next draw can tempt Wren to drop it.

## The turn

### Draw, choose, answer

1. **Start.** Clear Wren's Guard. Pay due noise, then bring in any reinforcement whose tell was already shown. Check death before any help can come. Resolve installed powers in installation order and spend lampstone if its light is needed. Show intentions, then draw three fresh cards. Shuffle the discard into the draw pile when needed. A held card is out of both piles.
2. **Choose one whole turn.** The action resolves when confirmed. It hands control to the enemies automatically.
3. **Answer.** Living enemies act in arrival order. Their Guard clears as they come to act. An enemy that is Drowsing clears its Guard and uses up its move sleeping. One still arriving sits out and keeps its first intent. If the room has a Scene move, it comes last. Discard the fresh hand that remains. An unfinished stroke can carry on.

| Choice | What Wren does |
|---|---|
| **Use** | Play one fresh card at force 1. If a stroke is held, give it up and put its card in the discard. |
| **Wind** | Raise a fresh card at force 2. Discard any prior held card. Neither card's effect fires. A standing prop can cover the wind. |
| **Lean** | Add 2 force to the held stroke. A standing prop can cover the lean. The effect waits. |
| **Release** | Play the held card with all its force. Choose its target now. |
| **Ring** | Play the held card at twice its force. Sign a noise bill of `f × (f + 1)` HP, using the force `f` before doubling. The bill falls at the next turn's start if the fight continues. |

Force multiplies the numbers marked on the card, including damage per hit, wall built and light set. A card can also install a lasting power as written. Use, Release and Ring count as playing the card. Played cards go to the discard after resolution. An uncovered pail of daylight is used up and leaves the run. Unused cards in the draw, and held cards that are dropped, can come round again. If both piles are empty and there is no held stroke, Wren strikes for 1 with her bare hand. The turn has no separate pass.

An edged tool aims at one living enemy. Follow-up hits stay on that enemy and cease when it falls. Effects that hit the room go through it in arrival order. Enemy attacks go through Guard and then the drystone wall before reaching Wren. An intent marked as coming under the wall passes only through Guard. Noise HP loss goes straight to Wren. At zero HP she dies. Defeat all required opposition to win. A required authored wave still to come enters when the room clears, with its tell and a response to spare. A noise reinforcement is extra opposition only after it comes in. A win ends the fight and clears its unpaid local bills, held stroke and structures. Health, deck changes and finds carry out.

### Stone and light

- A visible seam in an authored fight is an optional target for the pick. It shows its remaining hardness and what it pays. Pick hits remove hardness using the same force, edge and repeat arithmetic as an enemy hit. Breaking it banks the shown find at once and puts 4 HP of roof grit on the next-start noise bill. It also counts as opening a vein for the act's future fights. Merely starting the seam leaves it cut in this fight.
- In the Fell, the first intent of an arrival is shown. After that, marked enemies at the edge of the light can have their intent stamped unread. Lampstone shows the move the enemy already picked. A pail of daylight turns the risen stones back to stone. Removing their HP with its burst is the same defeat for the engine.
- In the Salt, one lighting puts the first ready old-sea beast to sleep for this answer. The beast uses up the move it had shown. Maren's watch stays awake. In the Noon Hall, lampstone's green casts shadows and shows marked moves in the white glare. The enemy pattern stays on inspection in every act. A preview names hidden parts and leaves their outcomes uncertain.
- Every arrival has a tell and a visible first move. Mark an idle arrival as waiting, with the first move committed until it acts. Authored pressure can come from a wound enemy calling for help, or from the noise of opening the floor. There is one night above for the whole descent. The fight has no sky timer.

The sustained stroke gets stronger per action once Wren has leaned. The risk lives in what the room can do before it lands and whether another turn will collect the bill. A cheap defensive card can save a bad draw, but taking it drops the entire stroke. A quick release can close a room while it is still quiet. Enemies that guard, call or strike under the wall make different windows worth taking.

Use the style packet's flat print. Pin the held card near Wren's raised arm, with a carved force numeral and a ghost of the next Lean. Keep the fresh slips as a small fan to one side. Select a fresh slip for Use or Wind, or the held slip for Lean, Release or Ring. An aim preview shows what lands and the rose noise stamp shows the next-start HP bill. The floor and structures are carved blocks in the print. Stone and light have no placement input. Wren's wind and contact use the two attack poses the packet already gives her.

## Engine size

**M for the fight module once X4 is available.** This is an estimate on the research §3 scale. The closest rows are a gathered resource (S to M) and fight-bound wear (S to M). One exposed record holds the card uid and its force, and each action owns a full turn. Forecasting past one enemy response and routing card actions through that record puts the fight at M. State stays small. No cell targeting or additional damageable unit is needed.

| Part | Reuse | Add |
|---|---|---|
| Fight and cards | Card ids, piles and shuffle, keyed RNG, enemies, damage, Guard, card lifetime, triggers, Scene, enemy patterns, waiting tells. The persistent effects follow the chassis's in-play trigger pattern. | An encounter-only held pile entry, a force facet for effects, atomic choose-and-answer, a seam target, wall interception on player hits, and optional per-enemy unread intents. Wren remains the one player damage target. Wall, lampstone and prop have counters like wear. The research's M–L structure row applies if structures become independently aimed units. |
| Risk and light | Turn-start hook, wave tells, just-in and public sampling. The intent hiding path already exists for an encounter-wide static. | S–M for generated reinforcements and a per-enemy visibility read. Extend that read through observation, forecast, public samples, plan and policy. Fold bills, cancellations, held events and wall wear into the replay view. |
| Forge and carry | The upgrade action, reward pipes, displayed result and persistent deck. | M for making between fights and M for carried stock on the research scale. Give the card face a separate material tier. Save the chosen blank, output and price as one atomic purchase. |
| Tools and screens | Side-view stage, card faces, intent chips, choice pane, text game, search and leaf interfaces. | New action keys by card uid and target, visible stroke and noise features, tier previews, one held-card panel, and a multi-turn search probe. |
| Run and harness | The existing test and game-selection entries. | The separate tunnel run layer is L (engine costs §6). X4 is L, and X3's data tables and words are L prerequisites (engine costs §4). The client panel uses X5. |

Keep search branching to the shown fresh faces and target choices, plus the held card's three choices. Collapse equal card-instance choices only when their lifetimes and modifiers match. Price the next-start noise bill, retained force and future uses of installed powers. Current-turn search will value a Lean too late and a Rings-for-lethal line too early if its leaf stops before the bill. A two- or three-turn search has explicit places for both.

## Example fight

**The Great Tor.** This is the executable fixture's seed 91. Wren enters with 40 HP, a pail, bluesilver tools, and a tell from her earlier digging. The Tor has 86 HP. Read the enemy actions in the right column as a record of what happened. Wren saw unread stamps for the Tor before committing.

| Turn | First draw or new draw and choice | What lands |
|---|---|---|
| 1 | Pick, Pick, Brace Bar. Use Brace Bar on the Tor at force 1. | The bar does 4 and gives 4 Guard. The Tor goes to 82 HP, then hits for 7. Wren goes to 37 HP. A hand of stone is coming at the edge of the light. |
| 2 | Lampstone, Split Edge, Drystone Wall. Use the wall at force 1. | The noise reinforcement arrives at the start with 9 HP and its first strike shown. It waits. The Tor is quiet. Eight wall stands. Wren stays at 37. |
| 3 | Brace Bar, Set the Edge, Pail of Daylight. Wind the pail to force 2. | The Tor hits for 13 and the stone hits for 4. The wall takes 8 and breaks. Wren takes 9 and goes to 28 HP. The pail stays up. |
| 4 | Prop, Archfall, Pick. Lean on the pail to force 4. | The Tor raises 12 Guard. The stone hits for 6, leaving Wren at 22 HP. A normal release next turn would strike the Tor for 48 before Guard. |
| 5 | Drystone Wall, Lampstone, Pick. Ring the pail at force 8. | The room takes 96 each. The Tor's Guard stops 12, so 84 reaches his remaining 82. The small stone falls too. Wren finishes with 22 HP. The pail is used up. The 20 HP bill has no later turn to land on. |

If the Tor had survived the pail, his under-wall blow for 14 would have left Wren at 8 HP. The 20 HP bill at the next start would have killed her before she could draw. She could have released in Turn 4 to take out the small stone without signing that bill, at the price of a smaller blow on the Tor.

## Growth systems and spikes

- **Deck shape.** Replace plain picks with broader blows, repeating edges, and cards that give the next wind cover. More hits multiply a forged edge and every unit of force. A lean deck puts useful follow-ups on screen often enough to be worth keeping an unfinished stroke through a bad hand.
- **Forging.** A better blank raises the tool's work per force. It pays on every repeat, and a keepsake that adds force therefore does more with it. Bluesilver cuts early stone. Salt-iron works faster against the deeper seams. Roots-metal makes the large last jump: the first Roots pick face can be 16 damage per force against the prototype bluesilver pick's 7. A single edge thus takes softer seams in one wind and frees turns to fight. These are design values. The prototype uses a gentler act increment and does not prove the ladder.
- **Keepsakes.** A notched grip adds 1 force whenever Wren Winds or Leans. This multiplies the better material and the repeat count where the deck has both. A keepsake that adds a bearing to each prop instead buys more safe chances to reach that same force. The extra force raises the Ring bill using the full value, including the keepsake's increment. A large release also risks wasting all of it on one nearly defeated target.
- **Installed powers.** They compound with the rest. For example, Deep Edge's repeat sits in `(printed edge + set edge) × force × repeats`, on top of a larger blank and faster wind. Archfall's wall buys time to build force. Wide Lamp both buys safer reads and clears small enemies whose presence makes a long wind dangerous.

| Archetype tag | Card and unconditional spike | What it costs |
|---|---|---|
| `edgework` | **Deep Edge.** Hit for 8 per force. Add one repeat to every edged attack and add another at each later start. It can grow on a start when Wren draws no edge. | Occupies the whole action that installs it. Every installed copy starts its own rising noise bill. |
| `stonework` | **Archfall.** Raise 8 wall per force and hit the first enemy for 5 per force. At each later start, add 3 to its work and put that much wall up and that much damage on the first living enemy. | The wall protects against enemy hits. Each start's bill goes through it. Waiting to grow the arch spends health even in a room where nobody swings. |
| `lampwork` | **Wide Lamp.** Light the room and pulse 4 damage per force to every enemy. At each later start, light the room and add 4 to its pulse. | The initial release spends a whole action and each copy's rising bill lands before its next pulse. Long exposure can kill Wren while the light is still getting brighter. |

All three may be played again. Each installation starts over at its own age and stacks with the older ones. Each installed copy owes 2 HP on its first later start, 4 on the second, 6 on the third, and so on. Ring can double the installation's immediate work and signs its own quadratic bill on top. There is no cap on Lean or stacked copies. A hand, health and an answering enemy put pressure on time. This takes the reference game's reason for a lasting power: buying it once changes the value of later turns even in an ordinary deck. The magnitude and bill have their own curves. [BRIEF §5.10](../../BRIEF.md#510-the-owner-on-building-bold-power-that-spikes-scaling-that-combines-enemies-that-grow-2026-12-06) · [DESIGN §5.5](../../harness/DESIGN.md#55-bold-by-default)

## Copy checks

- **Slay the Spire.** Held Stroke makes Wren give enemies turns while she builds a single future action. Every fresh card can be used immediately at force 1. The central choice is whether to give up the work.
- **Four Dollars.** The only progress to victory is resolved combat and required enemies falling. A seam takes generic tool work as damage to hardness. The forge takes one whole blank in one transaction.
- **Backpack Hero.** The held card belongs to Wren's ongoing motion. Structures protect or light the room regardless of where a card sits. There is no adjacency or size rule.

Wildfrost's one-card turns put the choice in what goes off soon. Here the decision lengthens one player's voluntary wind. Enemy responses run each turn. The research's useful lesson from Dome Keeper is that what you bring up changes the next opposition, so a good route owes something later. [Research §2](../research/research.md#2-the-space-of-defining-mechanics) · [Deckbuilders §2](../research/deckbuilders.md#2-the-games)

## The built things and what is made

| Thing | What the card does | Where it comes from |
|---|---|---|
| **Drystone Wall** | Lay 8 wall per force. Each new course adds to the same wall. It stands until used up by attacks. | Slate or salt-block. |
| **Lampstone** | Set down two lightings per force. A lighting lasts through the answer. Spend the first immediately if the room is unlit, and another at each dark start while any remain. Two lamps pool their lightings. | A whole lampstone blank cut at the house. |
| **Pail of Daylight** | Burst for 12 per force to risen stones and 5 per force to others. Use up the pail on release. | Taken from the Noonmen or the named find in the Fell. |
| **Whetstone** on the Set the Edge card | Add 1 set edge per force. The next edged release, even a quick one, uses all set edge on each of its hits. Leave the stone on the floor while that edge is waiting. | Slate or quartz. |
| **Prop** | Set two bearings per force. On each later Wind or Lean, spend one bearing to give 5 Guard. The last bearing takes the prop with it. | Slate or salt-block. |

Use one whole piece of the shown material to make a finished card. The material sets the output tier. Keld shows the result first and offers real competing uses for the same piece. A slate blank can be a wall, prop, whetstone, or stock toward something for the house. A metal blank can be a pick, a split edge, a brace bar or the next whole face of a tool Wren already has. An upgrade replaces the old working edge with the new blank and preserves other markings on the card. Inspect a card anywhere to see its current and next face. Band access comes from the material's depth. Small cuts can still dig a hard seam over several moves. This uses a single input and a choice of output. Every card has its own work as drawn.

## The contract

Names for the two module records are `held-stroke` and `noise`. The table covers DESIGN §6.1 and generic contract A.2. Shared notices are facts. Neither module gets the other's mutable record.

| Contract part | Held Stroke · defining | Noise · risk |
|---|---|---|
| `init` | Empty held pile, structures, set edge and power list. Copy authored seam data, if present. Card facets give force-scaled operations. | Empty local ledger and persistent subscriptions. Stage the arrival tell from the run's act noise snapshot and the encounter's own reinforcement. |
| `legal`, `apply`, `canPlay` | Emit `{t:"mech",id,payload}` choices with mode, card uid and target. Revalidate uid, target and phase. Suppress generic energy plays. Resolve one action. Publish resolved `ring`, `seamOpened` and `powerInstalled` facts with amount or force as appropriate. Commit discard and move into the answer hook. | No separate player command. Receive immutable facts from the committed action, register liabilities in this module, and publish the bill. Risk hooks have no spend, downgrade, play-gate or cancel operation. |
| `hooks` | Define labelled phases of turn start, draw and answer. After the risk start, spend light and tick surviving powers, publish public intents then draw. Dig reward is a normal pack reward. Process defeated units through chassis settlement. | Collect pledged noise at the start after the pledge, before any defining start effect. Emit Core HP loss and a Core arrival. Subscriptions age in this module even when the room is quiet. On settlement clear local pending entries. |
| `won`, `progress`, `secondWay` | Return false and 0 for alternative victory. Ordinary force-scaled damage can finish the encounter by defeating the required opposition. `secondWay: false` means the mechanic has no independent finish path. | False and 0. Only core death and resolution read the results of the bill. |
| `vocabulary`, `rules`, `check` | Define force, Use, Wind, Lean, Release, Ring, set edge, wall, bearing, lighting, Drowsing and dig by operation. Have one executable example per promise. Check target/force facets and target lifetimes. | Terms are noise, the announced HP bill and the arrival tell. Verify source turn precedes bill turn and compare the defining JSON and its legality limits before and after a bill on a live fight. |
| `observe`, `narrate` | Show hand, the held move and force, visible targets, pre-resolution strike amounts, structures and lit portions of the room. Narrate why a chosen stroke was lost or carried. | Show the next HP due and approaching figures. Narrate any paid or cleared liability. Expose the act noise by the strength of the tell. |
| `features`, `frameTags` | Work already raised, potential against living enemies, cover that persists, light, seam, recurring power age. Example tags for a held strike, lit hidden move and breaking wall. | Due HP, rising recurring liabilities, arrival weight. Tag an announced, paid and cleared bill. |

Ordering matters for light. Normal lampstone is spent at start after powers have provided any immediate light, so it spends a charge only when the room still needs one. Any mid-turn lamp placement can spend a charge immediately, and its dark-state change lasts only through this answer. Multiple lighting sources in the same answer count as one lighting for sleep. Places, flags such as `Drowsing`, and printed resource values are data, not noun tests. The save gives the held stroke one canonical card uid. Removing a held card to resolve it and moving it to its destination are parts of the same transaction. The risk record keys its pledges by committed action or installation id so replay cannot charge twice. Noise can kill Wren through the core HP operation. It never rewrites that uid, its force, a card or the haul.

**For `plan.ts`.** Use the module ids above, `secondWay: false`, noise as a later-start HP and reinforcement liability, and `edgework`, `stonework`, `lampwork` as archetype tags. Record deck shape, forging, keepsakes and installed powers as the growth systems. Record edge hits, Archfall's masonry hits and Wide Lamp's room pulse as damage channels. Status is `drowsing` (skip the next response and clear). Guard is temporary absorption. Wall, lit, bearing, set edge and noise are module/chassis fields. The hub places are the bunk, forge, counter and the place raised on the house. Count one shared pool, the three acts and the fought seam as optional where authored. Leave pool and reward counts to the harness's content plan.

Promises and their proof fixtures:

- **Hold, lose, or buy more force.** Wind, draw a new hand, Lean or replace. Compare the pack and piles before and after a replacement. 
- **Ring is a real loan.** Two fixtures start from the same release. Kill on one and end with no bill. Let an enemy survive the other and pay the full bill at the later start through a standing wall, with the held and craft records untouched by the bill itself.
- **A cut pays and brings danger later.** Complete an optional seam, bank the find, then take damage or see a later arrival while the find remains.
- **Build for the next answer.** Give a wall, prop, whetstone and lampstone each a distinct future consequence. Run the three light cases, including an unread intent with the same hidden roll before and after revealing it.
- **A power keeps its own steep cost.** Install each rare in a bare starter and tick it on consecutive starts. Install a second copy while the first is ticking. Stop on death before a growth hook.

Two forks to carry to T5:

- **K9, held force.** Keep force bound to the card. Compare against discarding the held card to preserve force on a replacement. Measure turns where the choice includes both a safe release and a distinct useful hold, and the share of decisive losses due to replacing the old stroke.
- **K19, the bill.** Keep quadratic HP for ringing and announced reinforcements for run noise. Compare with the same Ring payoff funded solely by reinforcement weight. Tabulate close push choices, avoided bills on lethal releases, and the change in detour value with and without combat noise. Keep a safe route in a paired run probe.

## Simulation

The file uses plain JavaScript and one process. From the checkout root:

```sh
node docs/yard/delve/mechanic/draft-codex/sim.mjs
```

The full output and the worked replay are in [output.txt](draft-codex/output.txt). Add `--example` for the replay alone. Seeds are **17, 91, 217, 503, 801, 1229, 2903, 4099**. Every policy faces the same twenty independent fixtures at every seed, 160 games each, 480 games total. Among those, 64 games per policy are elites or bosses. Kits, enemy inputs and the starter variant are paired. The fixed mix has quiet and louder openings and one of the three rares in each deck. The tests reset HP and deck per fight. The fixtures have increasing HP and hits by act. Their numbers stand for the named encounters and tiers in this probe. The shelling of the full run, full three-tier forge prices and production difficulty are outside this population.

| Act | Ordinary fights | Elites | Boss |
|---|---|---|---|
| 1 | The Stones Get Up, The Bread Store, Wolves at the Fold, Rime in the Vein, The Dropped Pail | The Ridge Stone, The Noon Captain | The Great Tor |
| 2 | Salt-Eels, The Brine Crust, Watch on the Shelf, The Shell | The Salt Serpent | Maren on the Salt Stair |
| 3 | The Cage-Tenders, The Heat-Hungry, The Colour Vault | The First Thing, Stowe's Steward | Aldous Stowe |

Random samples distinct legal actions, including their targets, uniformly. Greedy scores all legal moves through the immediate enemy answer. It credits prepared force, defenses, light, sticky powers and seam rewards. It subtracts known HP due next start. Search looks three turns out with width five per root choice and public sample, using the same leaf score. Both compare two common samples. They see the current hand and shown moves. They reshuffle unseen order and use alternate legal picks for unread moves. The sample rollouts have perfect information inside each sample. They approximate an adaptive search under uncertainty and can overvalue later information. Several unread foes are sampled with correlated picks. An actual policy has no look at the real unrevealed draw or intent.

A **real choice** is a turn with no sure immediate win and at least two action families producing different, nondominated outcomes among moves that survive the answer and known bill in both samples. Compare expected enemy burden, HP after due noise, and preparation using the published leaf weights. Duplicate faces and equal vectors count once. This measures visible trade-offs, including spending a turn raising work. It allows trade-offs of different sizes. The independent rate of search picks that differ from its own greedy move on the same state was 384/805 (47.7%).

| Player | Wins | Real choices / turns | Rare activated / games | Elite/boss median big turn | Median late/early damage |
|---|---:|---:|---:|---:|---:|
| Random | 2/160 (1.3%) | 540/717 (75.3%) | 31/160 (19.4%) | 0.28× | 0.00× (33) |
| Greedy | 44/160 (27.5%) | 577/775 (74.5%) | 96/160 (60.0%) | 0.65× | 0.42× (40) |
| Search | 111/160 (69.4%) | 590/805 (73.3%) | 78/160 (48.8%) | 1.72× | 2.98× (26) |

The paired gap is +41.9 percentage points. Search alone wins 68 pairs. Greedy alone wins one. Both win 43 pairs, with median Wren HP 8 higher for search on those pairs. No game hit the probe's decision limit. Search chose Lean 88 times and Release 44 times. Greedy chose them 8 and 16 times. Search closed the fight with 81 of its 171 Rings. Greedy closed it with 3 of 38. Search won none of the eight Maren games. No player cut a seam.

A rare activates when it resolves. A tick is a later start where its power actually runs. For search the activation and tick counts are Deep Edge 27 and 17 out of 60, Archfall 34 and 33 out of 60, and Wide Lamp 17 and 11 out of 40. Damage is enemy HP removed, with overkill excluded. The big turn divides the highest turn by the fixture act's median initial enemy HP. Growth compares the last and first thirds, rounded down to whole turns. Its displayed populations exclude fights under three turns and zero first thirds. These are raw readings for `GOES_OFF`. The harness's `bold.goes-off` and `bold.spike-proved` lines come from controls in `targets.ts`. The probe makes no control-band claim.

The separate single-card probe adds a rare to the unmodified starter against the Great Tor, eight seeds per arm, plus the starter-only arm. The starter wins 4/8. Deep Edge wins 8/8 and fires and ticks in all eight. Archfall wins 7/8, fires in six and ticks in five. Wide Lamp wins 7/8 and fires in zero. Its increased damage coincides with different opening hands, so these Tor games supply no evidence that the lamp is the cause. The main sample shows all three effects can fire. [Harness targets](../../../../yard/harness/targets.ts) · [Executable output](draft-codex/output.txt)

## How it fits the run layer and the kit at the last fight

Wren cuts her own tunnels from the Hanging House. In the cross-section the splinter shows adjacent blocks and their contents. Going back up through an opened tunnel is free. A side cut can find a tool blank, food, a fight or a morning piece. A dive keeps the room quieter and reaches deeper metal sooner. Each opened cell adds to act noise, with veins louder. That record resets at the next layer. It never removes anything from Wren's pack. At fight entry, show a tell appropriate to the snapshot. A quiet run adds no extra folk. A louder run sends a weak arrival on a later start. The loudest can send a second when the first reinforcement falls, with its own tell before it comes. This keeps the extra load legible and ties it to a foe. In the Fell the tell comes from the edge of the light, in the Salt from the crust, and in the Noon Hall from the glare. The prototype only uses the quiet and single-arrival bands.

Wren can use a loaf for one bunk rest. Food from finds and fights limits how much healing she can buy. The act seam has its story rest and heal. At the house scene each act, Keld can raise one still-missing structure for one whole blank of a fitting material, with its cost shown before the choice. The lampstone lantern reveals one more band of blocks from the house connection, without opening any. The slate larder adds healing to each loaf. The workbench lets Keld shape two cards on a forge visit using separately paid blanks. The salt-block shelves add a shown trade offer. Every raised thing stays on the print of the house. The forge has one making per service after an outing. Wren can bank parts until she sees the result she wants. A return trip alone refreshes nothing.

A well-built deck makes a loud detour affordable. The better edge cuts through a seam quickly, earns a blank and helps make a better edge for the next layer. Extra gain stays available to the strongest decks. The upper acts raise raw health and damage, then show wall-bypassing eels in the Salt and higher-pressure guards, calls and glare in the Noon Hall. Size the production foes against L123's reference ratios and the strongest built deck, using the source entries in `targets.ts`.

At Stowe, take the story's kit exactly as dealt. Keep its floor and cap and the fixed eastern door pin (synthesis §7.4). The pin is a scenario fact used on settlement to open the eastern door. Let any mix of other pieces work, with a thin kit changing the fight and reaching the same ending.

| Piece | Its job in this fight |
|---|---|
| Dew | Turn off the tenders' healing intent. In the probe that intent would mend 18 HP. |
| Song | Turn off Stowe's household call. Run-noise arrivals at the glare can still be cage-tenders of their own. |
| Colour | Show Stowe's moves throughout the glare. Other figures still read by their own light. |
| Warmth | Cancel Stowe's first committed blow once. Its forecast shows the stop even if the wall would have caught it. |
| Door pin | Open the way when the fighting ends. It takes the story's own exit at the cage. |

[Story synthesis §§5–7 and 13](../story/synthesis.md) · [Picked print](../style/packet.md)

## Every proper name checked against “Belongs to one game”

- **Held Stroke, Deep Edge, Archfall, Wide Lamp, Pick, Split Edge, Brace Bar, Set the Edge.** Each is clear of the merged list's founder, deckbuilder and first-game entries. Wind, Lean, Release, Ring, noise, force, Guard and Drowsing are ordinary work and fight words here with the meanings above. Ring names the audible strike and its bill.
- **Drystone Wall, Lampstone, Pail of Daylight, Prop** are the story's objects. **Whetstone** is the generic implement from synthesis §13. The merged list reserves Backpack Hero's card-name usage, so the card here reads **Set the Edge**. In use it sharpens the next edged stroke irrespective of position.
- **The Buried Sun, Wren, Aldous Stowe, Maren, Keld, the Hanging House, the Fell, the Salt, the Noon Hall, the Roots, the Noonmen, the Great Tor**, and all the encounter names in the population above are the synthesis's names (§10). Their words and looks are clear of the merged list as used here. Slate, quartz, bluesilver, salt-iron, salt-block and roots-metal use the story's materials and the print's cuts. The item names and module keys carry no title or hook words. 
- The names of researched games appear only in comparisons. Play draws on organic figures, carved terrain and light in ink from the picked packet. [Research's merged list](../research/research.md#belongs-to-one-game) · [Story naming pass](../story/synthesis.md#10-every-proper-name-checked)

## Decided in your seat

| Choice | Alternative considered and reason |
|---|---|
| Wren works one continuing stroke with all force bound to the action. | Banking free force would let a fresh hand spend it like energy. Keeping it makes replacement costly and creates a reason to size the wind. |
| Draw three fresh cards while the stroke stays up. | Retaining the whole hand would let Wren bank her best escape from any wind. A full row of new cards would spend more screen and reading time on faces she cannot keep. |
| Use, Wind, Lean, Release and Ring each commit the answer. Target at release. | A separate placement and Go sequence or a committed target would add staging or punish a wind because a target fell to a power. |
| Force rises in steps, with the Ring bill quadratic. | Pure doubling on every Lean invites waiting for a unique kill turn. A straight force gain and steep elective bill give better tools and extra strokes room to multiply. A killing Ring is allowed to escape its bill because killing the room before the next start is part of the loan. |
| Give HP to Wren and the enemies. Keep structures as interception, wear and triggers. | Independent structures with aim points would widen the rules and the stage. Stacking has a tangible result without a placement turn. |
| Partial visibility is a theme change to L8 under DESIGN §6.3. Keep L117's first tell and action delay, and print patterns. | Showing every move makes Fell light redundant and removes colour's job at the cage. Blanket concealment also hides what the story says is already visible. Defaults otherwise include no announced countdown and no fight after the seam. |
| Keep a found pail in the deck until it is used, then remove that card for the run. | Recurring daylight would undo the story's scarcity of the captured morning. A pail is a find the player can save for stone. |
| Craft in the house with one whole blank. A fighting dig is an optional rival use of the pick. | Midfight crafting adds a second choice layer and a second source of draw power. Relying entirely on between-fight digs loses the moment of greed under a shown threat. |
| Keep the kit as immediate changes to Stowe's kit, and the pin as a settlement fact. | Requiring Wren to play them in a sequence turns the kit into the first game's list. |
| Carry health and the house between fights. Use food for extra rests and individual stock for making. | Carrying broken walls locks a poor fight into the next. A shared coin price loses the choice of what to make from the find. |
| Compare paired combat fixtures before run routing. | Full-run bots would confound the new turn with an unevaluated pathing policy. The reported margin belongs to these fights. |

## Done

One defining turn, its independent risk bill, three archetypes with uncapped power cards, a complete replay and a reproducible three-policy probe. T3's promises and two forks are ready for synthesis. LN1, LN2, LN3, LN4, LN6, LN7, LN8, LN10, LN12, LN14, LN16 (4), LN17 and LN19 are taken through the three-act descent, copy checks, story verbs, existing research, naming, tunnels, worked probe, story order, fixed kit, fight interface, harness contract and independent scarce thing. LN5, LN9, LN11, LN13, LN15 and LN18 are not mine: first-game motion, art production checks, the T1 tree check, story-draft deliverables, style drafts and art files. LN16's other items stay with the picked style and its lane.

## Open

1. Search went 0/8 against Maren. A built Act 2 deck with authored tier growth still has to establish that the stair is passable. Read the answer pattern and tier curve before cutting player power.
2. The optional dig failed in the prototype. No policy took a seam to completion. The paired probe stops at combat and credits a find with a flat leaf bonus. Whether ore changes the next purchase enough to justify a turn under threat is the first run-layer question.
3. Wide Lamp failed the isolated Tor activation probe, even though it ticked in the main sample. Its solo proof against a neutral room and both harness power controls is open.
4. The margin comes from the throwaway pilots, one sample set, and preset decks and enemy patterns. A non-clairvoyant multi-turn reference pilot, the same hidden-intent twins on the chassis, and costs across a descent are unverified.
5. X4/X3 and the tunnel interface still have to land through the harness. The Tier 0 fold, save round trip, text proof and print panel remain implementation work.
