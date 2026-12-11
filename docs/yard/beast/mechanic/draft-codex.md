# Everybody Back In — One Cage Mouth

T3 · Round 1 · Draft Codex · 2026-12-10

## What is scarce

Two cues are scarce each turn because the Beast spends the same cues on leading a contestant, bracing the cage and protecting himself.

Pick one approach for the cage mouth, assign up to two cues as a set, then press End turn to catch whoever crosses into it before the other contestants act.

## The turn and the fight

**Cage everyone.** Set a cage where a loose thing is about to run. If it comes through the mouth and you can hold its door, it goes straight from the active fight into the cage. Empty the room and its doors of every contestant to win. The Beast never deals enemy HP damage. Every capture takes one whole live contestant and cancels its move. A spare latch has no effect unless another eligible contestant crosses. There is no overkill. The Beast loses the run when his own health reaches zero. Health carries between fights.

1. At the start, clear old Block, pay outstanding Overtime, then draw five. Use the normal draw, discard and shuffle rules. Swap one defensive card into the opening five if none was drawn. Read each contestant's current approach and its intent arrow to Left, Middle or Right, alongside the hit and any other effects. Its current approach indexes its next intent in its content table. Multiple figures can share an approach.
2. Pick the mouth and zero, one or two cues. Each drawn card contributes its printed cue once, with a contestant selected if it asks for one. **Hold the Door** is available once as a cue without a card. It braces the latch. One extra cue is offered as **Overtime**, for a bill quoted in HP. Move the mouth, change targets or lift any cue before committing. The display shows redirects, cages that will close, why a latch will fail, incoming harm after Block, and the bill. Chalk sticks in the tin count the cues.
3. End turn takes a snapshot of the announced destinations, statuses, doorway order and targets. Resolve direction changes, added Block and brace from that snapshot. One individual direction cue per contestant. Everyone Gets a Room takes precedence on its own targets. Check latch eligibility for every projected crossing at once. Reserve latches for eligible contestants in the posted doorway order, first arrival to last. The ordinary cage takes the first and has one latch. A sweep adds extra cages at the same approach. Close the batch and remove the occupants from the active board. Painted occupants remain as receipts.
4. Surviving enemies do their shown moves in doorway order. Redirect a foe now and its new position changes its next intent. The current move retains its announced hit. Spend Block on those hits in order. An unblocked net grants **Netted**, replacing two regular cues with one on the next draw. Overtime stays available, so two-cue Keter catches remain possible under a net. Netted clears at that commit. Feeders mark living survivors after their moves. All cards in hand go to discard except cards exhausted by their cues. If a wave enters on this commit, it waits until the next turn to act.
5. Overtime borrows a cue now and books 4 HP for the next turn start, between clearing Block and drawing. The risk module writes its bill when it hears the defining module's public event. It owes nothing if the room is won or the Beast is already down before the start. It still owes the bill across a wave change. No stack carries between encounters. Overtime can be free on the final cage and the preview says so.

**What the class means.** The mouth has to match the contestant's final arrow. A **Safe** hold needs the crossing alone. **Euclid** needs a led crossing. Change the destination from its announced lane or use a cue that explicitly invites the target. A **Keter** hold also needs a braced latch. Setting an arrow to its original destination makes no change. On a failed attempt, name the missing condition or “Cage full” before committing. Show the door swinging open, the missing bar in the latch, or the second contestant turned off by a full cage. The foe gets its move. A fully latched field cage leaves play and holds until transfer. Once a field cage latches, its occupant is secured for the run. The burned cage in the Offices is a story prop from an offscreen catch and never erases a credited catch. The Site's first breach already happened.

**How the room changes the crossing.** Hall moths turn toward the light on the neighboring approach. Nets threaten the next cue allowance. The Hall Monitor stands under a closed sign on one approach, keeping a stationary Keter arrow there until led out. The Counting Man counts in the cold open. Its fight gives it a dreadful reach keyed to its approach. A Safe hold can come with a heavier hit than a Keter hold. The Director's guards go in on earlier commits. Then her own hold uses the braced rule, with the observation page from the book Ruth passed out of her cell. Ruth reads it aloud at the close. Staff have listed procedures in place of specimen labels. The Beast's page crosses out his classes until the story finds the one who can hold others. His page grants no combat stat.

At the front gate the Porter opens his visible queue in script order as waves clear. His guards and arrivals supply the moves. He never strikes. When the last queued contestant is caged, the combat room clears. At the Beast's own cell in the ending, “After you” sends the Porter in first. The Beast sits down and the Porter holds the door from inside. That is the only hold that works on him.

## The hundred days

<!-- 2026-12-10 LN7: What happens if the Beast locks this contestant in a cage for a hundred days? Build the hundred days as given. -->

**Hundred-day challenge.** The travel cage goes to the Beast's block. Its shut cell is the contestant's cage for the episode. Put the offer on the door before it closes. Stay for a hundred complete days and win the posted prize. Chalk Day 1 as it closes. Save zero completed days and the promised prize with this contestant. In the challenge replay at the block, **Next day** completes one full day of holding and increments that cell's count once. Each cell keeps its own days. Replaying a save restores the count and prize. The contestant's public answer may withdraw them from the challenge before a day completes. Record **Withdrew**, pay no prize, and keep them in ordinary observation. The player may leave the replay and resume it later. On the hundredth completed day, pay the advertised prize to the contestant once, keep the cell closed and mark **100 days complete**. There is no combat or run reward for clicking through days. The Beast's own hold was interrupted one day before completion. The ending starts his next one.

**No-clock variant, played by default (L75).** Each filled cell gets one chalk mark, **Day one**. The block fills with separate contestants and their marks. Visiting advances no count. The hundred is the Beast's promise in the fiction, including the white room scene and his own wall. Nothing counts down or fires on an announced turn. Overtime is a consequence of a choice already made. The start event collects it without a clock. Default to this so the fight is judged by crossings and the story can keep its joke on every door. The challenge replay is a logged variant for the theme stop.

**Changes, newest first.** Set the no-clock variant as default for L75. The challenge variant keeps the owner's full hundred days. No number changed.

## The engine size

**S for core combat, M for combat rules and views together**, on the scale in [engine-costs.md §3](../research/engine-costs.md). The S parts are the off-board cage (rows 1 and 4), its public receipt (row 7), and the collection closed into run state (row 6). Marks, Overtime and the experimental cell replay are module state. Reuse the contract, waves on clear, forecasts on public copies, piles and exhaust, Block, damage and direct HP loss verbs, named relics, tier rewards and services. Approaches and the staged mouth are game views. A permanent latch needs no second unit kind, HP wall or skip rule for a held actor.

**T4 combat ask — T4-caged-defeat.** Extend `defeatEnemy(es, uid, how)` in `packages/core/src/engine/encounter.ts` and the defeat event in `events.ts` with `how: "caged"`. Carry it through the event fold, narration and view. Remove all selected UIDs before a single settle, with the removed UIDs passed for any applicable defeat triggers. Test that a batch cannot target the just-arrived wave and that the last cage wins at every tier. T7 maps the receipt to a cage portrait and uses the existing style ask T6-cage-stays to keep it onscreen.

**The Site plan is separate, L if built from the lead board.** Reuse the existing T2-site-plan ask for a forward floor graph with public kinds and hard-room flags. If still open, T4 names the dependency against core's run days, leads, action and save types and board view. A linear combat slice needn't implement the graph. Use flagged slots on clear-triggered waves at the gate. Use at most one flagged hard-room group per conditional wave, with no empty wave acted and no missed group lost. If the current builder drops any flagged slot at capacity, name T4-gate-queue against core's wave builder and test deterministic rollover with conservation of flags under the encounter's cap.

**T4 shop ask — T4-removal-eligibility.** If the shipped shop has no game-level removal test, let a room's removal rule refuse a card with a public reason in the shop's offer and action validation. The last reusable direction card has to stay in the deck so a singleton Keter can always be led and braced. This is an S rule in core's shop action path and should also apply to any optional room reward that removes a card.

The defining module publishes live route and attack numbers in its view. A module enemy operation calls chassis damage under the acting enemy, which the core forecast can watch. Its static op text names the kind of move. The game view and a pure preview of the same resolver show the lane and exact numbers. The risk bill is public through its module view and event. The nonlethal route measure needs a separate harness ask below.

## The example fight

**The Hall Monitor**, a Deep Cells Hard fight. Start on 32 HP. The Monitor is Keter, starts Middle, intends Right and hits for 8. The net guard starts Right, intends Middle and hits for 6. The Monitor has the first doorway mark.

1. Draw **Hide and Seek**, **Pick Another Door**, **Nobody Leaves Early**, **Go Back One** and **Protect the Prize**. Set the mouth Middle. Assign Hide and Seek to the Monitor. Its arrow moves Right to Middle. The preview shows it escaping through the unbraced latch. Add **Hold the Door**. The guard also points Middle and needs a led crossing. The preview now shows the Monitor caged, 6 damage and a net. Add Protect the Prize for 8 Block on Overtime. The two forecasts become “Net stopped” and “Pay 4 health next turn.”
2. Press **End turn**. Cage the Monitor before its hit. Block the guard's six. It ends in Middle and no net sticks. Next start, remove the remaining two Block and pay 4 HP. Draw **Hide and Seek**, **Hide and Seek**, **Pick Another Door**, **Nobody Leaves Early**, **Nobody Leaves Early**. The guard intends Left and a net for 5. Leave the mouth Middle. Pick Another Door sends it from Left to Middle. Leave the second cue empty and press End turn. The guard goes into the last cage without striking. Both names go on the block, the room pays its trophy and the Beast leaves at 28 HP.

The first draw also lets you cage the guard with Hide and Seek and use the other cue for Block. That saves the bill and leaves a Keter hold for the next hand.

## Growth systems, archetypes and routes

Three systems multiply across the crossing.

- **Deck and better faces.** Draft the cues your route needs and thin the ones it won't use. A better face puts a second pledge on Name Your Prize or adds 2 Block to a cover cue. Drawing feeders raises the count the payoff reads, and an upgrade multiplies the value of each draw. Keep the Prize squares the pledges fed to it. Bigger cover buys another setup turn.
- **Prepared contestants.** Waiting changes how many bodies can cross through one commit. Tempted raises a Block burst and can supply the brace. Distracted supplies an invitation, freeing the cue that would have changed an arrow. These marks have to be earned in each room. A trophy that adds latches makes each additional candidate worth more.
- **Trophies and borrowed cues.** Permanent tools relax latch and brace limits. A borrowed cue is worth more with a deck that draws profitable assignments together. It can advance another contestant's preparation or buy the defense that lets a culled, upgraded deck finish its setup.

**The Queue, `queue`.** Leave contestants loose long enough to mark them **Waiting**. **Join the Queue** marks a named survivor. **Save a Place** marks that survivor and others that ended on its approach. Setting up means leaving threats in the room, sometimes together in a lane you avoid caging. **Everyone Gets a Room** leads each Waiting contestant to the chosen mouth and adds one latch for each of them. Extra latches take any eligible arrival in doorway order. Consume every Waiting mark. Playing it forfeits all Block and brace from that turn's cues. Keter can spoil the sweep. There is no arbitrary cap on extra latches. You can cage most of a crowd in one turn and skip their attacks together.

**The Big Prize, `prize`.** Choose a dangerous contestant to leave loose. **Name Your Prize** puts one pledge on that survivor after it acts. **Double the Prize** adds two pledges if that survivor was Tempted before the commit. You may leave the offer posted through more attacks. **Keep the Prize** must be your only cue. It sends the target to the mouth, with a called crossing and a brace if any pledge was already on it. At P pledges, gain 2 + 2 × P² Block. At zero it just redirects and gives 2 Block. It wipes all pledges on all targets and exhausts until the next fight. The square is uncapped. The costs are the hits you take through setup, your other cues that turn and every offer you wipe. It can cage a hard hold and absorb the rest of a crowd's attacks. The partner-arm pilot failed to reach this payoff. The scripted witness supplies a build example and the seeded failure still stands.

| Status | Apply it | Read it |
|---|---|---|
| Waiting, foe, persistent and binary | Join the Queue, Save a Place | Everyone Gets a Room, Two Kinds of Prize |
| Tempted, foe, counted in pledges | Name Your Prize, Double the Prize | Double the Prize, Keep the Prize, Two Kinds of Prize |
| Distracted, foe, one crossing | Look at This Prize marks a survivor for its next crossing | Show Them the Door sends its target to the mouth and adds 4 Block if it was Distracted. Any latch reads Distracted as an invitation. |

**Two Kinds of Prize** gives 7 Block with both a Waiting contestant and a Tempted contestant in the snapshot, or 2 otherwise. The same contestant can carry both. It rewards variety with a fixed rider. Netted is the Site's net condition. The posted extra cue and caging the guard are the player's answers. Block is chassis defense spent as hits land.

**Trophies.** **Double Latch** takes a second eligible contestant, plus any sweep's extra latches. **Doorstop** supplies brace on a normal crossing and frees the Hold the Door cue. **Padded Harness** lets Overtime buy up to two extra cues on a single bill and lowers that bill from 4 to 2 HP. The forecast includes each change. The prizes keep their costs under these trophies. Keep the Prize still needs the whole turn to itself, and the sweep still forfeits brace and cue Block.

## Hidden intent

Nothing is hidden. The current destination, hit and extra effects appear before cue selection. The mouth forecast shows which moves will still apply. Future draw order is shuffled. Tips reveal occupants on a plan whose room kinds were public.

## The copy checks

Each work is named here or identified by its unique row in the [research list](../research/research.md#23-the-copy-checks).

- The ball-and-shake series (`capture-1`, `capture-2`) — A live crossing closes a cage deterministically and the contestant goes to a cell.
- Palworld (`capture-3`) — A fixed mouth takes the crossing. A full cell records the catch.
- The tape-recording game (`capture-4`) — Cover and arrows change the present fight. The camera follows the host.
- Monster Hunter (`capture-5`) — A fully dangerous foe meets the mouth. There is no preparatory health condition.
- Luigi's Mansion (`capture-6`) — An arrow and a latch decide a crossing in one commit.
- The beam-and-rift series (`capture-7`) — A foe has one hold. A failed latch leaves it its ordinary move.
- Undertale (`capture-8`) — Everyone crosses together under the same geometry and brace rules.
- Shin Megami Tensei (`capture-9`) — Prizes are plotted cues and public marks. The contestant stays a contestant.
- Dredge (`capture-10`) — Capacity means how many crossings the cage accepts. Transfer is automatic.
- The facility-management game (`capture-11`) — The collection records captures. Profit and decisions sit in fights and on paths.
- The library combat game (`capture-12`) — Ruth raises cards already in the deck from their pages in the book.
- The follower-settlement game (`capture-13`) — Occupants fill the cells. The floor plan is where the run spends its time.
- The camera-to-card game (`capture-14`, `comedy-38`) — The camera is a prop. New cards come from rewards or the tray lift.
- Magic (`capture-15`) — A latch is a completed catch, recorded independently of the card's zone.
- Hearthstone (`capture-16`) — A caught enemy is off the active board permanently in the default.
- Pandemic (`capture-17`) — Gate arrivals are the particular Hard rooms left loose, each handled once.
- Arkham Horror and Eldritch Horror (`capture-18`) — A door is a crossing or a visible arrival.
- Horrified (`capture-19`) — A common crossing rule applies throughout. Each procedure changes its circumstances.
- The color-matched exorcism board game (`capture-20`) — Lane movement and brace are deterministic public choices.
- Content Warning (`comedy-34`) — The viewers are dress. Overtime costs the Beast his own HP.
- The Cabin in the Woods (`comedy-28`) — The gate opens one listed arrival door at a time. Only still-loose contestants come through.
- The scream-and-laughter film (`comedy-30`) — Fright is in poses and words. Pledges track invitations made by the player.
- The competitive facility game (`genre-22`) — One life, one caging protagonist. The Foundation can go in the cage.
- The capture-and-extraction shooter (`genre-23`) — Climb to shut the gate from inside. The caught stay in their cells.
- The lethal dungeon-show novels (`format-38`) — The Beast hosts, catches and pays the prizes himself.
- The two-contestant television finale (`format-29`) — The hundred-day episode pays the contestant's posted prize for completed days.
- The reference deckbuilder (`capture-21`) — One set of target assignments and one mouth call settle a crossing, without mid-turn card plays or energy prices. Visible intent lets a player choose a defense. A visible map lets a player choose which risks to route toward. [Turn reading](../../delve/research/deckbuilders.md) · [Map and intent research](../../research/spire-economy.md)
- Four Dollars (`house-10`, `house-11`) — The Beast makes and fills cages through crossing and brace. A card is a single cue. Overtime charges a known HP debit for exceeding the cue allowance.
- Delve (`house-20`–`house-22`) — Cues target threats, or brace or cover. One snapshot decides the latches. Overtime brings nobody and the route goes up a branching floor.
- The house SCP game (`house-37`, `house-38`) — Solo play against the Site's occupants. A hold class specifies what catches someone this crossing. Marks feed optional card effects. Victory needs the last cage, and loss needs the Beast out of health.

## The built things and what is made

A **cage** is steel with a wide mouth. A **chalk mark** names its first day and tags the occupant's cell on transfer. Live arrows have separate chalk strokes. A **room door** marks the route, can be closed as part of a foe's visible approach pattern and can be opened by the Porter for an arrival. The **camera** sits on a shelf or cage and frames the Beast. It touches no game state. A **net** is a public intent whose unblocked hit costs the Beast one regular cue for his next turn. A **shelter door** encloses the staff by the Site's rule. He chalks it when he passes. It is scenery and a story flag.

| Made | Found |
|---|---|
| A card's better face | A page from Ruth's book, read in the Rest room. When Ruth is held, the Beast reads it himself. |
| Nan's stock | What staff have given her over the years, sent up the tray lift. |
| Prize money | Pockets, drains and drawers, and the Beast's own starting pocket. It buys things between fights. |
| A trophy | A Hard room, a store room or a boss's room. The offer shows its effect. |
| A cell entry | A shut door and a caged occupant, or a marked story observation hold. Two occupants may share a door with their own marks. |
| A tip | A chart, notice, page or watchtower view. Reveal an occupant of one eligible room or one gate entry. When none remains, show the substitute card reward before the optional step. |

Gloss frames the Beast's video. The play triangle says **End turn**, with “Like & shut the door” in chalk beside it. The thumbs-up, bell, view count and Route bar are dress. The oldest things recoil in idle and hit poses and mean every dreadful move they show. The captions play their fear against the Beast's cheery offer.

## The run layer

Climb the Deep Cells, the Offices and the Yard. Each floor plan comes off its guard post. It shows all branches and room kinds, from the cold open through the midpoint, final guard post, Rest row and boss. Only entering a room commits the fork. The Beast shuts the way behind him and his route stays in chalk. A Hard room's occupant is dealt when the plan is made. Walking past its row flags the occupant and adds a chalk arrow upstairs. Read every missed Hard room on the gate approach. Each goes through a clear-triggered door at the gate. Nothing disappears because of fight capacity. Ordinary rooms passed by show up in the yard's crowd scenes.

The key shows Fight, Hard fight, Unknown, Stores, Rest, Shop and Boss. A Fight pays prize money and a skippable card choice from one pool. A Hard fight visibly adds a trophy and better offers. Stores offer a trophy. An Unknown shows an optional action and its pay. Boss spoils are followed by the story seam and its heal. The first branches keep Hard fights and services back so the player has a deck and a reason to use a service. Each boss has a Rest row before it, so the player chooses which benefit they need for that fight.

Home is the same block each act. A Shop costs the encounter or other room on its alternate branch. Look for free, buy cards and trophies from Nan's tray lift, or pay her to remove a card. The deck keeps at least one reusable direction cue. Nan marks the last such card “Needed to lead a contestant” before the player can select it. Her prices rise in the Offices. Rest spends the bunk room on one choice. Sleep to recover health, or read a page to raise one card. See the better face and cancel before accepting. These services stay scarce even with money to spare.

After the first fight Nan offers one of three things for free. **Spare Chalk** adds a Hide and Seek. **An Envelope** adds 20 prize money. **A Padded Seat** heals 6 lost health. They offer more reliable redirection, buying power or a healthier start on the plan. Cells fill with the occupants and Day one marks from this run. A completed room writes each transfer and reward once. Ruth's release follows her story scene.

## The contract

### Defining and risk modules

| X4 member | Defining | Risk |
|---|---|---|
| `id`, `role`, `secondWay` | `crossing`, defining, false. It cages an entire fight at every tier by clearing the room. The flag denotes an independent alternate victory path. Empty goals, untimed waves on clear. | `overtime`, risk, false. |
| State and initialization | Plain JSON. By enemy UID, current approach, pending crossing and marks for Waiting, pledges and Distracted. Also Netted, the current base allowance and a monotone capture ledger with stable room/arrival IDs. Init may reorder the same cards for the defensive swap. Read initial approaches from content. Initialize arrivals on first use from their spawn slots. Run state is the list of cells keyed by room/occupant and, in the variant, each replay. | Plain JSON `{ bill: 0 }`. No run state. |
| `writes` | `["crossing", "piles", "enemies", "defeated", "outcome", "block", "hp"]`. Wave changes follow settle. Chassis writes go through exhaust, the cage verb, settle and Block/HP operations. | `["overtime", "hp"]`. Only player HP via `loseHp` at start. Both modules may read the immutable trophy and price definitions. |
| `turnStart`, `turnEnd` | Read Netted into the turn allowance after the risk hook. At end resolve the unordered set, apply Block, store crossing data for survivors, consume one-turn marks, exhaust its cards, emit `borrowed` with the price and remove the caged UIDs in one batch, then settle. Survivors' `enemyOp` moves them, deals the quoted hit and applies any earned marks. | Hear `crossing/borrowed` with logs on or off and store the price if the room continues. At the next start clear the bill and debit HP. There is no immediate collection or change to defining JSON or limits. |
| `endTurn` payload | `middle;b;17@3;24` means Middle, brace, card UID 17 assigned to foe UID 3 and untargeted card UID 24. Sort canonical IDs for serialization only. `none` uses Middle without cues. `menu` lists legal empty and one-cue plans. `problem` checks IDs, targets, arity, distinct instances, one sweep, one direction per target, exclusive payoff and allowance. `name` and `read` round-trip these picks. `cards` lists only selected card UIDs. `search.seeds` includes the three empty plans. `grow` adds one legal cue to a key, including cues with no immediate solo benefit. | No payload. |
| `observe`, `tell`, `narrate`, `endTurn.forecast` | Public doorway order, arrows, conditions and receipts. Use the same resolver on a public copy. Emit each cage, failed latch, cue and mark, with card/foe `about` if applicable. List each picked card once in `forecast` by canonical UID. | Show the quoted cost before commit, amount still owed on any open leaf, and the public debit on the next start. |
| `run`, `hub` | `run.close` merges cell ledger entries once on victory. `run.carried` shows “Held: N.” The challenge variant uses an explicit cell visit and one checked Next day action per day's replay. Terminal states remove that offer. Floor choices and ordinary services use room actions. | Absent. |
| Other members | `canPlay` routes cards to staging. `enemyOp` takes the content route/attack table and saved cue changes, calls `dealHit` on the Beast and sets Netted if a net hit lands. `intentHidden` false. No special `beforeBlock`, `cleared`, `coming` or `standing`. `progress` is caged count divided by caged count plus one while open, and 1 on victory. `value` prices future Block and extra cage opportunities from supported status marks, in expected preserved HP. Core already prices removal. | `value` is minus the unpaid bill on an open leaf and zero on a won leaf. No `canPlay`, `beforeBlock`, `draw`, `enemyOp`, `cleared`, `coming` or intent override. |
| `rules`, `tuning`, `check`, `cardText` | Name base allowances, draw, lanes, latches, classes and effect sizes. Validate cue targeting, route table, opening-defense availability, waves and absence of enemy HP damage paths. `cardText` words every cue at every tier. | Name price, extra allowance, pricing trophy and timing. Check positive integral pricing and that only the stated defining event incurs it. |

### `scales` census and the route-lab dependency

| Card | Grows with |
|---|---|
| Hide and Seek | `[]`. Send one named target to the mouth. |
| Pick Another Door | `[]`. Move its arrow one lane forward, wrapping Right to Left. |
| Go Back One | `[]`. Move its arrow one lane back, wrapping Left to Right. |
| Nobody Leaves Early | `[]`. Gain 5 Block. |
| Protect the Prize | `[]`. Gain 8 Block. |
| Join the Queue | `[]`. Mark one named survivor Waiting. |
| Save a Place | `["survivors sharing the named survivor's final approach"]`. Mark that group. |
| Everyone Gets a Room | `["Waiting contestants at commit"]`. Send those contestants to the mouth and add an extra latch per mark consumed. |
| Name Your Prize | `[]`. One pledge on the named survivor. |
| Double the Prize | `[]`. A fixed two pledges if the survivor already had a pledge. |
| Keep the Prize | `["pledges on the named target at commit"]`. The square buys Block and the first pledge supplies the invitation and brace. |
| Look at This Prize | `[]`. Mark one survivor Distracted. |
| Show Them the Door | `["Distracted on the named target"]`. Reads the flag for its fixed Block bonus. |
| Two Kinds of Prize | `["presence of Waiting", "presence of Tempted"]`. Both apply for its fixed rider. |

Hold the Door is a printed action without a card UID or count. The sim fires base faces. For T4, give either plain defense +2 Block when raised, give Name Your Prize its second pledge, and print the other faces as their base rules in the probe.

`pnpm discover:routes` reads module declarations and operation data, finds partners whose interaction adds more than their individual effects, and compares the scaler alone, with partners and among the same number of random cards. It merges routes that share machinery and records which decks ride each route. `bold.spike-proved` rejects self-starting growth alone or among filler against `routes.line`. `bold.routes` reads separate arranged routes against `routes.count`. `bold.one-route` reads prevalence against `routes.one-route` on the population named by `routes.least-decks`. The numbers live in [targets.ts](../../../../yard/harness/targets.ts).

The HJ numerator is enemy damage per turn in a stress fight. This pack deals zero enemy damage. T4 needs a harness ask against the discover package's route scorer, scaler census and bold readers for a nonlethal read. Count realized extra cages and HP actually prevented by the payoff. Run the same fight with the payoff and its count flattened, and retain the partner-only, alone and filler controls. Validate each unit against flat and arranged controls before setting a line. Use longer authored waves to test repeatability. Raising enemy HP alone cannot keep these rooms open. The existing `scales` names reads but cannot expose the module setters or convert Block and latches into realized value. The standalone numbers below are local readings. `mechanic.scales` is the T4 declaration gate.

### What `plan.ts` would hold

- `crossing`, `overtime`, `secondWay: false`, contract order and writes. Keep counts for cue allowance, actual cues, Waiting foes, pledges by foe, braces, caged UIDs, unpaid bill and flagged gate doors. Specify Cell One, the bunk room and tray lift as the places. Variants are `hundred-days` and `no-clock` (default).
- Promises with tier-0 examples. Protected two-cue Keter catch. Missing brace. Euclid whose arrow never changed. Equivalent cue orders. Full latch with excess eligible foes. Batched latches before wave entry. Arrival that waits. Netted reducing the next allowance. Overtime paid after Block clears, across waves, waived at victory. Risk hook leaves all defining JSON byte-equal. Day 100 pays once. No-clock chalk is inert. Every hard-room flag reaches the gate. Every tier has plain words.
- Forks and measures. Keep off-board secure holds and fully public intents. At T5 compare the logged day replay with default chalk by the share of players who can name a choice the days changed. Compare Overtime with a fixed cue allowance by the share of open-room offers accepted and refused, and whether the player correctly predicts a bill. Keep that comparison on health and avoid win-rate tuning. A choice used every time it is offered has failed the fork.
- Growth systems and archetypes are the three named above, tags `queue` and `prize`, the variety bridge and the status table plus Netted. The starter has no scaler. Start with three Hide and Seek, two Pick Another Door, one Go Back One, three Nobody Leaves Early and one Protect the Prize. Early acts use lighter single and paired threats. Later crowds and heavier repeatable pressure ask for earned growth. Fight data states hold procedure, attack and approach separately. The linked rooms use the story's flags.

## The simulation

[Source](draft-codex/sim.mjs) · [Printed output](draft-codex/sim-output.txt)

From the checkout root, run `node docs/yard/beast/mechanic/draft-codex/sim.mjs`. One process and thread, no packages. Each game starts at 32 HP with five cards drawn, two regular cues, discard and reshuffle, class rules, public transitions, nets, clear waves and Overtime. The gate uses the same two missed Hard rooms in every game. The policy games omit the shop, trophies, floor graph, upgrades, carryover health and story events. The cell fixture tests Day 99, Day 100, withdrawal and the no-clock state. The same fight resolver executes the Hall Monitor line and the prize witness.

| Act | Ordinary | Hard | Boss |
|---|---|---|---|
| The Deep Cells | Hall Moths, Two Guards, The Drain, Two Chairs | A Thousand Eyes, The Hall Monitor | The Counting Man |
| The Offices | Lab Rats, Nets, The Typing Pool, Lab Four, Overtime | The Copier, Every Warning | The Director |
| The Yard | Loose Dogs, Over the Fence, The Floodlights | The Motor Pool, Fog Over the Yard | The Front Gate, with the Hall Monitor and the fog queued |

**Method.** Random samples a mouth, number of cues and legal assignments. Greedy takes the best zero-cue mouth and adds the best legal cue, stopping when no addition improves its score. Search keeps a beam of 24 partial joint plans from all three mouths. It can pass through a zero-value first cue to reach a good pair. Both deliberate players use the same score for HP after any bill, catches, setup marks and nets. It looks through the enemy turn and known bill without sampling the next draw. The shared 16-card probe deck has the ten starter cards, both scalers and two of each scaler's feeders. A consequential mouth choice changes both the capture set and the HP outlook somewhere among the three mouths with the same cues assigned. It needn't make the alternatives equally good. A spike means at least two cages on a commit, or the Prize payoff prevents at least 10 HP on a commit.

**Population and headline.** 21 fights × 6 seeds = 126 games per policy, 378 in total. Base seeds 12, 29, 47, 68, 93, 117. Add 1009 times the zero-based fight index for the draw seed. Random choices use a separate stream. No game reached the 24-turn measurement stop.

| Player | Wins | Mean HP on wins | Mean turns | Consequential mouth choices | Games with a spike | Billed starts |
|---|---:|---:|---:|---:|---:|---:|
| Random | 35/126 | 18.57 | 3.06 | 161/385 | 1 | 75 |
| Greedy | 96/126 | 22.27 | 4.11 | 243/518 | 6 | 15 |
| Searching | 126/126 | 25.22 | 2.53 | 303/319 | 6 | 42 |

Search won 30 pairings that greedy lost, with zero the other way. The win gap is 23.81 percentage points. Search saturates and often finishes before setup can matter. The greedy mouth commitment means the result measures joint selection against a policy that fixes its mouth first. It doesn't estimate a gap against practiced players.

**Three readings.** 126 games per arm per scaler, or 756 more games. Searching plays all arms. Add the scaler to the same ten starter cards. For partners add the three named cards. For filler, draw three distinct cards uniformly without replacement from the small probe pool excluding that scaler. Filler can draw a genuine feeder. Record the highest actual fire in each fight, with unfired fights as zero. Height measures card output before wasting an excess latch or Block. The spike counts above measure resolved output.

| Scaler and height | Alone mean / max | Partners mean / max | Filler mean / max | Fights with positive height, alone / partners / filler |
|---|---:|---:|---:|---:|
| Everyone Gets a Room, extra latch offers. Join the Queue + two Save a Place. | 0.00 / 0 | 0.17 / 3 | 0.04 / 2 | 0 / 14 / 4 |
| Keep the Prize, bonus Block above its base 2. Name Your Prize + two Double the Prize. | 0.00 / 0 | 0.00 / 0 | 0.02 / 2 | 0 / 0 / 1 |

The Queue's spike is sparse. Filler sometimes finds the feeder. The Big Prize fails this reading. Its partner arm reaches neither the height nor the frequency of the small filler reading. In a separate script, 80 starting HP and prescribed hands let Name, Double and Double keep one guard loose through three moves in the Director's room. The witness drops to 12 HP before firing the payoff, then spends five pledges for 50 bonus Block, prevents 20 HP of hits and cages one guard. That's a rules example. All six route arms won every game with the searching policy. There is no live evidence here for route prevalence or balanced growth.

## Every proper name checked

The Site, cast and fight names come from the checked story. Card and trophy names are plain challenge formats or props. Use invented entries and original visuals, avoiding the first statue entry's likeness and other works with unusable art. No real host's likeness, voice or name, platform mark, real company or product appears in game text or prescribed art. The client's Credits drawer and the Credits page in the Beast wiki credit the SCP Wiki setting. Publish adapted game text, content, wiki and images in the Beast folders and art run under CC BY-SA 3.0 with a source notice in this repository. Any future borrowed entry needs its title, authors and source in both credits surfaces. The existing notice ask owns repository placement.

- `belongs.py check` on this draft. Exit 0, no output.
- `entries.py check` on this draft. Exit 0, no output.

## Decided in your seat

| Choice | Alternative and reason | How to overrule |
|---|---|---|
| One mouth, three directions, two cues | A weakening bar and a trap would ask how hard to hit. A crossing uses enemy motion as the opportunity. | Compare another crossing rule if staged forecasts show that players repeatedly misjudge where the cage can go. |
| Off-board permanent field holds | Reversible live holds would add a second layer of open threats. Closure is a physical result and uses the chassis clear. | If the owner wants a later breach, decide which door the Porter opens and retest the room-clear path and ending's cell record. |
| Hundred-day replay beside no-clock default | A combat turn per day would hurry the joke and make pressure a timer. Days belong on the captive door. | Select the logged challenge variant at the theme stop if days themselves ought to decide the episode. |
| Procedure class | More HP would make a difficult hold look like a larger opponent. A brace remains readable at any hit size. | Replace the procedure while keeping class independent of a stat line. |
| One sweep and one solitary Block burst | Two latch payoffs would share their pay. These ask for different setups and fees. | The Prize's failed arm goes to synthesis. Improve access to the first pledge or test longer useful setups while keeping the steep cost. |
| Next-start HP bill | A net bill would change the defining allowance. HP carries and reads on sight. | Compare other public chassis bills with the same later collection rule and L62 guard. |
| Gate waves and a story hold for the Porter | A locked final cage would break his rule. His arrivals exert combat pressure. | Make his own ending interactive only with the unlocked cell and the Beast staying inside. |
| One route room per service, one opening gift | Free raising and a permanent cue in the opening gift could swamp later budgets. The three choices meet a need the first fight can leave. | Change reward faces or values in the path data and retest carryover health. |
| Fixed short fights for the probe | A whole-run sim would add earned cards, tools and health to the explanation. Paired isolated fights let the turn show. | Test larger waves and next-draw planning at T5 alongside the original result. |

## Done

One crossing mechanic, two module specifications, a complete example fight, two route proposals with readings, the hundred-day procedure beside the no-clock default and a rerunnable fight probe.

## Open

1. The Big Prize partner arm did not spike. Its firing window and turn-to-turn setup need a pack test. The cohort ends quickly even without setup, and the pilot sees no future draw. The scripted witness used much more health and hand control than the seeded games. Two arranged routes remain unproved.
2. The damage-only lab cannot certify these payoffs. The nonlethal measure and controls need to land before the pool and strongest runs can be read against the route bands.
3. Search won every probe. Test heavier waves and pressure with earned decks and carried HP before taking any Hard tuning from it.
4. The cage event, the Site plan and identical preview on both surfaces still have to land. The pilot needs to keep enough unpromising first cues to discover paired plays.
5. The challenge replay has a local transition fixture. The theme stop still picks the variant. Credits and the share-alike notice need their repository and client surfaces.
