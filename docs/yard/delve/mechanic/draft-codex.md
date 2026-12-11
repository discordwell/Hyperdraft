# The King Below

## What is scarce

Room on the course is scarce because every card needs touching blocks, every thing that stands takes room from the next Work, and the place you give a card determines what it can do.

## What the send-back changes and what stands

Drive Home wants Hones to its left. The Fold wants a Drystone Wall between itself and Topple. Temper wants room for a Sledge. The first rewards a line of tools that stays put, the second asks when to trade a wall for a hit, and the third asks you to draw and lay a wide tool again while the best blocks stay occupied.

LN44, LN50, LN57, LN63, LN70 and LN71 govern this round. The owner saw every winning run turn into the same blow from the same starter card. Round 4 stopped counting fires but still counted ordinary things every deck builds. In the sixth play round every winning run used Drive Home for most of its damage. Keep its ceiling and give it an entry cost. With no Hones a stone Drive Home still hits for ten. The extra five stays fixed as the forge raises it. Raise the Fold and Temper through the cards they serve. LN2, LN3 and LN17 bind the turn and the measuring method. LN51–53 govern what needs reading on the actual build. LN10 and LN19 set the first round's seats. Their example, engine-size and simulation requirements apply, and the ruling to keep the course supersedes the first round's assignment of five different scarce things. LN62 confined round 4's repairs. Its warning about lucky filler draws applies here. LN71 now explicitly authorizes the rival routes.

The turn, four verbs, ladder, light, noise, meadow sizes, fork arms and round-six words travel together. The run remains the sandbox in LN48. Wren builds a house in the Long Meadow. The King sends things up at night to pull it down. Wren gathers, digs, brings the find home to make tools, and works down toward his door. The world and its figures use the kept voxel treatment.

## The turn

1. **Draw.** The course opens with four blocks on the meadow, five in the caves and six in the Old Country. Draw its length plus two, reshuffling discard when needed. At a fight's first shuffle, bring up to two cards that stand to the front in their shuffled order. Built things, used-up cards and ordinary discard stay in their own piles. Rubble takes a draw on Hard. Guard from the previous turn goes before the draw.
2. **Lay.** Lay any card onto a contiguous free stretch of its width, one to three blocks. Lift or move it until Work. Filled and rimed blocks are unavailable. When every otherwise free block is taken, you may lay over a built thing and send it to the discard at Work. Rime still bars its own blocks. The face is the last block while it is open and has ore. The preview shows the row, fires, effective tier, the seam's reach, damage and the next noise bill as far as the public state permits.
3. **Work.** Press once. Fire from Wren's end to the foes' end, one card and all its repeats before moving on. A card that stands joins the course as its first fire starts. Everything standing on the row fires again in subsequent Works. “Next” means the block immediately after a card's last block, even if empty. “To its right” means every later block. Repeats add, so two Swing Throughs that reach the same fire add two fires. A Mattock on blocks 3–4 is one card and ends on 4. A valid dig at the face replaces its hit. A killing blow stops the Work when the room is won. The forecast says which cards are left unfired.
4. **Clear the hand.** Discard ordinary plays and unlaid cards. Set a Prop and False Dawn are used up for the fight. The prop adds its block after the Work up to eight, with the face and draw following the length. A Lampstone lights as it fires, then stands beside the course and holds no block in future Works. A Drystone Wall breaks into discard at zero health. Raise the Fold at zero lies flat in place, catches nothing, then stands on its next mend.
5. **Take the answer.** Surviving foes act front to back. Hits meet Guard, then the walls nearest the foes, then Wren. Batter takes twice as much wall health, reach passes walls, and a blow from the meadow's dark passes Guard. Rime freezes the rightmost free blocks through the next Work. Wolves and the Great Tor snap when a newly laid blow leaves them alive in the absence of a standing wall. A snap meets Guard and gains no Rise. Something already standing, a kill, and a blow that stops the foe still draw no snap. A wall laid early turns the rest of the row's snaps.
6. **Settle.** Clear the room and any written reinforcement to win. A written wave can enter a cleared room at once. A noise tell alone never holds the room open. The seam pays every ore as the fight closes, and Struck Lode's loose ore pays with it. Fighting every enemy is a complete way through with the ordinary clear reward. Lingering earns no clear bonus. At zero health the run ends.

| Tier | Magnitude M | Dig D |
|---|---:|---:|
| wood | 3 | 1 |
| stone | 5 | 2 |
| bluesilver | 8 | 3 |
| lake-iron | 12 | 4 |
| roots-metal | 24 | 7 |
| each effective tier beyond roots-metal | +10 | +2 |

A tier on the card is permanent. A tier gained in the row lasts for this Work and stacks past roots-metal. Tierless effects keep their printed numbers. At the face, a Pick digs D and a Mattock 2D when its effective tier reaches within one tier of the seam. A plain bluesilver seam holds four, a lake-iron seam six and a roots-metal seam eight. A thing built on the face covers it.

A loud ore and a spike's ordinary ring each add one noise. Muffle makes digs to its right quiet and can quiet Struck Lode's falling ore. Struck Lode makes one loose ore per fire. The noise marks every third noise, counts all crossed marks and can wake at most one arrival from a Work. A tell shows at the next start. The arrival comes around the turn after that, sometimes a turn later, and acts on the enemy turn after the one in which it arrived. Each level above the first adds 30% of base health and two to each hit. The rim shows who the proposed Work would wake and how heavy it will be. It shows neither a due turn nor a countdown. The written wolf in the first fight has its own warning and may enter a cleared room. Any internal placement turn belongs to its kept tell, never an announced deadline. L75 rejects a hard five-turn clock.

Each act carries the noise it heard. Later fights can open with a tell for earlier digs and rings. Reset the count at the act seam. A layer cell adds one noise, or two beside a vein, when the run layer is wired. The variant makes rings one and a half noise. The bill arrives as foes. A spike on the row still gains one on every fire, with no top, and rings even when its partners are absent.

## The engine size

**M** for the one-dimensional row, on the research scale of roughly 300–1,500 changed lines. A free-target structure with its own statuses and targeting would take the audit's M-to-L path. These walls are row records with health, intercepted behind Guard through X4. Ore and noise use the audit's carried-resource path, already built by the modules. The three-rule round-five change is an **S** delta. The digging layer remains an **L** run-layer job for its topology and services. [Engine costs, section 3](../research/engine-costs.md)

The chassis supplies keyed randomness, saves, piles, tiers, intents, damage, Guard, statuses, waves, rewards, difficulty and fight results. Reuse the damage port, the row parser, legal blocks, staged drag, render, preview, beam, leaf cap and public sampling. Extend the three existing operations and the scale census. The card text, the missing-partner line and the preview should all describe the same computation as the Work. No new action or combat unit is needed. A wider beam can keep an early placement that pays only through a later fire.

## The example fight

**Wolves at the Door**, built module, Hard dev seed `1000213`. Wren starts at 70 health. The first two Starving Wolves have 16 health each. The written third wolf and the wolf a dig wakes are separate. Positions run from Wren to the foe.

| Work | Draw and row | What happens |
|---|---|---|
| 1 | The hand holds Lampstone, Drystone Wall, Cairn, Read the Grain, Swing Through and Pick. Lay Lampstone, Wall, Swing Through, Pick. | The second wolf shies. The wall stands at 10. The Pick takes 2 ore twice and fills the bill for one tell. The front wolf's bite takes 8 from the wall. The written third wolf enters. The Lampstone moves beside the row. |
| 2 | Draw Chisel, Rubble, Mattock, Pick, Drive Home and Cairn. Put Cairn on 1, Chisel on 3 and Drive Home on 4. The wall still stands on 2. | Cairn raises the wall's mend to 8 and Chisel's far hit to 8 on the third wolf. Chisel raises Drive Home another tier. A lake-iron Drive Home with zero Hones hits for 17, enough for the first wolf. The second wolf howls for 2 Rise. The third shies. |
| 3 | Draw Pick, Swing Through, Read the Grain, Mattock, Chisel and Drive Home. Put Chisel on 3 and Drive Home on 4. | The told fourth wolf has arrived. The wall mends 8. The Chisel nicks the fourth wolf for 8, and Drive Home kills the second for 17. The third wolf bites the wall for 8. The fourth shies. |
| 4 | Draw Pick, Rubble, Pick, Mattock, Chisel and Read the Grain. Put Picks on 3 and 4. | The wall mends 8. Each Pick hits for 8 and finishes one injured wolf. Wren wins with 70 health and takes the four bluesilver she dug. |

The first row could have hit instead of using Swing Through on the face. That trades early forge stock for fewer wolves to fight. Putting Pick ahead of the wall could draw a snap. Both differences belong in the preview.

## Growth systems, archetypes and routes

- **Width and depth.** A wider course makes room for partners, repeated fires and a dig. Set a Prop spends one place now to make one later. The draw and the decision to cover the seam grow with the same width.
- **Metal.** Ore raises a permanent tier. Roots-metal doubles lake-iron's M. Forging a wall or edge buys more when a route multiplies its magnitude.
- **Work order.** Read the Grain and Cairn raise the right, Chisel and Hone raise the next block, and Swing Through adds a fire. For L26, a stone Pick in the caves after a Cairn hits for 8. A Chisel between them brings the Pick to 12 and itself strikes the farthest foe. Both arrangements put the Pick before the face or after the seam is gone. Swing Through on a raised tool repeats that larger hit. Two removals through Tansy also stack. On Hard the eleven-card starter reserves two standers then draws four from nine. The chance of drawing both Chisel and Swing Through in those four is one sixth. Remove one Pick and it rises to three fourteenths. Remove both Picks and it rises to two sevenths. The second removal buys more than the first and leaves only Mattock to dig. Each removal costs a service visit. This gives L26 a deck-manipulation example without adding scry to combat.
- **Persistence.** Built things fire again. The spike's count multiplies the magnitude of the partners it feeds. Those blocks stay occupied, and widening is often what makes a second payoff fit.
- **House and keepsakes.** A wider starting course, a free first-block repeat, a starting Hone or a stronger dig all change which part of a deck can grow first.

| Archetype and route | Scaler | What the player arranges and pays |
|---|---|---|
| **Hones** (`hone`) | Drive Home hits for `5 + M × (1 + n(n+1))`, where `n` is the number of Hones standing entirely to its left at its fire. | Zero Hones gives M+5, one 3M+5, two 7M+5 and three 13M+5. At stone those are 10, 20, 40 and 70. Put it immediately after a Hone to gain a tier, or trade adjacency for a Swing Through. Other cards, other standers and Hones to the right add zero. A fresh Hone to its left counts once it stands. Temper cannot raise Drive Home. The Hones use places that could have held walls, Guard or a dig. |
| **Mason** (`mason`) | Topple reads the health of walls it will throw down. A Fold to a wall's left multiplies the wall's contribution by `1 + 4g`, with `g` the sum of growth on Folds standing entirely to that wall's left. | Put the Fold, one or more Drystone Walls, then Topple in that order. Guard or mending keeps the wall worth throwing. A stone wall at 10 health and one Fold at growth one yield a 50 hit. If the wall mends to 15 and the Fold reaches two, it can yield 135. Other walls contribute their own health with their own count. Topple discards the walls it threw before making the hit, as before. A flat Fold adds nothing until it stands again. The Fold itself mends normally and is never thrown by Topple. The standing block, rings, delayed draw and giving up cover just before the foes act are the price. |
| **Edge** (`edge`) | Temper gives three tiers per point of its growth to tools to its right when a Sledge is laid to its right this Work. | Leave three touching blocks to the right for Sledge. Pick, Chisel, Mattock and Sledge to that side can take the tiers. Multiple eligible Tempers add. Repeat Temper before the tools to grow the count faster. At growth two a stone Sledge becomes roots-metal +3 and goes from 12 to 110 per foe. Swing Through can repeat it when there is room. Without Sledge, Temper still takes its block and rings. |
| **Lamplight** (`lamplight`) | Dazzle grows with lit targets, each at the card's tier. | Put Lampstone or Light the Room before Dazzle to reach the back row, then raise or repeat it. Lampstone costs a block for one Work. Light the Room keeps its block and noisy old pulse. False Dawn stops night things, which excludes the Old Country's Lamp-eaters. The held pulse is a separate source of damage that still grows by itself. |
| **Lode** (`lode`) | Burst the Vein reads the total ore dug or shaken loose this fight. | Leave the face open for a tiered Pick or Mattock, repeat and muffle the dig, and spend blocks on Burst as it comes around. Struck Lode adds loose ore and a hit per ore mined while it stands. A full plain meadow seam alone buys at most four damage per foe per Burst. Struck Lode's original pulse and bill stay. |

Chisel reaches the farthest foe at M and raises the next block. Pick hits the front for M. Mattock hits the front for 2M+2 or digs twice D. Sledge hits every foe for 2M+2. Brace gives M+1 Guard. Ordinary Wall starts at 2M and mends M. False Dawn deals ten to each night thing and stops its next move. Dazzle hits lit foes for M+1. Light the Room deals five per point of growth to each foe. Struck Lode deals three per point of growth to each foe, plus three per ore from a live dig. Burst hits every foe for the ore count without spending it. Start with two Picks, Mattock, Chisel, Swing Through, Read the Grain, Cairn, Drive Home, Wall and Lampstone.

Variety has a use without a typed list. One Lampstone can lower Ravenous and let Dazzle hit the back. Brace keeps a mending wall alive. Rise, Ravenous, rime and a stopped move reward different answers. A keepsake can help a single job. The deck still needs a line that digs and one that survives. For L21, a keepsake can make one more block available. For B1.4-risk-relics, the pool can offer a wrapped handle that takes one extra ore on the first dig in a fight and quiets it, and a pad for the first spike that lets it gain an extra point without a second ring on its first fire. Those are pool effects. The evidence equips no new keepsake.

## Hidden intent and its answers

| Where | Visible answer |
|---|---|
| **Long Meadow, behind the front.** The front stands in Wren's lamp. A dashed intent behind it flags a Guard bypass. | Lay Lampstone or Light the Room before the hits to remove the bypass and make each night thing shy once. An early wall absorbs an unseen bite. False Dawn stops night things. |
| **King's Stair.** Cave light shows intents. An unlit night thing hits harder from hunger. | The plate says Ravenous. A light set before the blows takes it off. |
| **Old Country and the King's room.** Starlight hides unlit foes' precise next moves. | Lampstone or Light the Room shows the answer on the course and lights later Works. The sack lights the King's fight from the start. Read a printed cycle from the first move or stated opener, counting skipped moves. Brace answers reach. A wall takes batter at the posted harder cost. |

The Starving Wolf, Risen Stone, Thaw, Lake Eel, Crawler and Lamp-eater are weighted pickers. All other foes list their cycles. The Lamp-eater can reach past walls, so a wall by itself does not answer it. For the player-facing promise, show the possible incoming range and which defenses each unseen move respects. If the hand offers no visible answer to a random hidden pick, show that intent for this Work. This is a narrow exception to concealment under LN43 and B5.23. It takes no power from the light. The scratch probe keeps the built hide rule. It does not prove this exception or first-Work defense.

## The copy checks

- **Slay the Spire.** The choice is which footprints to occupy, what to keep occupying them, and how one Work fires them in sequence. Read the reference for the way preparation and a threat's answer give a multiplier value. No energy payment or immediate single-card play survives in the course.
- **Four Dollars.** Any legal card fits a free stretch of its width. Its own effect fires there. Clear foes and written waves to win. There is no symbol matching or typed objective.
- **Backpack Hero.** The course is a one-Work queue for played cards and lasts a fight for standing ones. Width, enemy response and the face drive the order. A packed inventory does not carry across fights.
- **Other near turns.** Shogun Showdown points a queue into a moving duel, Monster Train puts combatants on floors, and Noita constructs a repeating wand. Here Wren lays each hand around obstructions beside a seam, then pays for the commitment. The beast lane's story, research and style contain no defining mechanic to compare.

## The built things and what is made

Keld makes one thing from one stock choice. Show the new card or tier before taking stock. The forge uses the lowest held metal at or above the requested tier that can cover the price. It raises one tier for the kept prices of three bluesilver, four lake-iron or six roots-metal. A higher metal can buy an earlier raise. A lower one cannot buy roots-metal.

| Found | Made or raised |
|---|---|
| Stone | Drystone Wall, Cairn, Hone and Raise the Fold. A wall catches hits, a cairn raises the whole right side, a hone raises the next block, and the Fold puts weight behind a later Topple. Keep the measured Set a Prop stock rule: it uses stone. The timber shown in story section 12 depicts the brace that stock buys. |
| Lampstone | Lampstone, False Dawn, Light the Room or the house lantern. Set down a Lampstone, break a False Dawn once, or let Light the Room stand and ring. |
| Ore | Pick, Mattock, Chisel and Sledge at the metal's own tier, a raise in tier, Temper or Struck Lode. Ore keeps its material when carried deeper. A3 sets prices for making new cards. |

Put the seam on the final open face. Give a wall its health and show when it lies flat. The block front shows what is free. The meadow uses blue night, the stair teal moss and lake light, and the Old Country violet stone and ore-stars. Tier faces use material and color together. [Kept voxel look](../style/packet-voxel.md)

## The run and its map

Each act is a layer with the shaft home in sight. Dig left, right or down into an adjacent lit cell. All other rock stays shut. A path above or beside you stays usable as a tunnel back to the house. Revealed cells stay revealed. Use `MapRules` for depth and stop spacing. The reversible shaft and linked cells need adjacency alongside those bands.

- **Rows and width.** All three acts have eleven bands before the boss, two to three candidate cells across a normal band, and a solitary boss in the middle of the bottom. The story labels depths 1–12. Use `rows: 11`, `width: [2,3]`, `first: [fight]` and `through: {5: midpoint}`. Depth ten triggers its late scene over the next playable cell without consuming a choice. `beforeLast` can hold an ordinary fight, elite, find or a service bought back home. Put a linked stop beside its ancestor at or below the story's depth. Bypassing the ancestor can bypass both.
- **Fight stops.** Ordinary rooms pay their offered card choice and seam. Put harder fights at or below their story depth, no earlier than depth four. Mark the foes' greater threat and the pay on the revealed face. A harder route has a longer seam and a keepsake as well as normal rewards. A fight may grant a keeper's thing. Use named `fight` normal, named `harder` elite, a named `midpoint` pool and the act boss as `last`. Services start after the cold open. Keep harder fights and services from repeating back to back along one path.
- **Other stops.** A vein gives stock and makes noise. A find gives supplies, coin or the named keeper's thing. A person can give a tip or trade. `MapRules` supplies fight, rest, study and trade effects. A vein or find that resolves immediately with no fight uses the cell action. There is no dummy fight or one-choice page. Use story section 7's depth bands for its named finds and follow-ups.
- **The house.** Bunk, Keld's forge and Tansy's counter are here in every act. Walking home and looking cost nothing. Taking a service spends a stop in place of a room. A rest costs bread, the forge material and the counter coin. Build once per act. The lantern lights one further cell and lets the rim show two successive tells. The larder makes a loaf restore more. The workbench lets Keld work two pieces in one visit. Shelves widen stock and make one removal per act free of coin. Tansy gives a loaf each act. On the first morning Keld offers one of three keepsakes.
- **Spine.** Meet Marl at the old tunnel before the Great Tor. Find his lamp in the stair before the Mason's door. Carry the keystone from the Old Country midpoint to the King's hall. The bucket, horn, sack and shield each remove a keeper's help. The built stand-in's horn stops the call outright. In the story the horn removes the extra folk, and the King's own blow and call stay live, an A4 job. Carry the deck, health, stock, coin, keepsakes and what stands on the house. The pack stays yours until death restarts the run.

## The contract

**`course`**, role `defining`, `secondWay: false`. Save block length, built cards with positions, widths, health and spike counts, seam, loose ore, lighting and rime. The `run` hooks carry ore by metal and close a won fight. `init` only reorders the existing first shuffle. Keep `draw`, `intentHidden`, `beforeBlock`, `enemyOp`, `hooks` and `hub`. `canPlay` refuses immediate play. `endTurn.problem` validates a sorted `uid@block` row, `read` and `name` round-trip it, `cards` lists its cards, `menu` includes empty Work, `search.seeds` and `grow` supply legal prefixes, and `forecast` steps a public copy. `progress` rises only as the seam is dug. `check`, `observe`, `narrate`, `tell`, `hitWords` and `cardText` agree with resolution on a tier raised by the row, a block that has no room, each scaler's requirement and cards left unfired. The leaf prices ore and future yield at the existing health units and standing-value cap. Its Drive Home term counts Hones before the rightmost free block. `scales` reads the count for a card or returns an empty list. Declare standing Hones to the left, wall health to the left, ore dug, lit foes, Fold growth when Topple throws a wall to its right, Temper growth with a Sledge, and `turns` on the four growing standers.

**`noise`**, role `risk`, `secondWay: false`. `check` validates tuning and arrival kind. `init` makes a fight's ledger from this act's inherited count. `observe` and `narrate` show the tells. `value` prices the owed arrival. `turnEnd` hears only course `dug` and `rang`, charges each once and records a bill. `turnStart` rolls the arrival from the keyed stream and calls the chassis. `run.close` carries the total. `writes` declares its own state, arrival and Rise. The risk module neither imports the course state type to write it nor mutates its row, tiers, ore, rime, walls or light. A guard test can snapshot course state before and after each noise hook, including a Work that crosses several marks and ends the fight.

**Gate and plan.** The T3 gate reads X4 fit, three or more growth systems and disjoint ownership. The plan names `course` and `noise`, the five growth systems and route tags above with count and partners (use the module’s archetype data), Rise and Ravenous as statuses, rime as a blocked-place rule, and noise as risk. Preserve promises 1–24 and 26–27, including `light.order`. Rewrite 25 for Hones, and append one testable promise each for the Fold and Temper. Plant a freshly built Hone on each side, a repeated Drive Home, a broken wall that removes a Topple contribution, two Folds that add, and a Sledge on each side with a replenished hand. Show a wall receiving a tier-raised mend before its health is multiplied by Topple. Retain the first-hand, tier-agreement, noise-isolation and forecast round-trip examples. The stacking example for two deck removals belongs in `engine.promise-examples`. The hand and the two removal offers are its fixture.

| Fork | Arm to carry |
|---|---|
| `fell-turn` | `flat-wall-leaves`, four blocks and up to two first-hand standers |
| `fell-light` | `lamp-free`, still lighting from beside the course |
| `spike-bill` | Open as `ring-and-a-half`, read health, Works and acts cleared in ordered runs |
| `walls` | `guard-first` |
| `won-fight` | `as-decided`, a written wave still comes. The waiting arm stays in the run-layer work |
| `seam-pay` | `as-decided`, by ore |
| `course-length` | `as-decided`, 4–5–6 |
| `draw` | `as-decided`, course plus two |
| `dig-price` | `forge-cheaper` |

**LN70.** Before a slice the harness should ablate each ability, including every starter, independent of rarity or declaration in `scales`. Attribute hostile HP removed directly to the ability, with Guard and overkill removed, and print gross hits beside it. Compare the bare starter, ordinary drafts, a named build and the same seeds with one ability held at its plain floor. Print win changes and source shares for the run and each act. An intended spike can pay in an arranged deck. An ability that trades little for a large lift alone or amid filler, or that monopolizes ordinary-deck damage and whose removal collapses those wins, should fail. Test with a deliberately bad starter even when it was never taken as a reward. Preserve `bold.routes` and `bold.one-route`. The cutoff and statistical criteria for the new check belong in `yard/harness/targets.ts`. This draft's patch measures the source split but installs no gate.

## The simulation

Run `node docs/yard/delve/mechanic/draft-codex/sim.mjs` from the repository root. No imports, installs or workers. The saved stdout is [output.txt](draft-codex/output.txt).

| Place | Named fights |
|---|---|
| The Long Meadow | Wolves at the Door, Walking Rocks, Under the Floor, Bear in the Hill, Three Wolves, The Ice Cave (elite), The Great Tor (boss) |
| The King's Stair | Out of the Lake, The Shell-Beast, Crawlers, Watch on the Shelf, Shell and Eel, The Thing in the Lake (elite), The Mason (boss) |
| The Old Country | His Folk, A Mender at the Wall, Lamp-eaters, The Menders' Yard, The Shield-bearer (elite), The King (boss) |

Ten fixed seeds per fight, `17, 41, 73, 131, 191, 257, 311, 401, 487, 563`, with an offset of fight index × 1009. Each pilot sees the same row length, opening health, deck and seed per fight. Two seeds per fight use each route's deck. Random selects legal placements along the row. Greedy picks the best one-card improvement at each block and never revisits it. Searching keeps twelve partial rows as it lays left to right. Greedy and searching use the same forecast score of health, kills, persistence, ore and noise. They price a hidden random move from a fixed public representative, and never query its actual pick for the forecast.

| Pilot | Wins | Works | Capped |
|---|---:|---:|---:|
| Random | 81/200 (40.5%) | 1,348 | 0 |
| Greedy | 122/200 (61.0%) | 1,173 | 2 |
| Searching | 180/200 (90.0%) | 766 | 0 |

Searching leads by 29.0 percentage points. Reverse only the one-block cards in the chosen row, keeping the same occupied footprints and other cards. 498 of 529 non-identical reversals change the forecast by at least one leaf point, or 498 of all 766 searching Works. The change can favor either order. This directly samples where placement changes the result. It is a separate unit from the built first-minute fork.

The focused probe uses the first four seeds, 80 fights per route per arm with the same searching pilot. The deck includes common tools and the scaler. Add the named partners or three randomly selected cards, or add nothing. Stress both sides' HP sixfold and play up to nine Works. Read raw route damage per observed Work 7–9. Fold measures Topple, Temper counts Temper-fed tool hits and Dazzle and Burst count just their own hits. The HP stress and overkill convention are part of this throwaway probe.

| Scaler | Alone | With partners | Among random cards | Named partners |
|---|---:|---:|---:|---|
| Drive Home | 19.26 | 81.73 | 15.51 | Two Hones, Swing Through |
| Raise the Fold | 0.00 | 268.64 | 28.48 | Drystone Wall, Topple, Set a Prop |
| Temper | 0.00 | 136.40 | 41.11 | Sledge, Mattock, Swing Through |
| Dazzle | 43.63 | 52.05 | 37.18 | Lampstone, Light the Room, Swing Through |
| Burst the Vein | 1.90 | 29.00 | 7.35 | Struck Lode, Mattock, Muffle |

Fold's partners end 46 of their 80 fights before or on Work nine. Only 121 of a possible 240 late Works are observed in that arm, so the late mean is a conditional number. Filler can draw a partner. Dazzle's lead over the ordinary Lampstone already in its deck is modest. The test uses draft foe sizes with fixed tier and health by fight, and simplifies some intent and reinforcement handling. It carries no forge, rewards, keepsake, persistent act noise or route through the map. Its Work cap is for measurement and has no gameplay meaning.

## The built module's measures (LN71)

### Fight lab

The final patched module read eight scalers and zero unread module cards. The lab's `t2` played the Ice Cave, the Great Tor, the Thing in the Lake, the Mason, the Shield-bearer and the King on Hard. Seed 6, 12 fights per stressed arm and 6 per quick arm, two workers, four filler draws. Growth is the lab's late damage per Work divided by its base deck's early damage per Work. The line and default windows are in `yard/harness/targets.ts`. The lab reads the starter's tier. It does not model the forge. [Harness unit HJ](../../../../yard/notes/harness-HJ.md)

| Scaler | Alone | With partners | Among filler | Lab partners |
|---|---:|---:|---:|---|
| Drive Home | 1.49 | 5.62 | 1.81 | Three Hones |
| Raise the Fold | 0.86 | 13.50 | 1.35 | Topple, with the starter wall |
| Temper | 0.80 | 29.24 | 1.20 | Sledge |
| Topple | 1.11 | 13.50 | 1.68 | Raise the Fold |
| Dazzle | 1.82 | 1.50 | 1.98 | Raise the Fold, Temper |
| Burst the Vein | 1.10 | 1.10 | 1.67 | None. Beside Struck Lode it reads 4.06. |
| Light the Room | 5.28 | 11.67 | 6.30 | Struck Lode |
| Struck Lode | 3.42 | 11.67 | 4.02 | Light the Room |

The lab counts three separate arranged routes. Topple and Raise the Fold are one. It calls Light the Room and Struck Lode self-starting, with Burst the Vein riding their route, and Dazzle fails to clear the line. Their own rules were held by the send-back. The final read covers one filler seed, chosen because it exposed round 4's failure. LN63's full twelve-seed spread remains open. The lab's whole-run sampler was off. The balance-read player below supplies the whole-run evidence.

### Whole Hard runs

The strong player in balance read section 3, `drive.ts`, T2 beam 60, ore valued at three times the leaf's usual price. All arms use Hard Rubble, real damage and blockers, the existing draft offers and real forge raises on the built stand-in board. The wall and foe sizes, light, noise and draw are the same across arms. The ready arms start with equivalent-sized decks at the starter's tier, deliberately exchanging cards for the intended route. The reward-only arms start unprepared. On the mason and Temper reward-only arms a Pick takes the place of Drive Home so neither can use it. Event attribution is by the actual attack source. Gross hits include enemy Guard and overkill. HP shares count health removed only. Mason is Topple damage, including any hit from Topple without a Fold. Temper is the whole hit of an edge carrying Temper's bonus, including the edge's base part. These are shares of qualifying hits, not counterfactual marginal contributions.

Confirm indices `[1800,1900)`, 100 runs per arm, 900 runs total. Arm outcomes are paired by seed. Earlier dev indices `[152,182)` exercised the final rules in 150 runs. Prepared mason won 8/30, prepared Temper 3/30, prepared Hones 15/30 and both starter arms 0/30.

| Arm | Act 1 clear | Act 2 clear | Run wins | Drive Home gross / HP | Topple gross / HP | Temper-fed gross / HP |
|---|---:|---:|---:|---:|---:|---:|
| Starter, tools forged first | 74 | 0 | 0 | 20.0% / 20.6% | 0 | 0 |
| Starter, Drive Home forged first | 74 | 0 | 0 | 34.3% / 35.2% | 0 | 0 |
| Mason ready, Drive Home out | 30 | 21 | 19 | 0 | 83.5% / 47.3% | 0 |
| Mason ready, Drive Home held | 74 | 51 | 19 | 7.6% / 17.3% | 75.9% / 44.5% | 0 |
| Temper ready, Drive Home out | 57 | 50 | 11 | 0 | 0 | 78.7% / 70.1% |
| Hones ready | 100 | 89 | 47 | 83.9% / 79.8% | 0 | 0 |
| Mason reward offers, Drive Home out | 70 | 14 | 5 | 0 | 59.3% / 22.5% | 0 |
| Temper reward offers, Drive Home out | 49 | 12 | 1 | 0 | 0 | 35.3% / 25.3% |
| Hones reward offers | 89 | 32 | 2 | 56.6% / 52.1% | 0 | 0 |

Lamplight and Lode contributed zero in these decks. In wins only, the no-Drive mason's Topple accounted for 50.5% of HP removed in the ready deck and 33.3% in the reward-only deck. The equivalent Temper-fed shares were 76.5% and 60.8%. With Drive Home retained in the mason ready deck, it accounted for 14.4% of HP removed in the wins, and Topple for 46.9%. The Hones ready deck's Drive Home accounted for 80.4% of HP removed in its wins. Every winner in the mason arms dealt some damage through Topple. Two prepared Hone runs stalled. No other arm stalled or capped.

The prepared rival routes win entire games without Drive Home. They also win through reward offers under these take rules, on far fewer seeds. The bare starter cannot clear Act 2 in this confirm sample. Act 1 clears only 74/100 in both bare policies compared with the earlier Hard reference. Keep the sizes. The change in actual difficulty is a remaining regression, and the new first-minute fork read is still owed.

The main launcher reported a shell EOF after the last arm because its scratch script was edited during execution to add the separate Drive-Home-held comparison. All eight arm files have their complete seed span and matching completed metadata. The saved launcher parses, and the ninth arm completed using it.

The first design trial used a two-wall mend and a one-size Drive Home floor. Neither bare nor mason won in the first confirm sample for that version. Replacing the two-wall requirement with the Fold–Wall–Topple arrangement made the route fire in live runs. A two-size Drive Home floor then let forging it first account for 52.1% of enemy HP removed in a no-partner starter (100 Hard runs, earlier confirm band [1700,1800), zero wins). Keep the five fixed points outside the Hone multiplier. The same code now prices a tier raise through the ordinary core tier and makes the extra material worth most when a Hone was actually built.

### Reproduce

Use the lane at `b466a9722` as the source for a fresh scratch copy. From the repository root, put `B` at this draft's folder and `S` at the assigned scratch folder. Keep `YARD_LOCK_SLOTS` set. Use the workspace links in a local copy while sharing the existing top-level dependency store for reads.

```sh
B="$PWD/docs/yard/delve/mechanic/draft-codex"
mkdir -p "$S/copy/yard" "$S/out"
rsync -a --exclude '/node_modules/' --exclude '/runs/' --exclude '/playtests/' \
  --exclude '/packages/client/dist/' yard/ "$S/copy/yard/"
ln -s "$PWD/yard/node_modules" "$S/copy/yard/node_modules"
cp docs/yard/delve/mechanic/synthesis/r3/locked.ts "$S/copy/yard/notes/locked-r5.ts"
cp "$B/whole-runs.sh" "$S/runs.sh"
cd "$S/copy"
patch -p0 < "$B/probe.patch"
cd yard
pnpm discover:routes --game './games/delve/content/index.ts#game' --runs 0 \
  --workers 2 --seed 6 --fights 12 --quick 6 --shortlist 4 \
  --out ../../out/routes-end.json --cache ../../out/routes-cache-end
sh ../../runs.sh dev 152 30 bare-drive-first bare mason-ready temper-ready hone-ready
sh ../../runs.sh confirm 1800 100 bare bare-drive-first mason-ready temper-ready \
  hone-ready mason temper hone mason-drive-held
python3 "$B/damage.py" ../../out/confirm-1800-*.jsonl
node notes/delve-balance/read-trace.ts 1000213 1 \
  --forge chisel,mattock,pick,wall,sledge,dazzle,brace,drive
pnpm exec tsc -p games/delve --noEmit
```

The patch is for measurement. Its extra hit events stay in the scratch playback log. Its source split and the shell lock wrapper add no rules to the game. The typecheck passed on the final scratch copy. The old behavior tests still assert the last round's counts. The full new gate examples are specification work for T4. Raw JSON, the lab report and cache, run metadata, traces and logs are kept under scratch.

## Every proper name checked against Belongs to one game

| Used | Result of the check |
|---|---|
| The King Below, Wren, Keld, Tansy, Marl, the King, the Mason, the Great Tor | Kept from the story. No cast member, foil or title from the list. “The Mason” is a person, separate from the mason deck tag. |
| The Long Meadow, the King's Stair, the Old Country, the house, the keystone, the King's hall | Kept local names or objects. The world has this house, moon and stone sky. The keystone shuts one door and has no portal frame or recipe. |
| Wolves at the Door, Walking Rocks, Under the Floor, Bear in the Hill, Three Wolves, The Ice Cave, The Great Tor, Out of the Lake, The Shell-Beast, Crawlers, Watch on the Shelf, Shell and Eel, The Thing in the Lake, The Mason, His Folk, A Mender at the Wall, Lamp-eaters, The Menders' Yard, The Shield-bearer, The King | The story's and pack's fight names. None matches the research's named encounters, caves, region titles or opponents. |
| Starving Wolf, Risen Stone, Digger, Woken Bear, the Thaw, Lake Eel, Coiled Shell-Beast, Crawler, Stair Watch, Lake Serpent, King's Folk, Mender, Lamp-eater | Story section 12's kinds. The common animal and trade words have their own figures, no founder silhouette, sound or name. |
| Pick, Mattock, Sledge, Chisel, Drive Home, Brace, Swing Through, Read the Grain, Set a Prop, Drystone Wall, Lampstone, Cairn, Hone, Topple, Dazzle, False Dawn, Muffle, Burst the Vein, Temper, Raise the Fold, Light the Room, Struck Lode, Rubble | Kept card names. Hone is the trade word already chosen for this stone. The list's owned upgrade items, its adjacency item name, and first-game names stay out of the pool. |
| The menders' bucket, a horn, the lamp-thief's sack, the shield-bearer's shield, lampstone lantern, larder, workbench, Tansy's shelves | The story's own keepsakes and fixtures. None relies on the licensed work's effect, sign, color order or icon. |
| Work, course, Guard, Rise, Ravenous, rime, noise, face, seam, wood, stone, bluesilver, lake-iron, roots-metal, Hard | Kept terms. The ladder, attack words and materials use this world's own job and order. A dev fork's name is a report label. The player sees the rule it changes. |

The two other games and research comparators are named only in the copy check. The draft uses generic craft and trade words where the list permits them. “Crosscut” was a story suggestion. Drive Home remains the same card name and identifier.

## Carried from round 4 and dropped, with why

Keep the staged row, width and draw, tiers, port and search, persistent things including the four growing standers, seam and forge, noise's marks and later bills, place-specific light, all fork arms, Pack words and the meadow sizes. Keep the story's house, materials and world. There is one card pool. The carry-over of Dusk is as the historical alternative for the theme stop. A round on it would owe its own turn, proof and population. This seat implements no second mechanic.

Drop the triangular count of *all* standing things and the old account that rewarded every fire. Both let broadly good starter cards feed the strongest blow by default. Drop the Fold's direct damage on every mending wall, including itself. It now multiplies what the player throws. Drop Temper's bonus to a tool without a Sledge on the row. Its number still rises and rings as before. Keep the spike's uncapped upside, reduce the work it can do without a prepared row, and pay for that upside by losing room, cover or quiet. That is the point of keeping both P1 and the owner's later arrangement requirement.

The hard caps still have jobs. Eight places fit the kept row and draw. A point of loose ore per Struck Lode fire bounds permanent forge income while the pulse stays uncapped. One noise arrival per Work keeps high noise from creating several bodies at once, and the extra marks make that arrival heavier. The lasting upside belongs to a build already paid for. The Act 1 order, hidden-attack and first-hand readings from earlier rounds were evidence for the old counts. They do not certify this draft.

## The late notes

| Row | Disposition |
|---|---|
| LN1 | Taken. Three acts and the repository's harness. |
| LN2 | Taken. The course's scarce placement replaces the reference turn. |
| LN3 | Taken. Neither victory nor crafting completes a typed list. |
| LN4 | Taken. Dig, craft, build and survive are actions in the turn and the run, shown in blocks. |
| LN5 | Not mine. Four Dollars' motion. |
| LN6 | Taken. Use the existing research and its reference reasons. |
| LN7 | Taken. Original-world audit above. |
| LN8 | Taken. Shaft, home and one villain from the decided story. |
| LN9 | Taken for the palette and figure treatment as superseded by LN48. Art measures are T6's. |
| LN10 | Taken for the draft format, workable row, costs and simulation. The first-round assignments expired. |
| LN11 | Not mine. Research gate recovery. |
| LN12 | Taken. Use the current title and keep identifiers independent. |
| LN13 | Not mine. First-round story competition and its data. |
| LN14 | Taken for home, crafting and distinct darkness. The old sun, plot and vocabulary were superseded. |
| LN15 | Not mine. Art treatment assignments for the old story. |
| LN16 | Taken for a readable material face and clear silhouettes. The art treatment itself was superseded. |
| LN17 | Taken. Built lab and drive runner under the repository lock. |
| LN18 | Not mine. Old style-packet wiring and composition fixes. |
| LN19 | Taken for blind drafts with separate evidence. Its round-one scarce-thing allocation expired. |
| LN20 | Taken. Course, ladder jump, noise and caps, with the historical Dusk note. The new send-back authorizes three payoff changes. |
| LN21 | Taken. Reversible seat decisions recorded below. The maintainer advances stops. |
| LN22 | Not mine. Image plan and production batches. |
| LN23 | Taken. Preserve the fork arms, tests and directions as authored. |
| LN24 | Taken. Spec matches the X4 contract. |
| LN25 | Not mine. Client run-reader hooks. |
| LN26 | Taken. Reuse the real X4b members instead of stand-ins. |
| LN27 | Taken. Keep the snapping first foes and first-minute fork. No new gate reading claimed. |
| LN28 | Taken. Shaft, pack, carried noise and scarce house services. A1 owns wiring. |
| LN29 | Taken as evidence scope. Reference player and remaining fork studies are A2's. |
| LN30 | Taken. No curve or arrival retune. Keep the seam choice and the first-minute line as later obligations. |
| LN31 | Not mine. Slice composition, art and reading. |
| LN32 | Taken. Full-course override, Guard, snap and kept forecast. |
| LN33 | Not mine. Intro wire-up and graphics gates. |
| LN34 | Taken. Ordinary spoken lines and controls. No one-choice pages. |
| LN35 | Taken. Keep round-six word fixes and account for names, tier and space. Cold play is T5's. |
| LN36 | Taken. Keep forge tier names and the settled won-fight arm. The waiting arm is A1/A2's. |
| LN37 | Not mine. Shell facts, hand layout and graphics checks. |
| LN38 | Taken. Use the forecast member and keep told and owed risk public. |
| LN39 | Not mine. Motion, shell drawing and graphics gate records. |
| LN40 | Taken. Health, standing things, named marks and the kept words. A1 owns the run panels. |
| LN41 | Taken. The voice and newcomer constraints apply to the words here. |
| LN42 | Taken as calibration. Use the written owner evidence and respect the kept Hard curve. |
| LN43 | Taken. Keep meadow sizes and the ability to lift cards. Unanswered random hiding remains a build obligation. |
| LN44 | Taken. Three routes require different chosen partners. |
| LN45 | Taken. The story hands off boss, opening defense and harder pay. The boss and first-hand rules are held in the probe. |
| LN46 | Taken. Revealed choices and harder pay marked before digging. |
| LN47 | Not mine. Pictured intro and its production. |
| LN48 | Taken. Sandbox, voxel figures and short story. |
| LN49 | Not mine. Art manifest and screen tool. |
| LN50 | Taken. Kept story names and course rules, except authorized scaler changes. |
| LN51 | Taken. Print damage attribution in Hard runs. |
| LN52 | Taken. Preserve opening hand as built and keep the first-hit question open. |
| LN53 | Taken. Show move order and the answer to darkness. |
| LN54 | Not mine. A4's keeper and last-boss rework. Preserve its hand-off. |
| LN55 | Taken as an inherited concern. Clearing a full course remains possible. The partial-fill spiral stays open. |
| LN56 | Taken. Strongest identified pilot for Hard. No overall tuning verdict. |
| LN57 | Taken. Declare course counts to the lab. |
| LN58 | Taken. The fixed-tier lab needs the forge and damage share evidence from runs. |
| LN59 | Not mine. A2's replay of human Act 3. |
| LN60 | Not mine. Earlier art-round scratch collision. This seat used its own scratch. |
| LN61 | Taken for process cleanup. No graphics gate run from this seat. |
| LN62 | Taken as prior evidence and the reason to read filler separately. Its round-four fence expired. |
| LN63 | Taken. Require rival lines and state the actual sampling of filler. |
| LN64 | Taken. Keep the leaf cap and count the revised partner before the likely landing block. |
| LN65 | Taken. Preserve the Ice Cave and order rule. The new order statistic is not the old confirm measure. |
| LN66 | Taken. Do not change the lower-act opening hands or retune Hard in this patch. |
| LN67 | Taken. Keep the printed move order and name weighted pickers. |
| LN68 | Not mine. Graphics reference floor. |
| LN69 | Not mine. Art provenance. No absolute paths in the deliverables. |
| LN70 | Taken. Design the ablation-based dominance check, still to be built. |
| LN71 | Taken. Raise the Fold and Temper lines, change only the named rules, and compare actual Hard runs and shares. |

## Decided in your seat

- **Drive Home.** Count Hones before it. Counting every structure gave filler the engine, and counting fresh fires paid for going last. To overrule, replace the single counter and its matching leaf, text and scale declaration. Preserve the ordinary damage-share comparison in both forge orders.
- **Mason.** Use the Fold to multiply what Topple gives up. An earlier arm needed two Drystone Walls to survive on the right. It rarely assembled in real play. Direct automatic mend damage was easier to start but asked little once built. Overrule by changing the Fold operand and re-reading each room and the Hard run under the same arm. Leave ordinary wall health, paying a ring, and Topple's discard intact.
- **Temper.** One wide named tool enables the growth, rather than just having damage cards of any shape to the right. Overrule by naming a different eligible tool and measuring the arrangement, ordinary draws and run wins again.
- **Names.** Keep Drive Home instead of Crosscut because the old blow still exists on an ordinary draw. Rename its displayed face only to overrule. The internal key travels with saves.
- **Sampling.** Keep all twenty story fights in the throwaway probe and the lab's actual boss and elite census for the module. Prebuilt arms show the high route under equal starter-tier costs. Offer-only arms separately test whether that deck can be found. Overrule the loadout by passing different swaps or caps in the saved runner and report which proof that changes.
- **Timing.** Keep the fog and the fork arms. The UI exception for a hidden random foe with no visible defense takes precedence at display time under LN43. Overrule only by showing a different legible answer to that exact unknown move.
- **Tunnels.** Use three visible directions at most and eleven pre-boss bands to fit the story spine. A one-way preprinted graph would lose the home trip. A1 can change the width or use a different internal graph representation while keeping the chosen three-way dig and house return.

## Done

One course design with three changed scaling rules, the full worked fight, a standalone simulation, and scratch-only evidence on the built module. The patch and reproduction scripts are beside the draft.

## Open

1. **The Hard curve and route access.** The final bare starter clears Act 1 in 74/100 and Act 2 in 0/100. This does not preserve the earlier curve for strong play. The reward-only rival decks win 5 and 1 of 100, far behind their ready arms. The evidence establishes the LN71 wins and damage separation, with the weak transition from ordinary rewards still visible. A2 needs the first-minute and floor-by-floor comparison against the same unmodified seeds, and A3 needs to establish how often good players can assemble the partners. Keep the owner's tuned meadow sizes.
2. **The full pool still has self-starting damage.** The lab found three arranged routes, two inherited automatic pulses, and no qualifying Dazzle route. Repeat across the full filler-seed spread and with higher forged tiers. LN70's independent build-stopping check remains harness work.
3. **The first Work, the King and the noise spiral.** The current concealment can still offer no answer to a random pick. The stage keeps the first-hand and fork arms. The later stages owe the no-answer reveal, the King still acting with the full kit, and a regression for the partial-fill noise spiral. The ordered spike-bill test and the light-versus-Brace fork also remain open.
4. **The map and house.** Shape, rewards and service choices are specified, but Hard evidence runs on the existing board. The tunnel actions, the scarcity and stacking example at Tansy's counter, and the keeper distribution still need the run-layer build.
