# CLK-3: the Clankers core, with the vanilla cards and FORGE as data

Wave 3. Depends on CLK-2 (merged in wave 2). No other wave-3 unit's work is needed, and this unit edits no file that exists today. Later units that build on it: CLK-4, CLK-5 and CLK-6 (ETHOS, MIRTH and BULWARK as data, waves 4 to 6), CLK-B1 (wave 5, the port, block solver and attack chooser on this core), CLK-7 (wave 7, the server and the bot-vs-bot loop switch to this core and the old engine is deleted), CLK-8 (wave 8, the client reads this core's legal actions and results), CLK-9 and CLK-11 (the card text and the wiki, from this core's data). Plan: `docs/draft-door/PLAN.md` §4.7, Clankers row CLK-3, and §4.9 items 76 to 81. Brief written 2026-12-13. Every line number below was read at `2851400b8` (wave 2 merged on `hd-bots`).

## Goal

The owner asked for the badly written code to be torn out, the breaks a player meets to be fixed, a good bot per game, and a wiki whose card pages are true. Clankers' engine cannot give any of these as it stands. Its private dispatcher drops the events cards return, so about 70 of the 240 deck cards' abilities never fire (`clankers.md` §1 item 9); its state lives in interceptor closures that a copy cannot separate (`clankers.md` §4, "What the engine gives a bot today"); it has no complete list of legal actions and checks little before it acts. The plan's answer is a rewrite as rules-as-data (PLAN §2.4): plain state, card effects as data run by one resolver, one `legal_actions` and one `apply`, and rules text rendered from the same data. This unit builds that core and ports the cards with no ability and the whole FORGE archetype onto it.

What a caller sees when it is done (a player sees nothing yet: the server, the bot and the client keep the old engine until CLK-7 and CLK-8):

- **A Clankers game is plain data.** `new_game(seed, seats)` deals a game; `pending(state)` says whose decision it is and of which kind (refill, main, attack, block); `legal_actions(state, seat)` lists every action that seat can take, and the ones it cannot take with the reason; `apply(state, action)` does one action and runs the game on to the next decision, or refuses with the reason and changes nothing; `clone(state)` is a full, independent copy; `outcome(state)` says who won and why, or that it was a draw.
- **A card costs what the player is told it costs.** The price after every discount is what the list shows and what a play is checked against. FORGE-Δ with 3 compute plays Ironclad Foreman (printed 4); today the engine refuses it (`clankers.play_refusal`, `src/engine/clankers.py:1047-1064`, compares the printed cost; the discount applies only while paying, `_spend_compute`, `:378-406`).
- **What a card says happens, happens.** Ironclad Foreman gains 2 scrap when it enters; Plant Foreman draws; Big Swing asks for its two targets and deals the damage; Tungsten Walker gets cheaper with scrap; armor absorbs; Reclaim pays for a solo part as well as a cascaded one. Each card has a behavior test registered for the wiki. In the old engine none of the first five happens (Ironclad Foreman, Plant Foreman and Tungsten Walker measured for this brief; Big Swing in `clankers.play.md` break 7; armor in `clankers.md` §2 item 8), and Reclaim pays only in a cascade.
- **A solo part dealt lethal damage leaves the floor, an ability's cost is checked before it acts, and a weapon dropped on a chassis without room lands solo and says so.**
- **The same seed deals the same game**, whatever the seats' ids. Today it does not (`setup_clankers_player` keys its shuffle on `rng_seed + hash(player_id)`, `clankers.py:295-300`, and a seat id is a fresh uuid).
- **Rules text comes from the effect data**, so it cannot drift from what the card does. Design notes printed as rules ("Vanilla heavyweight.") and a clause no card backs (Carbon-Steel Drudge's) disappear from the rendering.

## Read first

- `CLAUDE.md` and `ARCHITECTURE.md`.
- PLAN §1.3 (the port interface; `Action` and `Result`; the fork and its test), §1.6 (combat: the block solver CLK-B1 builds needs this core to be exact), §1.7 (the Clankers row), §2.4 (the Clankers rewrite), §3.1 (the Clankers row), §3.5 (the wiki, items 1 to 4: behavior tests keyed by definition and `text_sha`, `@covers`, the verb floor, text rendered from data), §3.6 (the Clankers design calls), §4.2 ("Files", "Proof words", "A test that fails at the base", "Recordings", "New test files"), §4.7 (the Clankers table, CLK-3 to CLK-12), §4.9 items 76 to 82.
- `docs/draft-door/games/clankers.md`: §1 (the game in ten lines), §2 (how it is played well), §3 "Decisions it gets wrong" items 3 and 5, §4 whole (the recommendation: rules as data), §5 items 9 to 11, §6 breaks 1 to 9, §7 units 4 to 7 and 11 to 13. Its line numbers in `src/` are from `c86569bdf` and have moved; this brief's are current.
- `docs/draft-door/games/clankers.play.md`: breaks 1, 5, 7, 8, 9 and 10, and "What the bot did that a person would find stupid or unfair".
- The design documents the cards were written against: `docs/games/clankers.md` §2 to §5 (lines 15-100: turn, resources, zones, combat math, armor at line 71) and `docs/sets/clan.md` §2.1 to §2.3 (lines 42-135: Self-Mobile, Modular, Reclaim).
- Wave-2 reports: `wave-2/reports/CLK-2.md` ("What a player or a caller sees now", "FORGE-Δ affordability", the prompt's rules claims left for later), `PUZ-clk.md` ("The loader, in brief" and "Breaks met that belong to another unit" 1 to 3), `INTEGRATION.md` (the "### CLK-3" list, and in the closing, the flaky Clankers test's cause and "A seeded Clankers match is not reproducible").
- The code you replace, read for its rules, not to copy its shape: `src/engine/clankers.py` lines 55-123, 280-356, 378-454, 457-531, 571-686, 693-864, 871-1014, 1047-1244, 1698-1803, 1878-1932; `src/engine/clankers_combat.py` lines 164-183, 245-301, 438-550, 554-798; `src/engine/clankers_turn.py` lines 193-285, 317-376, 523-652, 859-953; `src/cards/clankers/CLAN/clan_forge.py` whole (1,792 lines; the FORGE cards); the definitions of the no-ability cards in the other three files (lines in "The cards" below); `src/server/modes/clankers.py:686-925` (what the board is sent today, which CLK-7 will build from this core's state).
- The interfaces you write toward: `src/ai/core/port.py:24-100` (`Decision`, `Action`, `Result`, `Outcome`); `src/wiki/testing.py:1-24`, `:89-98`, `:123-172` (`card_test`, `covers`, `play`) and `src/wiki/checks.py:83-158`, `:246-300` (`census_faults`, `Snapshot`, the verb table); `src/wiki/schema.py:15-17` (`text_sha`).
- For the reproductions on the old engine: `tests/ai/clankers/puzzle_setup.py:1-60` and `:130` (`build`), `:520` (`legal_now`); `tests/ai/clankers/test_puzzles.py:488-500` (`_fight`) and `:513-526` (the chump test).

## Files you own

All new:

- `src/engine/clankers_core.py`: the types, the state, the resolver, the turn, `legal_actions`, `apply`, prices, target specs, the renderer and the rules constants.
- `src/cards/clankers/CLAN/data/__init__.py`: a docstring only, so CLK-4 to CLK-6 add their modules beside it without editing it.
- `src/cards/clankers/CLAN/data/common.py`: the 19 cards with no ability, from all four CLAN files.
- `src/cards/clankers/CLAN/data/forge.py`: FORGE-Δ and the 28 FORGE cards with an ability.
- `tests/test_clankers_core.py`: the rules, the regression tests, the fuzz, the clone test, determinism and the structural checks.
- `tests/cards/clankers/__init__.py`, a helper module in that folder (suggested `tests/cards/clankers/core_setup.py`: a position builder from data and the wiki probe), and the behavior tests, in files named `tests/cards/clankers/test_clankers_cards_*.py`.
- Your report, where the run's prompt says.

Not in the plan's row: the two `__init__.py` files and the helper module. Each is needed for the files the row names.

## Do not touch

- Every file that exists today. In particular the old engine (`src/engine/clankers{,_turn,_combat}.py`), the old cards and decks (`src/cards/clankers/CLAN/*.py`, `src/cards/clankers/__init__.py`), the server mode (`src/server/modes/clankers.py`), the bot (`src/ai/clankers_adapter.py`), the harnesses (`scripts/play/clankers_*.py`), the client and every existing test: CLK-7 switches the server and deletes the old engine; CLK-10 deletes the bot; CLK-12 owns the deck lists.
- `tests/ai/clankers/{puzzles.yaml,puzzle_setup.py,test_puzzles.py}`: the puzzles run the old engine until CLK-7, which moves them (PLAN §4.2, "Puzzle files move with the change"). `clankers-forge-discount-buys-the-foreman` keeps its `after: [CLK-3]` and stays xfailed after this unit, because its loader runs the old engine.
- `tests/cards/__init__.py`: do not create it. Your package's own `__init__.py` and file names that start `test_clankers_` keep pytest's module names unique, and CATS-4 builds `tests/cards/cats/` in this wave.
- `src/ai/core/*`: CORE-3 owns it this wave. The core must not import `src.ai`, `src.server`, `src.wiki` or the old Clankers modules (proof 8).
- `src/engine/types.py` (no unit edits it) and every other shared engine file: the core uses none of `GameState`, `Event`, `EventType` or the pipeline.
- `CLAUDE.md`.

## The rules the core runs

Each row is a decision. Where the core differs from the old engine, the row says so and why; your report lists each difference with the test that shows it. The rule set of PLAN §3.6 is rows 2, 5 and 13 and the turn-1 skip in row 7.

| # | Rule | Old engine, where it differs |
|---|---|---|
| 1 | Two seats, in the order given; seat 1 moves first. `turn` counts every seat's turn from 1, so seat 1 plays odd turns and seat 2 even ones (CLK-2 made the server count this way). | Same. |
| 2 | Each workshop starts at its Core's printed integrity (FORGE-Δ 25). No other starting number exists. | The bot harness starts at 30 (`clankers_turn.py:231-236`, before `setup_clankers_player`'s `setdefault`). |
| 3 | The deal: `state.rng = random.Random(seed)`; shuffle seat 1's 60 cards, then seat 2's; seat 1 draws 7, then seat 2 draws 7. Object ids come from a counter in the state, assigned after the shuffle in library order, so an id says nothing about which card it is and two runs give the same ids. Nothing in the core uses the global `random`, `uuid` or `hash()`. | Keyed on `rng_seed + hash(player_id)` with uuid seat ids (`clankers.py:295-300`): 40 matches with one seed drew 10 different first chassis (wave-2 closing). |
| 4 | Boot (automatic): the active seat's units and parts on its floor ready; its compute becomes `min(10, 3 + turn)` (it does not carry over). | Same (`clankers_turn.py:523-610`). |
| 5 | Allocate: if the active seat holds fewer than 7 cards and its library is not empty, it decides (`refill`): take (draw up to 7) or decline. Then the deathclock: at the first Allocate where either library holds 5 cards or fewer it starts, with no damage; at every later Allocate, of either seat, both Cores take 2, then 4, 8, 16, ... | The server forces the human's refill and never ticks the deathclock on the human's turn (`src/server/modes/clankers.py:439-499`, refill at `:488-496`). |
| 6 | Assemble and Reassemble (`main`): play a card, attach a solo part of yours to a chassis of yours (free), activate an ability, or end the phase. An ability whose cost says "Reassemble" is offered only in Reassemble. | The old engine checks no phase for plays or abilities (CLK-7 makes the server refuse plays in Combat). |
| 7 | Combat: skipped on each seat's first turn (turns 1 and 2), and when the active seat has no unit that can attack. Otherwise the active seat declares attackers one at a time (`attack`), then confirms; confirming with none declared is "no attack". Any ready chassis or solo part of yours can attack; there is no summoning sickness. Attackers exhaust when the attack is confirmed. | Only seat 1's turn 1 is skipped (`clankers_turn.py:356-369`). The server resolves a whole combat for each attacker a person sends (`clankers.play.md` break 3); CLK-7 and CLK-8 move the server and the client onto this core's declarations. |
| 8 | Blocks: if the defender has a ready chassis or solo part, it declares blocks one at a time (`block`), then confirms. Each attacker gets at most one blocker; each unit blocks at most once. | Same rule (`clankers_combat.py:275-301`, `:636-666`); a person cannot block today (CLK-7). |
| 9 | Combat damage is simultaneous: a blocked attacker and its blocker each deal their effective power to the other; an unblocked attacker deals its effective power to the defender's Core. All of it lands, then rows 11 and 13 are checked. | The old manager stops at the first breach and leaves later pairs unresolved (`clankers_combat.py:706-713`). |
| 10 | Damage marked on a unit stays until an effect removes it. | Same. |
| 11 | A unit on a floor whose marked damage is at least its effective integrity is destroyed, checked after every action and every automatic step, not only after combat. A destroyed chassis goes to its owner's scrap heap with every part attached to it (the cascade; each part is destroyed too). A destroyed solo part goes to its owner's scrap heap. | A solo part is never removed (`_apply_lethal_check`, `clankers_combat.py:494-545`, emits markers and moves nothing; the manager's `_emit` only appends to the log, `:164-183`, because it was built on the bare state, `clankers.py:2058-2063`). |
| 12 | Effective power: printed power, plus each attached weapon's and each ready attached add-on's power bonus, plus statics and "until end of turn/combat" effects. Effective integrity: printed integrity, plus each ready attached add-on's integrity bonus, plus statics. A solo part is a 1/1. An exhausted add-on gives none of its bonuses. | Same (`clankers.py:571-686`). |
| 13 | A seat whose Core's integrity is 0 or less loses. If both reach 0 in the same step (the deathclock hits both), the game is a draw. | `check_workshop_breached` reports the first seat it meets (`clankers.py:850-864`); no draw. |
| 14 | A card's price is its printed cost less every discount that applies: its own ("costs 1 less for each scrap"), then its seat's Core's, then its seat's Structures'. Each discount stops at its own floor ("min 1") and never raises a price. `legal_actions` shows the price; a play is checked against the price; paying spends the price. Pricing changes nothing in the state. | Checked against the printed cost; discounts apply only while paying, as transforms that change state (`clankers.py:1047-1064`, `:378-406`). Tungsten Walker's own discount never applies: its interceptor registers when it enters (`:1122`), after it has paid (`:1092`). |
| 15 | An activated ability's whole cost (compute, scrap, exhausting its source, the phase) and its targets are checked before anything changes; one it cannot pay is a disabled action with the reason. | `activate_ability` checks compute and exhaust only (`clankers.py:1750-1755`); scrap costs sit inside the effect (Salvager-7, `clan_forge.py:517-582`, registered with `compute_cost=0`), so the activation is accepted with 0 scrap and in Assemble (PUZ-clk). |
| 16 | A weapon or add-on is played solo or onto a chassis of yours. With room (weapons: the sum of slot costs within the chassis's weapon slots; add-ons: one add-on slot each), it attaches. Onto a chassis of yours without room, it lands solo, as the design has it, and the result says why (`ok` true, and a note naming the slots). A solo part already on your floor attaches to a chassis of yours with room for free; one without room is a disabled action. | The part lands solo and the server answers "Action accepted" with no word (`clankers.py:1163-1171`; wave-2 closing). |
| 17 | Structures stay on your floor, at most 3. Playing a fourth names which of yours goes to the scrap heap (the action's `placement`). | The oldest goes (`clankers.py:1225-1229`); `docs/games/clankers.md` says the player chooses. |
| 18 | A Transient resolves and goes to its owner's scrap heap. A card or ability that needs a target is offered once per legal target (or pair), and not at all, as a disabled action with the reason, when it has none. | Bots and the human send no target, so Big Swing, Hammer-On and Iron Audit pay and do nothing (`clankers.play.md` break 7). |
| 19 | Scrap is 0 to 10 per seat and carries over. Drawing from an empty library draws nothing. A hand has no maximum. Scrap comes only from card effects, not from kills. | Same. `docs/games/clankers.md:38` says scrap is "earned by destroying enemy parts in combat"; no card says so and the old engine never did it, so the core does not (CLK-2 left the Ultra prompt's claim for CLK-7). |
| 20 | Triggers ("when this enters", "when its host attacks", "when this is destroyed") resolve right after the step that caused them, in an order the core documents (for example the active seat's first, then by object id), which no set iteration or `hash()` decides; what they cause is applied and can trigger in turn. | The private dispatcher drops every event a card returns (`clankers.md` §1 item 9). |
| 21 | Armor N: when damage would be dealt to the host while this add-on is ready, prevent up to N of it and exhaust this add-on; it gives none of its bonuses until its controller's Boot. Automatic, as `make_armor` codes it (`clankers.py:1878-1932`). | Never applied: the combat manager's events reach no interceptor (row 11). `docs/games/clankers.md:71` says armor "may" exhaust. Because exhausting removes the add-on's integrity bonus, which on both FORGE armor cards is one more than the armor (Thick Hide +0/+3 armor 2, Tungsten Carapace +1/+4 armor 3), automatic armor can destroy a host that the same hit without armor would leave alive. Keep the rule as coded, pin such a case in a test, and report it for CLK-6, which owns armor with BULWARK. |
| 22 | "Integrity ≥5" on FORGE-Δ, Plant Foreman and Compounding Buttress means printed integrity, as the old engine reads it (it must, for a card in hand), and the rendered text says "printed". | Same reading. |

## The cards

48 cards, by name; CLAN's names are unique except "Affection.exe" (a MIRTH Core and a MIRTH add-on), which is CLK-5's. Numbers are as printed today (`python3` census over `CLAN_CARDS` at `2851400b8`; script `scratchpad/hd/w3/_plan/clk3/census.py` in the run's scratch folder).

**`common.py`, 19 cards with no ability** (their rendered rules text is empty): eight from the FORGE file and eleven from the other three, each with the deck that holds it, if any:

- FORGE file: Heavy Assembly chassis 5, 5/6, 3W 4A (`clan_forge.py:153`); Carbon-Steel Drudge chassis 3, 2/6, 1W 4A (`:341`; its printed clause names armor-skip effects no card has); Apex Hulk chassis 7, 7/7, 3W 4A (`:502`); Buzzsaw Arm weapon 1, +2 (`:671`); BUZZSAW MK-III weapon 3, +4 (`:684`); Bolt-Driver Mk-II weapon 2, +3 (`:753`); Reinforced Plating add-on 2, +0/+2 (`:1000`); Bulwark Brace add-on 3, +0/+4 (`:1052`).
- Bulwark Frame chassis 4, 3/6, 1W 4A (`clan_ethos.py:409`, ETHOS deck ×4); Endurance Frame chassis 6, 4/7, 1W 4A (`clan_ethos.py:686`); Sparkbot chassis 1, 2/1, 1W 0A (`clan_mirth.py:495`, MIRTH deck ×3); Vault Chassis chassis 4, 2/7, 1W 4A (`clan_bulwark.py:317`, BULWARK ×4); Sentinel Crane chassis 6, 3/8, 1W 4A (`:420`, ×2); Embankment chassis 3, 1/5, 0W 4A (`:431`, ×1); Workshop Prototype chassis 2, 2/3, 1W 2A (`:672`); Standard Issue Blaster weapon 1, +1 (`:1162`); Riveter Mk-I weapon 2, +2 (`:1210`); Spare Coilgun weapon 3, +3 (`:1219`); Vault Bracer add-on 2, +0/+3 (`:1257`, ×2).

**`forge.py`, FORGE-Δ and 28 cards.** "Effect" is what the core runs; the rendered text must say exactly that, in your words. `×n` is the count in `CLAN_forge` (none: in no deck).

| Card (line in `clan_forge.py`) | Kind, cost, numbers | Effect |
|---|---|---|
| FORGE-Δ (`:135`) | Core, integrity 25 | Your chassis with printed integrity 5 or more cost 1 less (min 1). |
| Ironclad Foreman (`:176`) ×4 | chassis 4, 4/5, 2W 3A | When this enters your floor, gain 2 scrap. |
| Smelter Frame (`:260`) ×3 | chassis 3, 3/5, 2W 3A | Whenever a weapon is attached to this, it gets +1 integrity while it stays on the floor (stacks). |
| Tungsten Walker (`:325`) ×3 | chassis 7, 6/7, 3W 4A | Costs 1 less for each scrap in your pool (min 0; the scrap is not spent). |
| Iron Spire (`:421`) ×3 | chassis 4, 3/6, 1W 4A | When this enters your floor, put the top card of your library into your scrap heap; if it is a chassis, you may put it onto your floor instead. The "may" is a mode of the play action, chosen when Iron Spire is played. |
| Foundryman (`:486`) ×2 | chassis 5, 4/6, 2W 3A | +1 power for each weapon attached to it (printed "+1 power_bonus"). |
| Salvager-7 (`:585`) ×2 | chassis 2, 1/4, 1W 2A | Reassemble, pay 2 scrap: put a target chassis card from your scrap heap onto your floor, exhausted, with no damage. (The printed "destroyed" is dropped: a chassis Iron Spire scrapped is a chassis in the heap too, and the old engine takes any.) |
| Plant Foreman (`:651`) ×2 | chassis 3, 2/5, 1W 3A | When a chassis of yours with printed integrity 5 or more enters your floor, draw a card. It counts itself, as printed (the old code skipped itself). |
| Modular Railgun (`:735`) ×4 | weapon 4, +4, slot cost 2, Modular | Modular: Reassemble, pay 1 compute: move this from its chassis to another chassis of yours with room (`docs/sets/clan.md` §2.2). |
| Forge-Cannon (`:773`) ×2 | weapon 5, +5, slot cost 2 | While attached, its host has +1 integrity. |
| Heavy Spike (`:795`) ×1 | weapon 2, +2, Reclaim 2 | Reclaim 2: when this is destroyed (in a cascade or on its own), gain 2 scrap (`clan.md` §2.3). |
| Anvil Drone (`:856`) ×1 | weapon 3, +3 | While attached, when its host attacks, the host deals 1 more combat damage this combat (to its blocker or the Core). |
| Recoil Mount (`:897`) none | weapon 2, +2 | Pay 1 compute, exhaust this: deal 1 damage to a target chassis. |
| Salvage Cleaver (`:952`) ×1 | weapon 3, +3 | While attached, when its host destroys a chassis (its damage was the lethal damage), gain 2 scrap. |
| Apex Coilgun (`:981`) ×2 | weapon 5, +6, slot cost 2, Modular | Modular. |
| Sacrificial Plating (`:1020`) ×4 | add-on 2, +0/+3, Reclaim 3 | Reclaim 3. |
| Thick Hide (`:1038`) none | add-on 3, +0/+3, Armor 2 | Armor 2 (row 21). |
| Tungsten Carapace (`:1068`) ×2 | add-on 4, +1/+4, Armor 3 | Armor 3. |
| Lugnut Cradle (`:1136`) ×1 | add-on 1, +0/+1 | Its host has +1 integrity for each weapon attached to the host. |
| Brace Plate (`:1157`) none | add-on 2, +0/+2, Reclaim 2 | Reclaim 2. |
| Foundry Bracer (`:1252`) ×1 | add-on 3, +1/+3 | When its host attacks, the host gets +1 power until end of combat. |
| Reactor Shell (`:1297`) ×2 | add-on 4, +1/+4 | Reassemble, pay 2 scrap: ready this add-on. Disabled, with the reason, while it is ready. |
| Forge Stoke (`:1320`) ×3 | transient 1 | Gain 2 scrap. |
| Hammer-On (`:1400`) none | transient 2 | A target chassis of yours gets +3 power until end of turn. |
| Iron Audit (`:1459`) none | transient 3 | Put a target chassis card from your hand onto your floor, exhausted. |
| Big Swing (`:1522`) ×2 | transient 4 | A target chassis of yours deals damage equal to its effective power to a target chassis or Core. This is not combat; the source chassis is the one that destroys (Salvage Cleaver). |
| Compounding Buttress (`:1576`) ×1 | structure 3 | Your chassis with printed integrity 5 or more have +1 power. |
| Reinforced Bay (`:1679`) none | structure 2 | Each chassis that enters your floor while this is on it prevents the next 1 damage that would be dealt to it. |
| Heavy Forge (`:1734`) ×1 | structure 4 | Your weapons cost 1 less (min 1). |

Every chassis that "enters your floor" (played, by Iron Spire, Iron Audit or Salvager-7) triggers row 20's "enters" effects.

## Change

Do the steps in this order and commit each green step on its own. Steps 1 and 2 are where the design is made; name the data shape before writing the resolver.

### Step 0. Reproduce at the base (no commit)

Run each reproduction of "Open items" on the old engine at your base with a scratch script, and keep the output for your report. Then run `PYTHONPATH=. python3 -m pytest -q -p no:cacheprovider tests/test_clan*.py tests/test_clankers*.py tests/ai/clankers/ tests/server/test_client_state_snapshots.py` and keep the outcome list: your head must give the same outcomes for every one of these ids.

### Step 1. The types, the state and the turn, with the no-ability cards

1. **The data shapes.** In `clankers_core.py`, a frozen card record (name, kind, archetype, cost; chassis power, integrity and slots; part bonuses and slot cost; a Core's integrity; keywords with their numbers; effects) and a frozen effect record (when it happens, what it does, its number, its target spec, its condition, its cost for an activated ability, its duration). Suggested words for "when": static, enters, attached-to-this, host-attacks, destroyed, host-destroys, activated, resolves (a Transient), price (a discount). The state is plain data: seats (Core, integrity, compute, scrap, zones, per-turn counts), objects (id, card name, owner, zone, damage, exhausted, host, attached parts, counters), temporary effects with their end, the turn, the phase, the pending decision and the declarations in progress, the deathclock, `rng` and the id counter. The state holds no event history: `apply` returns its events and the caller keeps them. No card record and no state field holds a callable (proof 8 checks it).
2. **The action.** A frozen action with the field names and types of `src.ai.core.port.Action` (`port.py:36-55`: `id`, `label`, `kind`, `source`, `targets`, `modes`, `placement`, `x`, `disabled_reason`), defined in the core, so CLK-B1's port maps it one to one without the engine importing `src.ai`. Kinds: `take_refill`, `decline_refill`; `play` (source: the card; `placement`: the host chassis for a part, or the Structure to replace; `targets`; `modes` for a "may"), `attach` (source: the solo part; `placement`: the chassis), `activate`, `end_phase`; `declare_attacker` (source), `confirm_attack`; `declare_blocker` (source: the blocker; `targets`: the attacker), `confirm_blocks`. Ids are built from the kind and the object ids, so they are stable. Labels are a few words ("Play Ironclad Foreman (3)", "Attach Bolt-Driver Mk-II to Smelter Frame"); a part played onto a chassis without room says it lands solo.
3. **The calls.** `new_game(seed, seats)` (each seat: an id, a Core name and 60 card names; it runs to the first decision); `pending(state)` (seat and kind: `refill`, `main`, `attack`, `block`; `None` once over); `legal_actions(state, seat)` (every enabled action and the disabled ones with their reason; `[]` for a seat with no decision; it changes nothing in the state); `apply(state, action)` returning a result (`ok`; `reason`, why it refused; `events`; `notes`, what the player should be told about an accepted action, such as a part that landed solo): it accepts exactly an enabled action of `legal_actions` (match by id), refuses anything else with the disabled reason or "not a legal action now" and changes nothing, and otherwise applies it and runs automatic steps to the next decision or the end; `clone(state)`; `to_json(state)` (the whole state but the RNG as JSON values: dicts with string keys, lists, strings, numbers, booleans, None; no sets, no callables; the counter ids as they are), and `digest(state)` (sha256 of the canonical JSON of `to_json(state)` and the RNG's state, so the two cannot drift; added by the wave-3 checker, 2026-12-13: CORE-3 makes `state_digest(game, facts)` hash a game off the shared engine from its facts alone, and CLK-B1's `facts` will be `to_json`); `outcome(state)` (winner or `None` for a draw, cause, turns); `price(state, seat, card_id)`; `effective_power` and `effective_integrity`. The CLK-2 refusal wording stays where it applies: "Costs 3 compute, you have 2".
4. **The rules constants** as module-level names in the core (hand size 7, compute base 3 and cap 10, scrap cap 10, structures 3, deathclock library size 5 and first damage 2, solo part 1/1): CLK-11's manual templates read numbers only from such names (PLAN §3.5).
5. **The turn**: rows 1 to 13, 16, 19 and 20 of the table above, with the 19 cards of `common.py` at their printed prices. Write `common.py`. Rows 14, 15, 17, 18, 21 and 22 need FORGE cards and come in step 2.
6. **Tests** in `tests/test_clankers_core.py`, through `new_game`, `legal_actions` and `apply` only (a test may build a position from data with the helper; the effect under test must happen through `apply` or the automatic steps): compute per turn for both seats (4, 6, 8, 10 and 5, 7, 9, 10); the refill decision and its decline; Combat skipped on turns 1 and 2; attack and block declarations; simultaneous damage; damage that stays; the cascade; the deathclock's start and ticks on both seats' Allocates; a draw when both Cores reach 0 on one tick; and the regression tests for items 77, 80 and 81 (below). Commit.

### Step 2. The effect vocabulary, the resolver, FORGE, and the text

1. One resolver interprets every effect of the card data. No card is a function: an effect the vocabulary cannot say is a new verb or condition in the core, with its test, never a per-card hook.
2. Prices (row 14), activated abilities with their whole cost (row 15), Structures (row 17), Transients and target specs (row 18: kind, whose, which zone, how many), "until end of turn" and "until end of combat" (removed at Cleanup and at the end of combat), keywords (Reclaim N, Modular, Armor N; row 21), printed integrity (row 22), and the counters and temporary effects the FORGE cards need. Write `forge.py`.
3. **The renderer.** `rules_text(card)` builds a card's rules text from its effects; `reminder_text(card)` the reminder text of each keyword ("Reclaim 2." in the rules text, "When this is destroyed, gain 2 scrap." as its reminder). Slot cost is a number of the card, not rules text. No data module holds a rules-text string. One test per verb and keyword of the vocabulary checks its rendering (PLAN §3.5 item 4).
4. **A test-only card** in `tests/test_clankers_core.py` with the data "the first Transient you play each turn costs 1 less (min 0)" (ETHOS-7's shape, `clan_ethos.py`; CLK-4 ports the real card). With 1 compute and a 2-cost test Transient in hand, the play is enabled at price 1; calling `legal_actions` any number of times leaves the discount unused (`digest` unchanged); the play spends it, so a second Transient that turn costs its printed price.
5. The regression tests for items 76 and 78 (below). Commit.

### Step 3. A behavior test per card, registered for the wiki

In `tests/cards/clankers/`, one or more tests per ported card, each decorated with `src.wiki.testing.card_test("src.cards.clankers.CLAN.data.<common|forge>", "<name>", text_sha="<sha256 of its rendered rules text>")` and `covers("<each sentence of that text it proves>")`, with the effect wrapped in `play(probe)`:

- The probe lives in your helper module and has `snapshot()` returning `src.wiki.checks.Snapshot`: `life` is each seat's Core integrity, `hand` each hand's size, and each object an `ObjectSnap` whose zone is reported in the wiki's words (floor `battlefield`, scrap heap `graveyard`, `hand`, `library`), with its damage, counters and, on the floor, its effective integrity as `toughness`.
- Import helpers absolutely (`from tests.cards.clankers.core_setup import ...`): `src.wiki.testing.collect` loads test files outside their package.
- A no-ability card's test checks its numbers in play (a chassis's effective power and integrity on the floor, a part's bonus on a host); its text is empty, so it covers nothing, and it is still registered.
- Each test drives the card the way a player would: play it, attach it, attack with its host, let it be destroyed, activate it, through `apply`. The verb floor (`card_test` runs it) fails a covered sentence whose verb shows no change; if your wording trips a verb the card does not perform (for example "destroyed" in Salvager-7's text, which the floor reads as destroying), change the wording, not the floor.

Then, in `tests/test_clankers_core.py`, the census: `src.wiki.checks.census_faults(ported, src.wiki.testing.collect("tests/cards/clankers"))` returns `[]`, where `ported` is any object whose `cards` lists, for each of the 48 ported cards, an entry with `key` (a `src.wiki.schema.CardKey` of its data module and name), `rules_text` (its rendering) and `text_sha` (of that text). A `WikiPayload` would refuse the cards no served deck holds, so do not build one. So every ported card has a test written for its current text, and every sentence of every text is covered. Commit.

### Step 4. The fuzz, the clone and determinism

1. **Fuzz.** 200 games of `CLAN_forge` against `CLAN_forge` and 200 games of two decks that together hold every ported card (built in the test; FORGE-Δ as both Cores), each game from its own seed, both seats taking a uniformly random enabled action with a seeded `random.Random`. Card names for `CLAN_forge` come from `CLAN_STARTER_DECKS["CLAN_forge"]()` (`src/cards/clankers/CLAN/decks.py:232`, `:447`), read in the test only. After every `apply`:
   - the action was accepted, and `legal_actions` changed nothing (`digest` before and after it equal);
   - every object id is in exactly one zone; a part's host is a chassis on the same seat's floor;
   - no chassis carries parts over its slots;
   - compute is 0 or more, scrap 0 to 10, Structures 3 or fewer per seat;
   - no unit on a floor has marked damage at least its effective integrity (row 11);
   - for up to 3 disabled actions of the new position, `apply` refuses with the same reason and `digest` is unchanged.

   Every game ends within 5,000 actions; a game that does not fails the test and names its seed. Report the turn and action counts (median, maximum), the share of draws, and the wall time. If the 400 games take over 30 s on this machine, mark the test `slow` and keep an unmarked 20-game version.
2. **Fire census.** Over the 400 games, count from the returned events how often each ported card's effects happened. Every card with an effect must fire at least once, except a card your report names with the reason it cannot fire in these decks (expected: Reactor Shell, since nothing among the 48 cards exhausts it). Put the counts in the report.
3. **Clone.** At turns 4, 8 and 12 of a seeded FORGE game: `digest(clone(s)) == digest(s)`; applying two turns of actions to the clone leaves `digest(s)` unchanged; no mutable object (a list, dict, set or state record) reachable from the clone is reachable from the original; `pickle` round-trips the state to an equal digest; and the time of one clone, which must be under 15 ms at turn 8 (PLAN §1.3's line for a game-specific fork). Report the three times.
4. **Determinism.** One seeded game with a seeded random policy, played in two subprocesses with `PYTHONHASHSEED=1` and `PYTHONHASHSEED=2`, gives the same list of (action id, event kinds) and the same final `digest`. A seeded game played with the global `random`'s functions patched to raise plays to its end. Commit.

## Open items the planner gave this unit

Reproduce each on the old engine at your base first, keep the command and its output for your report, then prove the core gets it right. The core is new, so "fails at the base" for these means the old engine's reproduction; the core's test must pass at your head.

1. **Item 76: a play is checked against the printed cost before the Core's discount** (CLK-2, PUZ-clk). Base: build `clankers-forge-discount-buys-the-foreman` with `tests/ai/clankers/puzzle_setup.build` and show `legal_now` offers no Ironclad Foreman (its xfail). Core: the same position (FORGE-Δ, turn 3, 3 compute, Ironclad Foreman in hand, empty floor) offers it enabled at price 3, and playing it leaves 0 compute; with 2 compute it is disabled with "Costs 3 compute, you have 2". Also on the core: Heavy Forge makes BUZZSAW MK-III cost 2; Tungsten Walker with 5 scrap under FORGE-Δ costs 1 (7 less 5, then less 1). Measured for this brief at `2851400b8` (`scratchpad/hd/w3/_plan/clk3/probe_old.py`): the old engine charged that Walker 6, so its own discount never applies. The ETHOS-7 case of the plan's row is step 2.4's test-only card here and CLK-4's real card.
2. **Item 77: a solo part dealt lethal combat damage is never removed** (PUZ-clk). Base: run `test_chump_with_the_solo_part_saves_the_workshop_and_the_loaded_frame`'s fight (`tests/ai/clankers/test_puzzles.py:513-526`, through `_fight`, `:488-500`) and show the solo Decoder Spike still on the floor afterwards. Core: a solo Bolt-Driver Mk-II that blocks Apex Hulk goes to its owner's scrap heap (step 1); a solo Heavy Spike does too, and Reclaim 2 gains 2 scrap (step 2); a solo part with damage at its integrity is never left on a floor (the fuzz invariant).
3. **Item 78: an activation's cost is checked only after it is accepted** (PUZ-clk). Base: a position with Salvager-7 on the floor in Assemble with 0 scrap; `legal_now` lists its activation and `activate_ability` returns `['CLANKERS_ACTIVATE']`. Core: Salvager-7's activation is disabled with a reason in Assemble, with fewer than 2 scrap, and with no chassis card in your scrap heap; in Reassemble with 2 scrap and a chassis in the heap it is enabled once per such chassis, and applying it puts that chassis on the floor exhausted with 0 damage and spends 2 scrap.
4. **Item 80: a seeded Clankers match deals differently every time** (wave-2 closing). Base: `setup_clankers_player` twice with one `rng_seed` and two different player ids gives two library orders. Core: `new_game` with one seed and different seat ids deals the same libraries and hands, by card name; another seed deals differently.
5. **Item 81: a weapon played onto a chassis without room lands solo and the server says "Action accepted"** (wave-2 closing; the client half is CLK-8's). Base: `play_card_from_hand` of Modular Railgun (slot cost 2) with `target_chassis_id` a Carbon-Steel Drudge (1 weapon slot) leaves the Railgun solo and returns no word of it. Core, in step 1 with Bolt-Driver Mk-II onto Embankment (no weapon slot) and in step 2 with Modular Railgun onto Carbon-Steel Drudge: the play is listed with a label that says it lands solo; `apply` returns `ok` true with a note naming the slots; the part is solo on the floor and its price is spent. A solo part's `attach` onto a full chassis is disabled with the reason.
6. **Play-note breaks 7 and 8 (PLAN §3.1: targeted transients and play triggers do nothing, CLK-3 to CLK-6).** Base: Big Swing played with no target pays and changes nothing; Ironclad Foreman played leaves scrap at 0 (measured for this brief: scrap 0; Plant Foreman then Heavy Assembly: no draw). Core: their behavior tests (step 3).
7. **The Ultra prompt's rules claims** CLK-2 left (its report, "Rules claims I left"; CLK-7 rewrites the prompt from this core). For each, one line in your report saying what the core does: deathclock on both turns, scrap from kills, optional refill, human blocks, end-of-turn triggers, armor, Reclaim and the dropped effects.

## Proofs

Run from your worktree root with `PYTHONPATH=.` unless a line says otherwise. For each, give the command and the last lines of its output.

1. **The core and the cards.** `python3 -m pytest -q -p no:cacheprovider tests/test_clankers_core.py tests/cards/clankers/` passes, run twice with the same outcomes.
2. **The open items.** Each reproduction at the base (command and output) and its core test passing at your head, by test id.
3. **The census.** The step-3 census test passes; paste the list of 48 cards with each one's test ids. Then show it fails on a planted fault: change one word of one card's rendered text in a scratch copy (or patch the renderer in a throwaway test run) and paste the fault it names.
4. **The fuzz and the fire census**: the step-4 numbers, the counts per card, and the cards with none and why.
5. **The clone**: the three times and the four checks.
6. **Determinism**: the two subprocess runs' final digests.
7. **The rendered text.** A table, one row per ported card, of the old definition's printed text and the core's rendered text, from a scratch script over `CLAN_CARDS` and your data. For every row where they differ, the reason: a design note dropped, a code word fixed ("power_bonus"), a rule made exact ("printed integrity"), a "Slot cost" moved to the numbers, or a rule this brief decided (rows 21 and 22, the card table).
8. **Structure.** A test in `tests/test_clankers_core.py` that fails when: a card record or any value inside one is callable; a card record has a field that holds rules text (the text exists only as `rules_text(card)` returns it); `src/engine/clankers_core.py` or a data module imports `random` for anything but `random.Random`, or imports `uuid`, `src.ai`, `src.server`, `src.wiki`, `src.engine.clankers`, `src.engine.clankers_turn`, `src.engine.clankers_combat` or a `clan_*` module (read the imports with `ast`); two cards across the data modules share a name. Show each check failing once on a planted case in a scratch run.
9. **The suite's own checks.** `python3 -m pytest -q -p no:cacheprovider tests/test_suite_census.py tests/test_mtg_keywords_apply_once.py tests/test_eventtype_references.py` passes (the second walks every module under `src.cards` and must find no `CardDefinition` in yours). `scripts/ci_quick.sh --base <wave base> clankers` passes. `python3 -c "import src.server.main"` exits 0. `ruff check --select F --output-format concise` on each new Python file reports nothing.
10. **Nothing else moved.** Step 0's test list gives the same outcomes at your head. `git diff --stat <base> HEAD` lists only new files.
11. **suite_diff** (PLAN §2.1). Run the full suite once at your head into `after.xml` and `after_direct.txt`, then `python3 scripts/safety/suite_diff.py <base.xml> <after.xml> --direct <base_direct.txt> <after_direct.txt>`. The run's prompt names the base files. Every difference must be a new id of yours, passed (or skipped, for a `slow` mark); any other changed id is named with its cause, after two reruns at the base and two at your head (one that changes between runs of one commit is flaky and does not count).

## What must not change

- Every existing file, every existing test's outcome, and every recording (`tests/fixtures/client_state/clankers.json.gz` and the rest): the old engine still serves Clankers until CLK-7.
- The puzzle file and its marks.
- What a player sees and what the server sends.

## Recordings

None changes: this unit edits no code the server or the recorder runs. `test_client_state_matches_recording[clankers]` must have the same outcome as at the base.

## Scope against the plan

Where this brief and the plan's row differ, and why:

- **Added files:** `src/cards/clankers/CLAN/data/__init__.py`, `tests/cards/clankers/__init__.py` and a helper module, which the row's files need.
- **"The vanilla cards"** is read as the 19 cards whose old definitions register no setup, no resolve and no passive, from all four CLAN files (8 FORGE, 11 others). Porting them now means CLK-4 to CLK-6 start with their decks' plain cards done.
- **The row's ETHOS-7 example** (1 compute, Heuristic Loop as the first Transient) is proved here on a test-only card with ETHOS-7's data shape; the real card and its test are CLK-4's, since ETHOS is CLK-4's data.
- **Armor is built here** (row 21), not first in CLK-6: two FORGE cards print it, and Tungsten Carapace is in the FORGE deck. CLK-6 reuses it for BULWARK and owns any change to the rule.
- **Behavior tests are registered for the wiki now** (`card_test`, `covers`, the census): PLAN §3.5 defines a behavior test that way, so CLK-11 inherits them instead of rewriting them.
- **Added proofs:** the fire census, the census of card tests, the rendered-text table and the structural checks. They are the checks that would have caught the old engine's dead effects (`CLAUDE.md`'s three levels of dead).

## Later units

What this unit leaves for them, so each brief can start from it:

- **CLK-4, CLK-5, CLK-6**: a module each beside `forge.py`; the vocabulary and resolver grow in `clankers_core.py`. CLK-5 must rename one of MIRTH's two "Affection.exe" cards (a Core and a Self-Mobile add-on), since the core keys cards by name and proof 8 fails on a duplicate. CLK-6 decides armor's "may" (row 21).
- **CLK-B1**: its `facts` returns step 1.3's `to_json(state)` (CORE-3's `state_digest(game, facts)` hashes a game off the shared engine from its facts alone). The port maps `pending` kinds to `Decision` kinds (refill to `choice`, main to `main`, attack to `attack`, block to `block`) and the core's actions to `port.Action` field for field. Its `view` must hide the opponent's hand and both libraries (ids included) and its `redeal` reshuffle those and reseed `state.rng`. The puzzles' composite declarations (`declare_attackers` with a set, `declare_blockers` with a map) are sequences of the core's one-at-a-time declarations.
- **CLK-7**: everything `client_fields` sends today (`src/server/modes/clankers.py:686-925`) can be read from this state; a request that names several attackers is a sequence of `apply` calls, which the server can check on a `clone` first so a refusal midway changes nothing.
- **CLK-8**: the landed-solo note is what the client tells the player, and every disabled reason is its refusal text.

## Rules every wave-3 unit follows

- **Base.** The wave-3 base commit the coordinator names. Work in the worktree the run's prompt gives you; this unit needs `src`, `tests`, `docs` and `scripts` in its sparse checkout.
- **Read first** `CLAUDE.md` and `ARCHITECTURE.md`, then the notes and lines this brief names, then the code. This brief wins over `docs/draft-door/PLAN.md` and the notes where they differ.
- **Files.** Touch only the files under "Files you own". Every other file belongs to another wave-3 unit or to a later wave. If you need one, stop that part and report it. Never edit `CLAUDE.md`.
- **Git.** Commit each green step in your worktree at once: parallel agents reset the main checkout. Never run `git stash`, `git reset --hard`, `git clean` or `git rebase`.
- **No shims.** Never replace source with a loader shim (`exec(marshal.loads(...))`, a `.pyc` loader).
- **Machine.** This Mac is shared and loaded. While building, run only the tests this brief names and the ones you write. Run the full suite once, at the end, for suite_diff. Start no tournament, no ladder and no long-lived process.
- **Bugs.** A real bug you find in the old engine that this brief does not name: reproduce it, make sure the core gets it right with a test, and list it in your report. Do not fix the old engine.
- **The repository is public.** Commit no key, no token and no absolute path from this machine. Keep scratch scripts, XML and outputs in your scratch folder (`scratchpad/hd/w3/CLK-3/`; the run's prompt gives its full path), outside the repository.

## Return

- The commit hashes in order, one line each.
- Files added, with their line counts.
- The data shapes as built: the card and effect records, the state, the action, and the vocabulary (each verb, trigger, condition and duration, with the cards that use it).
- Each proof: the command and the last lines of its output.
- Each open item's reproduction at the base, and its core test id passing at your head.
- The rendered-text table of proof 7, with a reason for every difference.
- The fuzz numbers, the fire counts per card, and the cards with no fire and why.
- The clone times at turns 4, 8 and 12, and the time per `apply` (mean and p95 over the fuzz).
- Each rule of "The rules the core runs" and each card of "The cards" that you built otherwise than written, and why.
- What the core does for each Ultra prompt claim of open item 7, one line each.
- Every old-engine fault you met that this brief does not name, one line each, with the command that shows it.
- What this brief asked that you did not do, and why.
