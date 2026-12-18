# A3 r1 p0: draft-codex

This is the draft by another model family, run headless with `codex exec`. This seat wrote its brief, ran it and kept
what it wrote. It judged nothing.

## The run

- **Model:** gpt-6.2-sol at xhigh, the `codex` block of pstack's `models.json` (default and worker gpt-6.2-sol;
  strongest gpt-6.3-astra, which maps to sol at xhigh under an Opus parent). codex-cli 0.177.4.
- **Sandbox:** workspace-write rooted at its own folder in this seat's scratch folder, with the worker lock's folder
  added and no network. It read the gameplay lane (`yard/beast/A3` at be1a998f6) and the run folder by path and could
  write only its own folder. A probe before the run showed writes to the lane and to the run folder refused.
- **Run:** pid 58790, thread `01a28617-5468-7951-b104-63f9cef2e854`. It started at 2026-12-17T22:20:05Z and ended on
  its own at 22:33:39Z with exit 0. The exit file carries pid 58790, and the thread's one turn ends in
  `turn.completed`. It ran 59 shell commands and used 5.69 M input tokens (5.48 M cached) and 38.1 k output tokens.
  The error stream holds only a line about an MCP server it does not use. The event stream's four error items are two
  config lines, each given twice, from the machine's codex config; this seat passed neither.
- **What it read:** the late notes (four times, start to end), the asks it names (`T5-second-route`, `T5-block-job`,
  `T7-days-job`, `T7-plays-itself`, `T7-cold-words`, `T7-name-five`, `T3-refill-line`) and
  `run/results/A2/r1/p1/solo.md`; in the lane the manifest, brief, plan, rules and story, the `cage` and `dare`
  modules, the pack's content, the mechanic's synthesis, the reference share count, the pool-seen reading, the
  targets and the ledger, core's ops, content, mechanic and run reward and shop code, two checks (`core-share`,
  `bold.routes`), the discover route shape, and the research's voice, words, licence and name tools.
- **What it ran:** no simulation, lab or gate. The research name tools, read-only: `belongs.py check` and
  `titles.py check` on its 164 names found no hit; `titles.py lint` found no problem; `belongs.py lint` exits 1 on
  diagnostics in the research data itself. It wrote one draft, `draft.md` (524 lines), and its work files.
- **Audit:** it read nothing under `run/results/A3/`, `run/notes/A3-*`, `run/briefs/` or `run/judged/`, and no other
  seat's scratch folder. It ran no git command. It changed nothing in the lane (the lane's tree is clean at
  be1a998f6) or in the run folder. The draft holds no absolute path, hostname or address. No process of it is left
  running, and it holds no worker slot.
- **Kept:** the brief as sent, the event stream, the error stream, the start and exit files, the last message, the
  audit and its work files are in this seat's scratch folder, which
  `pnpm yard stage scratch A3 --game beast --round r1 --part p0 --seat draft-codex` prints. The draft follows below,
  whole. Its only change is that every heading is two levels deeper, so that it nests under this report.

## Its summary

This is Codex's last message, word for word:

> - Draft completed in `./draft.md`, with dispositions for all 131 late notes.
> - Pool size is 36 common, 40 uncommon and 24 rare reward cards, 54 trophies, 5 statuses and a 10-card starter. Hard adds Buffering.
> - **Show** scales The Unboxing with Hype from Turn It Up, Wait For It and Hype Man.
> - **Volume** scales Wall of Sound and Air Horn with big noise from Jump Scare, Lights Out and Encore.
> - **Rig** scales Rattle the Bars with mounts from Bolt It Down and Lay the Track, and stock from Steel Bars.
> - **Crowd** scales Don’t Look Away and Night Marathon with Dread from Mark the Floor, Stay in Frame and Night Shoot.
> - The projected winning builds lead in different damage channels. Show leads in aimed Fright, and Crowd leads in recurring Dread ticks.
> - The three strongest combinations are amplified noise into a full-cage Wall of Sound, repeated Dread ticks or a Night Marathon cash-out, and two rig mounts powering Double Up into Rattle the Bars.
> - **T5-second-route** gets two readers that work after the cage fills. Wall of Sound turns noise into bars, and Air Horn removes panic. The Act 2 clear rate remains unverified.
> - Read-only name checks found zero matches across 164 names. Outputs are under `work/`, including the inherited belongs-lint diagnostics. No simulation or stage gate ran.
> - Open, worst first: prove the four routes at Act 2 and Act 3 sizes, test slow fights and repeat bursts, measure card fires and offer diversity, then verify the rendered effects.

## The ask

The draft answers the ask this stage must close, `T5-second-route`, in its section "The ask the pool answers". A
draft is not the pool the stage keeps, so this seat closed none. The synthesis or the stage's end answers it.

The draft's own "Asks" names one item, the open ask `T3-refill-line` to the harness, and says to keep it rather than
file a duplicate. This seat filed no ask.

## The draft

### Everybody Back In — A3 pool

Four decks can take the Site. The Show stacks Hype. The Volume spends a hand's big noise on the cage it just filled. The Rig turns a stock of bars into Fright and still has a door to pay for. The Crowd gets several things close to running and lets Dread or a run-in bring them over together. Each can be drafted from commons and uncommons. Rare cards change the line and can take it much further.

**Pool.** 36 common, 40 uncommon and 24 rare reward cards. 54 trophies, of which 14 are boss trophies. Four starter kinds, ten cards. Hard adds Buffering, a special junk card that is never offered or removable. Five statuses, including two implemented as cage marks. The pressure of the fights, their cast, the Site's map and camera, the fallible Beast and the serious Foundation come from the kept story and look. The Director and SCP-3125 are the later gates. The last room still ends in a real cage fight and then the video. The pool adds no cast, sites, likenesses, pictures or story scenes. Derived text and pictures ride with the existing entry attribution in the Credits drawer and wiki credits, and with a scoped CC BY-SA 4.0 notice for the game's derived files under the owner's S1-Q1 answer. The repository's other work keeps its own terms. The owner's hook stands under S1-Q2 and LN412. Names here are in the Site's and the host's idiom.

#### The turn the cards play in

Keep the lane's A1 rules and settled forks. Draw five. The first hand includes a quiet Block card if held. Cards are free, played copies stay out of shuffles until the turn ends, and each card's act precedes its Loud. Loud reaches everything still in play, including the target and any occupant. The card finishes, then new arrivals enter, with the same arrival pass for quiet cards. Aimed cards can pick any loose thing, and reveal a hider before the act. No card aims into the cage or bypasses nerve. A free door takes all the bars. A short door costs the ledger's keyed price in health, ignoring Block, or bursts. A burst drops bars, returns occupants at half nerve rounded down, removes their panic and increases Cornered. Block guards against enemy hits. Duck always remains available through the deck. An empty cage keeps its bars and gives the foes their moves. A sole summon comes from its own encounter spec and retains its own threat when its caller is caged.

**P8 build first.** Keep the current fixtures for the owner's worked fight, LN7's 100, LN33's first hard-room row, and LN155–156's tenant instance. `// 2026-12-10, LN7: A Hundred Days shuts one thing in for 100 days.` Repeat the dated comment in the test alongside the assertion for the hardest-pusher tie, the intact bars and the cell's 100. `// 2026-12-10, LN33: Hard rooms start at story row 7 (index 6).` Repeat in the map test. Replay the owner row's exact board and seed from its existing fixture before pool stress. At eight bars and nine push the burst spends the panic and leaves a playable hand. No owner figure moves here. L34's ledger records the owner's qualitative instruction and the proposed three, not a Beast rule. This pool budgets zero intended universally right card picks. LN70's ledger records the advisory instruction. Read the strength thresholds from targets and give its findings to tuning under LN380. The gate's wider-player multiplier is the ledger's; it belongs to the read, never to the fight.

**Pot and tally.** The old pot's run job goes to dare money and Nan's spending choices. Its fight job is split between actual Block and bars, with no substitute for either. The turn's big noise is the amount available for a one-time conversion *of that sound*. Another maker replenishes it in the same hand. The old tally becomes A Hundred Days' cell term. Draw that term in the shut-in event and recorded cell detail, where it answers what the card did. Drop the tally and the cells total from the general run line (T7-days-job, T5-block-job). The block's rooms and dialogue stand. Pay cell head count squared on close, with no reward based on waiting, the cell's term, or cells from prior fights. Prize money is spent at the hatch.

##### Operations and faces

Every value below is **draft** except the preserved owner numbers above. Each row gives the base face. A pair `a/b` means base and Ruth's better face. Otherwise both faces use the listed value. The current reached faces are base and better. All faces have the core default cost 0. The Loud column is the last `cage.loud` op. Aimed operations (`A`) prepend `cage.aimed`; their target is the ordinary chosen loose thing. `X` is core exhaust. `P` is a visible installed power with the pack's exhaust marker (it spends its instance for the fight, then the installed glyph persists while the effect applies). Rig rows use a spent installed card instance for the mount.

- `A n`, `L n`, `B n`, `H n`, `D n`: `cage.scare` on the chosen foe, `scareLoose` on all loose foes, `bars`, `hype`, `draw`. `G n` is core `block`. `T n` is core `topdeck` on a chosen hand instance. The original put-back shield lasts until the next opening draw. `Burn n` is core `exhaustFromHand`, with voluntary aim at one's own hand. Protect the last live copy of every kept kind from this sacrifice, just as Nan protects the last copy in the deck. Move up to the requested number of eligible instances. Conditional bonus from Burn reads the number actually moved. `calm` is cage calm of all occupants' panic. `star`, `spook`, `prize`, `prizeAll`, `shutNow`, `lockOne`, `runNow` and `dared` use their current cage events. `bet n` follows `dared` and is `dare.bet`.
- Brackets give the source operations' arguments for conditional reads and new module events. Evaluate the named snapshot at that operation, before trailing Loud. Floor divisions round down. All orders in a row run left to right. On-target operations in one card use the original chosen target until its final run-in pass. A power, status tick or trophy that creates Fright uses the same port's lose-nerve and arrival code.
- Direct share tags are `F` Fright, `B` bars, `N` big noise (all three under the cage), `H` Hype (the show), `S` Dread (cage). Ordinary trailing Loud is wide cage participation. A strict `N` maker needs printed Loud at least the cage's big threshold on that face. Base participation counts base faces only. Conditional or deferred effects still count where they operate. An untagged card pays its way in health, draw or money.
- Installed rigs show their card glyph, with an available mount marker. A mount is an instance, and the effects using it name the eligible installed kinds. No bars are held separately. Taking down a mount clears that card's glyph and leaves the spent card out for the fight. Mount effects occur on installation only. The player pays actual health at installation (ignores Block). A play whose explicit health payment would be lethal is refused before it moves any card. Dare plays still follow their own rules.
- New event `spendNoise` snapshots the big noise and empties it, then does the row's conversion. It can be called at zero. Big noise is credited only from a reward card whose printed face is big. Held starter cards, their better faces and promotions of a small printed Loud still make their real Fright and panic. They feed no noise reader, Popper, Bullhorn or amplifier. On a qualifying card the Bullhorn adds before doubling; any special effect to individual targets happens after the common landed value is counted. Earplugs do not change the amount counted. All printed Loud uses the live forecast.
- `Dread n` adds a stack of (n) on the loose target or each loose target when specified. In the early player-turn hook after foe actions and before opening deal, each loose foe takes its current Dread as Fright, then loses one Dread stack and runs in if due. Resolve the batch together. Burst preserves the remaining stacks, so a repeat pays the existing Cornered bill. A cell clears its occupant's status. All Dread sources carry their card id through the tick; the oldest credited stack is the first removed. For distinct sources, credit each one's slice of the actual nerve lost in application order. Tick may fill the cage before the player draws, with the normal hold/burst choice and visible push. HP, intent and status sources still tell the same story on save and reload. A Dread tick never cages a thing by itself. During the burst reset drop its stored panic, and keep the pre-burst Dread provenance. A terminal slam routes dare results and resets transient hooks before exit.
- `H` scaling uses the existing readers where the event fits. `H spent` means spend current Hype, then read the amount taken; Confetti Cannon changes the amount taken, including the output. `drawByHype`, `scareByHype`, `barsByHype`, `cooldown`, `reveal`, `rattle`, `behind`, `drawByBars`, `scareByPush`, `drawByHeads`, `barsByClasses`, `doubleFright` map to their cage events where listed. The newer argument shapes below are explicit additions to cage words and `scales`, never bespoke prose on a card face.
- A prize removes a foe's next move. Its giving card exhausts. Bosses still count the lost move. Hidden intents, armed one-shots, foes or card instances chosen automatically, and refused plays appear as sourced facts. Attacking, bracing and drawing all compete for the same hand place. An effect that reads a count lists even a one-shot copy or multiplier in `scales`. Cards with no count reader have an empty list.

During a run the cheap answer to one move is Selfie's reusable Starstruck or Surprise Prize's single exhaust. Cut the Feed spends an uncommon place to interrupt new bonus growth. Cut to Black spends a rare place and a fight use to handle a fully ramped attack. You Won a House! spends the rare and the fight use, and adds a room's worth of Loud, to change the whole enemy turn. Every such play still needs nerve and a door.

#### Cards

The rows are the reward manifest. A final clause after a slash-free effect describes the test partner or slot; it is design evidence, not card text.

##### Common

| ID and name | Loud | Operations | Share / place in a deck |
|---|---|---|---|
| C01 Found You! | 2 | A 9/13; if this aim found a hider, star | F. Clean aimed upgrade over Surprise! for a hidden hitter. |
| C02 Jump Scare | 3 | A 11/15 | F N. Focused opening for Wall of Sound. |
| C03 Steel Bars | 0 | B 9/12; if cage empty, B 3/4 more | B. Quiet base stock for Rattle the Bars. |
| C04 Take Cover | 0 | G 8/11 | Cheap hit answer; opportunity cost is a Fright or bar slot. |
| C05 Read the Rules | 0 | D 2/3, T 1 | Put Duck past a draw to reserve panic control next hand. |
| C06 Lights Out | 5/7 | Loud only | N. Strong spread and a high panic bill. |
| C07 Lean on It | 0 | G 4/5, B 4 | B. Recover after a held door while a guard is still loose. |
| C08 Hold Still | 0 | calm, B 4/6 | B. Late follow-up to Lights Out. |
| C09 Selfie | 0 | A 4/6, star | F. Cheap answer to a multi-hit plan. Feeds You Saw It. |
| C10 Bump at Night | 0 | L 6/8 | F. Quiet spread before a Dread batch or grouped dare. |
| C11 Creepy Mask | 1 | A 5/7, spook | F. Put the double Loud on the thing farthest from running. |
| C12 Surprise Prize | 1/0 | X, A 2/4, prize | F. Cheap single plan denial, spends a place; the proof is a prize actually taking a move. |
| C13 Turn It Up | 1 | H 3/5, drawByHype[4] | H. One draw only after the hand's Hype is up. |
| C14 Hype Man | 3 | H 5/7, A 3/4 | F H N. Loud Hype maker with aim; can bridge Volume but neither engine requires it. |
| C15 Wait For It | 0 | H 3/4, G 5/6 | H. Survives setup and makes Crowd Barrier. |
| C16 Encore | 3/5 | D 1 | N. Costs Loud to see the rest of the hand; its count is worth more with a quiet reader. |
| C17 Last to Leave | 0 | X, B 12/16, dared, bet 2 | B. Takes two away cheaply or puts health on the line in a singleton. |
| C18 Battery Check | 0 | A 4/6, D 1, T 1 | F. Aim for a reveal while banking a maker. |
| C19 Rules Lawyer | 1 | B 5/7; if cage short before this act, G 7/9 | B. Emergency Block for the burst line; never counts as bars in hold. |
| C20 Quiet, Please | 0 | A 3/5, remove Spooked on target, B 4 | F B. Cheap precision answer to one's own doubled noise; bar floor after the mark goes. |
| C21 Mark the Floor | 1 | A 5/7, Dread 4/5 | F S. Spread setup via those already marked later. |
| C22 Stay in Frame | 0 | G 5/7, Dread 3 on all loose | S. First wave into Marathon without paying an immediate panic bill. |
| C23 Night Shoot | 2 | A 4/6, Dread 6/8, T 1 | F S. Big focused tick; reserves a bar card. |
| C24 Bolt It Down | 0 | P, pay 3 health, mount, B 12/15 | B. First rig. Bars now, a Rattle payment later. |
| C25 Borrow a Bar | 1 | A 7/9, B 3; if aim revealed a hider on this play, B 4 | F B. Scare that also funds a narrow defense. |
| C26 Clear the Hall | 2 | A 8/11; if target's shown intent is summon, star and A 5 more | F. Cheap caller pressure without changing the summon or its size. |
| C27 Open Auditions | 2 | L 3/4, D[number in cage before this act] | F. Try after one runner, with all loose foes still in reach. |
| C28 The Safety Brief | 0 | G 6/8; if at least one thing loose is Cornered, calm and B 3 | B. Buffer against a lost door without blocking the paid hold. |
| C29 Dry Run | 0 | H 2/3, T 1, B 6/8 | H B. Banks a good follow-up while preparing a hold. |
| C30 Second Camera | 1 | A 6/8; after a card has previously really drawn this turn, D 1 | F. Rewards taking the draw before the Fright, and costs Loud. |
| C31 Queue at Door | 1 | B 6/8; if at least one occupant, L 5 | F B. Brings the next batch toward a door without making a bare crowd deck dead. |
| C32 One More Take | 2 | X, Burn 1, A 8/11 plus 5/6 if a card was burned | F. Big one-shot if there is a weak card to give up. |
| C33 Match the Noise | 0 | G 5/7, spendNoise[add one bar per point, then D 1 if any spent] | N B. Quiet exit with a different hand, even when there is nothing loose. |
| C34 First to Flinch | 0 | X, A 6/8; if target would enter cage from this act, H 4 | F H. Immediate receipt on crossing nerve, even when a door comes later. |
| C35 Look Behind You | 1 | A 7/10; spread Dread 2 to all *other* loose things | F S. The target runs, the rest are set for later. |
| C36 Take Your Mark | 0 | B 6/8, T 1; if put-back card is aimed, G 5 | B. Lines up next hand's shot at the cost of that card now. |

##### Uncommon

| ID and name | Loud | Operations | Share / place in a deck |
|---|---|---|---|
| U01 Double Take | 1/0 | A 3, doubleFright (snapshot before A) | F. Setup needs meaningful Fright below nerve; compare to Found You! when the shot is short. |
| U02 Last One In | 1/0 | runNow (built picker) | F. One loose foe at half nerve or more, no aim. Cheap when it saves a full second pass, can be too early. |
| U03 Peer Pressure | 0 | A 5/7, scareByPush[60% of base occupant push] | F. Second target off certain bodies, without paying for manufactured panic. |
| U04 You Saw It | 1/0 | A 6, A +5/6 per mark present of Cornered, Spooked, Starstruck, prize and Dread | F S. Variety pays even if none of the marks is big. |
| U05 Double Up | 0 | B 5/7; with a mount, take it down and add current bars again (snapshot before B) | B. An alternate use for the rig. Weak floor and consumed mount. |
| U06 Rattle the Bars | 0 | A 6/8; with a mount take it down, spend half present bars and A +3/4 per bar spent | F B. The Rig's single-target scaler. Live floor remains if the mount went elsewhere. |
| U07 Behind the Bars | 0 | G 5/7, behind[half bars down, 2 Block per bar taken] | B. Defense gets a real subtraction first. |
| U08 Check the Locks | 0 | B 5/6, drawByBars[one per 9/8 bars], T 1 if a card was drawn | B. Turns excess bars into selection at the expense of closing this hand. |
| U09 Squeeze In | 0 | X, B 5/7, barsByPush[100% of base occupant push] | B. Refused on an empty cage per the lane's gate. Room sweep support without scaling from panic. |
| U10 Mixed Company | 0 | B 4/5, barsByClasses[5/6 per distinct class in cage] | B. First class comes with its own chip. Best when competing classes go in together. |
| U11 Slam the Door | 3/2 | shutNow | N B. Only a covered, occupied cage closes. The next batch gets the noise if the fight continues. |
| U12 Head Count | 0 | drawByHeads[1 per occupant], B 5/7 | B. A reader you still play when a room is already in. |
| U13 Reaction Shot | 0 | H 2/3, hypeByPanic (calm, then H equal to removed panic) | F H. The source is spent; Duck later only if noise follows. |
| U14 The Unboxing | 1 | A 7/9, scareByHype[3 per Hype] | F H. Show scaler with a fair floor. Has to face held-door prices if it overshoots. |
| U15 Crowd Barrier | 1/0 | B 7/9, barsByHype[2 per Hype] | B H. The Show can use its quiet base without a drawn maker. |
| U16 Cool Down | 0 | G 6/8, cooldown[3 Block per Hype spent] | H. Price of a safe turn is the stack you would have scared with. |
| U17 Air Horn | 0 | L 4/6; spendNoise[+2 Fright per point to each loose; remove up to that many panic per incumbent at 1 per point] | F N. Same read before and after run-in gives a materially different use. |
| U18 Wall of Sound | 0 | B 6/8; spendNoise[3/4 bars per point] | B N. Can pay the entire bill after the cage fills. No same sound twice. |
| U19 Louder! | 1/0 | G 4/6; double this turn's subsequent big printed Loud | N. Acts before the makers. Cumulative copies add another doubling; excess remains panic. |
| U20 Double Dare | 2 | X, H 5/7, G 4, dared, bet 2 | H. Fight output now and priced money later. |
| U21 I Bet I Can | 4 | X, B 8/11 and B 3 per class currently loose, dared, bet 3 | B N. Big-noise and three-body risk. |
| U22 Two at a Time | 0 | For each incumbent, move up to 3/4 panic off it and frighten the nearest loose foe by that much (least nerve left, stable UID tie); G 5 | F. Transfers a real liability. Falls back to Block when no receiver. |
| U23 Cut the Feed | 0 | X, A 3/5, remove next positive hit-bonus stack gain from the target (its next move only); G 6 | F. General ramp interrupt leaves the accumulated count, base move and story counter intact. |
| U24 Play It Back | 1 | G 4/6; D 1 plus one per 2 cards previously drawn this turn that were drawn by cards; T 1 | Wide: C05 and Encore feed it, base draw does not. |
| U25 Don't Look Away | 0 | A 4/6, Dread 2; add Dread equal to target's current Dread after those 2, rounded down by half | F S. Repeatable multiply, kept stacks are still waiting to tick. |
| U26 Across the Hall | 1 | A 4/6, move half target's existing Dread to each *other* loose foe, subtracting the half once if any receiver | F S. Split one target's future ticks into a crowd. |
| U27 Just One More | 0 | G 5/7, target receives Dread 3/4 for each other loose foe with Dread, A 4 | F S. Single-gate support for a spread package, soft floor against a solo. |
| U28 Lights Stay On | 0 | X, L 3/5, apply 5/6 Dread to each loose; immediately tick each of them once (normal decrement) | F S. Crowds may cross nerve now. Give up the second charge this fight. |
| U29 The Replay | 0 | A 5/7, Dread 3; spend all target Dread to add that much Fright again and calm incumbents by 1 each | F S. Cash out the one loose foe; lose all later hits. |
| U30 Gaffer Tape | 0 | X, G 8/11; until next player deal each cut of bars leaves half its proposed loss (round loss down) | B. Cheap protection against recurring cutters, expires on the deal event. |
| U31 Lay the Track | 0 | P, pay 4 health, mount, B 8/11, T 1, D 2 | B. Second rig, arranges the runner or spender. |
| U32 Strip the Frame | 0 | X, B 4; consume half bars to L twice the amount spent only if at least two loose | F B. Panoramic Rig fallback with pressure in the room. |
| U33 Rush the Door | 2/1 | B 7/10; if at least two occupants, shutNow | B. Group prize trigger without single-target hard removal. |
| U34 Face the Camera | 0 | A 6/8; when target is found by this aim, apply 7 Dread and D 1 | F S. Hider counter looking for a follow-up. |
| U35 Full House | 0 | X, G 6/8, B 4 per occupant, dared, bet 2 | B. Common partners can earn a good bet even after the work is done, but play it before a slam. |
| U36 Meal Break | 0 | G 10/13; H 3 if no other card made Hype this turn | H. Steady defensive face for the Show's light setup hands. |
| U37 Short Circuit | 2 | A 5/7; if target is Starstruck, consume its Starstruck to A 10/13 and B 4 | F B. Decide between mitigating the move and closing abruptly. |
| U38 Carry the Set | 1 | B 7/10; move half current Block into additional bars, subtract that Block | B. Loans away defense at a real price. |
| U39 One Last Question | 0 | G 5/7; if a prize is already on any loose foe, A 8/11 | F. Played on any loose foe, even the one with a prize. Timing pays for diversion. |
| U40 Lighting Test | 3/4 | B 5, apply star to chosen loose target via A lead, T 1 | B N. Protects the turn a loud hand leaves unfinished. |

##### Rare

| ID and name | Loud | Operations | Share / place in a deck |
|---|---|---|---|
| R01 You Won a House! | 4/3 | X, prizeAll | N. Whole-room denial eats a rare slot, adds panic, and can only go once per copy. |
| R02 Scaffolding | 0 | P, B 8/11, each normal or paid door may keep its surplus at a price of 3 health paid on that door | B. Defaults to the ordinary door. Forecast adds the keep option if survivable. Pays neither at an empty press nor for the owner's card. |
| R03 Everybody Back In | 1/0 | P, G 5/7, echo[each runner applies 35/45% of own nerve as Fright to remaining loose foes] | F. Loud and Dread each create arrivals. A lone foe gives no additional hit. |
| R04 Go Viral | 1/0 | X, G 5/7, doubleHype (adds current H) | H. Setup multiplier. Baseline is a small defense at one shot per copy. |
| R05 Wild Crowd | 1/0 | P, G 5/7; whenever a door shuts, H 2 per head | H. Scales only from doors the deck plays and one-shot install. |
| R06 The Big Reveal | 0 | L 5/7, reveal[4/5 Fright on each loose per Hype spent] | F H. Room cash-out; no banking at the same time. |
| R07 Megaphone | 1/0 | G 5/7, megaphone for this turn (each subsequent aim adds current H as Fright before that act) | F H. Occupies its recurring draw. Two copies likewise occupy two places and each reads H. |
| R08 Make Some Noise! | 1/0 | P, G 7/9, add one persistent amplifier (landed big printed Loud multiplied by 1 + installed amplifiers) | N. Setup slot, real panic on every misordered card. Starter Loud gets no bonus. |
| R09 A Hundred Days | 0 | X, lockOne; better face D 1 if the fight continues | B. Owner fixture: separate hardest pusher, normal UID order of entry breaks ties, keeps bars as they stood. Refused with no occupant. |
| R10 Night Marathon | 0 | X, L 4/6; on every loose foe consume all Dread, deliver 3/4 separate applications each of the full consumed amount before final run-in | F S. One strike per installment, a real loss of later ticks. |
| R11 Double Feature | 1 | P, G 5/7; each Dread tick lands one extra packet before its single decrement | F S. A turn of setup, acts only on Dread from other cards or trophies. |
| R12 Keep Them Watching | 0 | G 6/8; spend half Hype and apply that much Dread to each loose foe | H S. A bridge, optional and excluded from both independent proof decks. |
| R13 Drop the Partition | 0 | X, B 6/8; with a mount take it down, remove half bars, L three times removed; among incumbents calm all panic | F B. Clears a hall by risking half the next door. |
| R14 The Crate Drop | 2/1 | X, Burn 2, L 4/5 plus 4/6 per card burned, B 7 | F B. Broad removal through nerve and cage costs actual cards. |
| R15 Cash the Cheque | 1/0 | X, G 8/11, dared, bet[4, payday twice base per head, forfeit base +4] | Long-shot payout in a room you can group. Stunt Mat makes the early spend plausible when the draw slips. |
| R16 Back in Your Box | 0 | X, A 8/10; if the target has already burst this fight, A +6/8 for each of its Cornered times | F. An answer to a fight that went badly, chasing a rising enemy. |
| R17 House Goes Quiet | 0 | X, G 7/10; calm, then for the rest of this turn cage occupants ignore Loud | F B. Protection for a crucial hand. The floor spends a rare card's fight place. |
| R18 Sound Check | 0 | X, L 5; spendNoise[add 2/3 bars per point and take 2 panic per point off incumbents, most recent arrival first]; D 1 | F N B. General rescue with a lost future reader and a finite card. |
| R19 Cut to Black | 1/0 | X, A 8/11; remove the current hit-bonus effects (including Cornered's applied hit delta, never its burst count) and star the loose target for its next move | F. Full answer to a single attack, recurring sources resume with their next move. |
| R20 The Group Photo | 2/1 | X, A 6; copy one instance of each present Spooked, Starstruck and Dread from the target to each other loose foe, subtracting none (Dread uses actual stacks at snapshot) | F S. Sweeper price is the slot, used-up state, and risk to the door. |
| R21 Bury the Tape | 0 | X, Burn 1, D 3/4; H 2 per card actually used up by this act | H. Setup for a large hand at a real sacrifice. |
| R22 Walk Them In | 1/0 | X, after G 5/7, runNow, B equal to the base push of the thing that just entered under this act | F B. Broad applicability when conditions are met; no entire room skip. |
| R23 Build Another Door | 0 | X, shutNow; on successful closure B equal to floor(old bars divided by 2), D 2/3 | B. Pays with the old door, then changes the second hand. Refused on empty or short cage. |
| R24 All the Cameras | 3/4 | X, A 5; spendNoise[2 Fright per point to chosen loose thing, plus 1 per point to each other loose thing]; T 1 | F N. A rare offensive outlet with its own big Loud landing after the cash-out. Floor plus refill for the next reader. |

##### Starter and additions

| Copies | Kind | Loud | Operations and route participation |
|---|---|---|---|
| 4 | Surprise! | 1 | A 5/8. F. |
| 3 | Put Up Bars | 0 | B 6/9. B. Keep last. |
| 2 | Duck | 0 | G 5/8, calm. Keep last. |
| 1 | Hello, Everybody! | 2/4 | L 2. F. Keep last. Its improved Loud changes the risk but is always outside the Volume feed. |

Hard deals the same ten plus Buffering. In the kept cold open, first-hand Block guarantee puts Duck in the first hand. The two base hands together deal all starter kinds on Regular. Point at the nerve and push when the target first enters, the Loud value before the play and the calm and the two outcomes in the shared forecast. Preserve the cold opens and first-hand shuffle. Teach Dread on the first card that grants it, the installed rig marker on the card that mounts it, and the big-noise count on a first draw of a maker or reader. No forced route starter and no fixed bonus event with a named card.

#### Statuses and what the board counts

| Status | Applies | Reads, use and removal |
|---|---|---|
| Cornered | Every ordinary burst adds one instance on each escapee. | Core hit bonus, current hit gains half its base per escape (same rounding as lane). Persistent until caged. Cut to Black suppresses the hit delta for the next move and preserves the separate escape record. The Padded Cage prevents the first application, and Back in Your Box and You Saw It read the count or mark. |
| Starstruck | Selfie, Lighting Test, and the listed card effects. | Core `dealsLess`, keeps 75% of each hit of the next foe move. Binary, spent with the move even if lost to a prize. You Saw It reads the mark. U37 Short Circuit spends Starstruck for Fright and bars. |
| The Count | The Counting Man's independent move tally from the built hook, including a prized move. | The built count adds to his hits. Cut to Black suppresses only the upcoming hit bonus, and Cut the Feed suppresses a new positive gain from another source on the next move. His own scheduled tally still advances. The displayed intent reads the applicable bonus. Expires with the foe. |
| Spooked | Creepy Mask, The Group Photo, and the listed trophy. | Cage binary mark. Doubles each Loud application to that foe, including in the cage. Quiet, Please removes it. You Saw It reads it. A cell clears it. |
| Dread | The named Dread cards, trophies and spread copies. | Cage `CountDef` and source-aware tick. Normal fall by one per batch, or transfer/consumption; persists across enemy moves, then ticks on the player's next deal, never ending upon application. The Replay cashes it in, Double Feature repeats tick output, Night Marathon cashes in multiple Fright applications. |

Prize and Hiding keep their existing intent/target facts and mean the same thing on a save. They are rule marks on an intent, not pools of stacks. A card-effect suppression such as Cut the Feed is attached to the intent it can change, then goes with that move. Netted, if introduced by A4's guards, belongs to their enemy rule, distinct from the offered pool above. Use the existing one-move structure for Starstruck, with the beneficiary decision before the enemy turn. Taking a prize on a Starstruck foe can waste the reduction.

Read and set the following `CountDef` values in the live module. Fright display is clamped at nerve and panic is its extension. Push is a derived plate, drawn as the sum of each printed base push and its panic, with no independent bank. Setting the displayed push for a probe changes the relevant panic, preserving base push. Keep the push plate paired with bars. A panic chip is an explanation of its excess, not another knob. Where the probe needs a direct set for an installed effect, add or remove the matching card-instance marker and leave bar stock as it was.

| Count / mechanic | Player's account | Change and decision for the probe |
|---|---|---|
| Fright / cage | My scares, noise and Dread fill its nerve. Full, it runs into the cage. | Increase by sourced Fright; remove by burst or a rule of the foe. Read/set loose nerve and membership coherently. Tests crossing before the door, with enough bars and without. |
| Panic and derived push / cage | Fright past its nerve makes it push harder. Duck takes the extra off. What pushes sets the door's cost. | Read/set panic on affected occupants, clear at turn end with the cage. Probe cost, occupant removal and the two outcomes. Do not represent push as additive stored health or bars. |
| Bars / cage | My bar cards put them up. If they cover the push I can shut for free. | Set real bar stock; spend at doors, destruction and conversions. Read whether a card still has a job when extra bars would be surplus. |
| Cornered / cage | A burst makes its next hits harder, and another burst makes them harder again. | Set escape count and rebuild intent bonus; does not put it back in the cage or give it Fright. |
| The Count / cage | After the Counting Man has a move, he counts. He hits harder even if a prize took that move. | Set the count's aggression bonus. Compare same blocked/passed turn; the win still needs a cage. |
| Big noise / cage | My big reward cards add to it as they make noise. A reader spends it this turn. | Read from first relevant maker or reader in hand, including zero then, clear at spend or boundary. Set only available credit, with no retroactive Fright. Probe both useful loose and strictly full snapshots. |
| Mounted rigs / cage | The mounted card stays here until I take it down to power a bar trick. | Instance count is read via visible mounts, with per-card identity; changing it changes eligibility, no change to push, progress, stars, or bars. Card-installed and card-taken-down claims. |
| Dread / cage | Dread frightens them before my next hand. It falls by one after each hit of the usual tick, or I can spend it now. | Set stacks on a live foe with a probe source. Probe order with forget, a prize, a run-in before draw, and removing Dread after a burst. A sourced double hit is one tick and one decrement. |
| Hype / show | Hype cards raise it. It stays until a card spends it. Cards turn it into Fright, bars or Block. | Existing read/set and claims plus Dread transfer where applicable. Compare spending to keeping. |
| Open dares / dare | A dare opens when I play it. The next door or burst settles it. It pays money or costs health. | Read each bet, eligible increase and debt. Preserved dare set, claims and fall on resolution. Probe the later forfeit and each distinct door order. |

Health, Block, hand, play limit and intent remain core facts; the first-hand rule still reads a quiet Block card. Class, nerve, push coefficients, a card's Loud and its armed conditions are face facts. Status glyphs use Starstruck on/off, Cornered's bonus plus escape detail, and sourced Dread stacks. Foe and run screens show the correct currency and count names. Classes appear next to the foe the first time a card can read them. No other new displayed fight counter. The face and the preview both disclose any scheduled next-move suppression and its source.

#### Trophies

Numbers are draft. The 40 ordinary trophies are real choices in their stated pool, rolled without replacement within an offer. A shop uses the ordinary set for stock. Nan opens after the first fight: draw three from the 16 marked common names on the opening stream without replacement. The same trophy can be shown again later by a different source, provided the player never took it. The opening names marked here are the entire draw list. Boss trophies only roll after Act 1 and 2 bosses, choice of three. The rare card case and trophy case are separate offers. All trophies use generated clauses from core passives or the declared game hook, and the passive carries its trophy source.

| Ordinary common (16, all opening eligible) | Effect |
|---|---|
| The Biscuit Tin | H 3 at fight entry. |
| Party Popper | First qualifying big printed card each turn draws one after its run-in. |
| The Stick of Chalk | On a shut of at least two, queue L 3 on the next card, even across the turn boundary. |
| Ring Light | After each door, H 1. |
| Stunt Mat | First forfeit due per fight costs zero. A blocked forfeit still consumes the mat. |
| Soft Focus | First aim at a foe who was Hiding each fight adds 3 Dread to it. |
| Spare Hinges | If the fight opens with more than one loose thing, B 4. |
| Pocket Lining | First deliberate bar conversion each fight grants G 4. A door and cuts are not conversions. |
| Ear to the Door | When a turn's end begins on an empty cage and at least one foe shows a multi-hit attack, G 4 for that enemy turn. |
| Pocket Full of Tape | Start a fight with one fixed instance in the protected put-back area if a filler instance is dealt first: move the mandatory Hard junk there only if it is in that first hand, draw one replacement under it. Regular: B 3 at entry. |
| Contest Entry | On the first card actually put back a turn, H 1. |
| Spare Tripod | Each time an aim finds a hidden intent, G 4. |
| Runner's Bib | The first time a foe bursts each fight, B 4 after the burst clears bars. |
| Call Sheet | The first card that draws this fight draws one more, then puts a random newly drawn card back, with seed stream stable and any cancelled draw untouched. |
| Foam Cushion | When at least two things run in together, G 3 per arrival from that batch. |
| Receipt Book | A won dare pays an extra 3 money. |

| Ordinary uncommon (14) | Effect |
|---|---|
| Indoor Voice | Printed Loud 1 lands as zero. |
| The Bullhorn | First eligible printed big card each turn gains Loud 3 before other multipliers. |
| The Old Padlock | First ordinary shut each fight spends only the bars it needs. |
| Spare Key | Held door costs 1 health per bar short, replacing base price. |
| The Padded Cage | First burst each fight applies no Cornered. |
| Confetti Cannon | Hype cash-outs with `reveal` and `cooldown` spend half the Hype, rounded up, and pay by that spent amount. |
| Crowd Pleaser | Whenever the cage's own `dared` fires, H 2. |
| Double or Nothing | A won dare pays twice its base payout. |
| Prize Ribbon | When a prize actually takes a move, B 6 before next deal. |
| Listening Booth | First loud card hung on the next draw via put-back is quiet on its next play, and retains its printed qualifying classification but contributes zero landed noise. |
| Stage Weights | Whenever you mount a rig, B 6. |
| Night Vision | First aimed scare against a loose foe with Dread each turn delivers one more Fright per two Dread already on it, attributed to the trophy. |
| Call Back | When a door shuts on a Cornered foe, H 3 per Cornered occupant. |
| Fright Meter | The first card that calms panic this turn adds B 1 per 2 panic removed. |

| Ordinary rare (10) | Effect |
|---|---|
| Earplugs | Your Loud misses all current occupants. |
| Mixed Bag | A cell with at least two classes doubles its square payout. |
| Emergency Crank | When the cage is short at the turn's end, the hold quote ignores the highest single panic contribution (base push still counts), price applied after that adjustment. Burst is unchanged. |
| Leftover Lumber | Cuts of bars on enemy moves lose only half their usual amount (round loss down). |
| Split Microphone | First qualifying big card each turn makes its usual Loud and puts 3 Dread on each still loose after its run-in. |
| Leash and Pulley | Take down a mount, B 5. Return of bars happens before the following Fright of the consuming act, and the cost uses its pre-removal snapshot. |
| The Night Shift | When an enemy move lands no health loss due to Block, put 2 Dread on that attacker. A prize alone does not trigger it. |
| Stacked Receipts | Each dare after the first open dare raises payout per head by 2 at acceptance as well as the normal added risk. |
| Polaroid Wall | A foe running in with three different marks calms every incumbent by 3. No change to its nerve or push. |
| Crate of Clamps | Immediately after `lockOne`, B equal to the captured foe's base push, even on a second copy if the fight keeps going. |

| Boss (14) | Effect and price |
|---|---|
| Soundproof Booth | Loud on incumbents is halved, rounded down; your aimed base Fright from printed quiet cards is halved too. |
| Overnight Permit | Start each fight with one virtual rig mount that can be spent as a mount. Take 5 health at fight entry, floors at one for this entry only. Active mount is shown as the trophy's glyph, with the same claimed set. |
| Sponsor's Purse | Won dares pay twice base; forfeit base goes up 4. Double or Nothing and this trophy combine additively as bonuses against base. |
| Running Commentary | Each time a card that paid Hype scares a foe, draw one after the card ends. The first card put back each fight costs 4 health (nonlethal on this payment). |
| Paper Walls | Each bar-making card that added bars adds half again, round down; each burst raises every escapee by one extra Cornered. |
| Broadcast Delay | On player turn start, make a second Dread tick, including a second decrement, but lose 2 Block from each Block grant (floor zero). Take the two ticks as one batch so no Dread is silently lost to a premature run-in. |
| Hot Microphone | Add 2 to each big printed Loud card. Every aimed card played after a big card has landed this turn contributes 1 extra Loud, without upgrading its printed class. |
| The Last Key | Once per fight automatically protect half the bars on the first normal shut, up to its surplus. Enemy hits add one after Block, only if positive health loss already occurred. |
| Rush Order | Shop removal first of each act costs zero. Price of buying a card goes up 5. No change to Nan's last-copy protection. |
| Camera Crew | Base draw +1. The second qualifying big card each turn also puts one random other hand card topmost and shielded. Zero hand means no put-back. |
| House Account | Pay 12 money for one additional distinct card option in each paid shop stock; if fewer than 12 at entry, display the normal stock and charge nothing. It also gives 12 on pickup, so it changes the next visits' spending. |
| No Off Switch | Echo each runner at 25% of its nerve. Starts each fight with Buffering shuffled into the deck as temporary junk. Echo adds with Everybody Back In. |
| Prize Budget | The first prize that actually takes a move per fight also makes the next prize card you play that fight draw two. Lost first opportunity persists until a prize is played, a spent marker is visible. All forfeit health increases by 2. |
| Late Checkout | Every hold gains G equal to its health price after the payment and the door. This Block can stop the following enemy moves. Health payments at the door cost an extra 2 with this trophy. |

For a capped Starstruck currently represented as 1 or 0, preserve the binary marker. No count that feeds a route has a cap or a once-per-fight breaker. First-use trophy triggers are individual consolation or fixed opening effects. Core does not draw from used-up cards or cards already played during this turn. Keep the plays limit as the repeat stop. Any hand storage limit should be nonbinding up to that existing limit, including oversized legal drafts.

#### Four best decks and the test that can disprove each

Lists give real 17-card Act 2 builds and seven further cards for the Act 3 ideal 24. A number in parentheses means copies. Repeated draws are legal across distinct offers. Starter last-copy protection still holds. A comparison deck has the same size, kept kinds, removals, generated pages, route, starting health, and seed, and sees fitting flat cards. Use the original suite of strongest plain decks, including high Block with the revised price and strong aim, and price losses over rooms including a real boss. Use reached faces separately as the game reaches them. With no trophy requirement, all four decks have a credible stronger configuration under trophy variance. The arithmetic below is state math and the builds are win hypotheses.

| Route and proposed best deck | Scaler, makers, and play under pressure |
|---|---|
| **Show** — Surprise! (2), Put Up Bars (2), Duck (2), Hello, Everybody!, Turn It Up (2), Wait For It, Hype Man, The Unboxing (2), Crowd Barrier (2), Go Viral, The Big Reveal. Add Megaphone, The Unboxing, Crowd Barrier, Dry Run, Meal Break, Read the Rules and A Hundred Days. Best trophies Biscuit Tin and Confetti Cannon. | **The Unboxing** reads Hype from **Turn It Up, Wait For It and Hype Man**. Go Viral multiplies that stock. Megaphone separately gives every aimed play another application. From Hype 9 doubled to 18, base Unboxing is 61 targeted Fright before Loud or Megaphone; Crowd Barrier is 43 bars. The player has to make Hype while taking attacks, decide how much to commit to a shot and if the next hand can hold the extra panic. A Reveal cash-out makes the next Barrier smaller. Compare the route with matched draw in Turn It Up on both arms, and no Hype pay from the replaced makers. Ground the proof in damage/capture above what draw bought. |
| **Volume** — Surprise! (2), Put Up Bars (2), Duck (2), Hello, Everybody!, Jump Scare (2), Lights Out (2), Encore, Air Horn, Wall of Sound (2), Louder!, Make Some Noise!. Add Air Horn, Sound Check, All the Cameras, Lighting Test, Match the Noise, Hold Still and Slam the Door. Best trophies Bullhorn and Earplugs. | **Wall of Sound and Air Horn** read landed big noise from **Jump Scare, Lights Out and Encore**, with Louder! for one hand and Make Some Noise! across the fight. Base Jump Scare and Lights Out under the amplifier give 16 noise and Wall gives 54 bars on an already full cage. With anything still loose an Air Horn instead lands 36 Fright on each loose foe with calm for those already in. Both reads take the stock. Keep Duck until after the last blast; avoid a big play if the reader was reserved or drawn too late. Try a lesser reader amount only if the test shows good availability and excessive life saved. |
| **Rig** — Surprise! (2), Put Up Bars (2), Duck (2), Hello, Everybody!, Bolt It Down (2), Lay the Track, Steel Bars (2), Rattle the Bars (2), Double Up, Check the Locks, Found You!. Add Scaffolding, Behind the Bars, Hold Still, Steel Bars, Drop the Partition, Gaffer Tape and Borrow a Bar. Best trophies Stage Weights and Old Padlock. | **Rattle the Bars** reads the actual bars made by **Bolt It Down, Lay the Track and Steel Bars**. One mount is fuel, so the plain deck's bar stock cannot turn on the scaler. With a mount and 28 bars it spends 14 and applies 48 aimed Fright before the door. Double Up uses another arranged mount and can frontload bars for that spend. The hand still has to pay for the mount, set up before the cutter, and decide between doubling with it or pulling it for Fright now. The Rattle may join a crowd, but the proof is a quiet single-foe Rattle. Bars the deck keeps remain the shared cost. |
| **Crowd** — Surprise! (2), Put Up Bars (2), Duck (2), Hello, Everybody!, Mark the Floor (2), Stay in Frame (2), Night Shoot, Don't Look Away, Across the Hall, Lights Stay On, Head Count, Mixed Company. Add Night Marathon, Double Feature, Everybody Back In, The Replay, Mark the Floor, Peer Pressure and First to Flinch. Best trophies Night Vision and Split Microphone; the route proof uses neither. | **Don't Look Away** reads Dread made by **Mark the Floor, Stay in Frame and Night Shoot**. **Night Marathon** spends it in multiple Fright packets; Double Feature repeats ordinary ticks. **Across the Hall** moves stacks into a room, with Head Count, Mixed Company and Peer Pressure making the early run-ins pay. Example: two coats of 4 and a 6 leave up to 14 stacks on one target before ticks. Don't Look Away adds 2, then half of 16, reaching 24. Double Feature makes the next tick 48; a base Marathon instead cashes 24 three times and ends inheritance of that stack. On a wide room the same spread ticks before bars are drawn, so save a protection or put back a bar card. On a singleton build the stack on the boss, use the turn's lower Fright to avoid premature run-in, and spend rather than wait when their next hit is dear. |

**Largest damage channel.** The Show is aimed card-op Fright (Unboxing plus direct Megaphone applications). The Crowd is damage-over-time Fright credited to Dread sources on the ordinary tick. Night Marathon's liquidation is reported as its own direct conversion, so the Crowd's ordinary tick must still lead without silently combining the channels. Keep both as wins-through hypotheses until the event attribution shows the split on whole runs. Report Loud, direct targeted, direct room, Dread tick and echo alongside caged heads and health. Boss and room readings are separate.

**Isolation.** No proof deck relies on the starter Hello upgrade, a trophy, arbitrary filler, or a cross-route feeder. Remove Hype makers without replacing their draw; remove Volume makers without replacement with big Loud; remove the Rig mount sources leaving the same flat bars; remove Dread makers keeping comparable initial Fright. Then swap the readers against equal plain additions. Try singleton Rattle with 28 starter bars and no mount, or Wall after Hello's better face and three Surprise!, to hold the negative controls. Run reader-first, missing-maker, made-but-unspent and both-halves arms. Stop treating the effect as a route if random filler starts it at the relevant target rate; change the source count or its real cost, never flatten the output or set a growth ceiling. The only crossover pair shared in the four ideals is starter/tooling plus optional generic defense or draw. Now test natural acquisition next to the ideal lists. Additional role drafts use at least two makers and two readers of the family shown, rather than demanding any single named rare be seen.

**Costs that scale with success.** Layering cards creates a large hand, higher Hype, more loud applications or more stack ticks, with the square making a larger catch buy Ruth's improvements and Nan's finds. Bigger catches require more push coverage and risk a more expensive burst. The hand rule helps a large good deck via net-positive conditional draw and put-back; general draw that nets a slot pays with Loud, a lost hand card, a count or use-up. Small focused decks remain good. Defensive decks still give up the card's slot and the opportunity to advance a live foe. There is no attack reward for hoarding Block. Behind the Bars and Carry the Set spend the source. Rush the Door and the prizes exhaust or demand an actual held position. A successful quiet action does not suppress escalating enemy moves. A4's fights should price the slow line with staged moves that increase their pressure on repeats (count, cuts, the dangerous summon entering and attacking), reachable by every viable starter line. Never increase a single removal/heal to the lowest possible starter's entire attainable progress. Read the slowest position a person can repeatedly achieve, including no scare, all Block, burst resets, prizes, the Night Shift as a defensive Dread engine, and Scaffolding plus a no-cutter room.

#### Offers and map

Pool membership is global. Use the kept `MapRules` shape for each story floor: eleven rows of width three to four except the through rows, the map's existing fight/Unknown/Hard/Stores/Rest/Shop kinds, the exact Hard placement and flags, the visible kind and fork choices, the A4 case rows and follow-up ordering. Preserve the first, midpoint, late guard post and final Rest as through rows. Test each kind appearing, forward/backward reachability, real fork choices, eligible `caseRows` for each draw, and three Hard stops with two ways each per act. Hard things walked past belong to the gate. A4 supplies the case tables for later acts and owns foe sizing. A3 measures offers on the one-act pack and recalculates for each added floor.

Normal fights and Unknown fights offer one choice from three at 60/35/5 base weights (common/uncommon/rare). Hard fights offer one from three at 40/45/15 and one trophy from two. Stores offer one trophy from two. These choices can be left. Nan stocks five cards and two ordinary trophies per shop at the lane's prices. The shop uses its current normal odds without pity. Across all nonboss reward rolls, add 1 percentage point of rare weight per common actually shown, transferred from common, and reset the running change on showing a rare. Two bosses offer three card choices all rare and three boss trophies, one of each or pass. The final boss goes straight to the ending. Boss-rare resets pity by showing a rare. Leave the pity field to core and test it against the actual shown options. The increase transfers only available common weight. At the rest floor choose sleep or Ruth's existing three pages. This changes the deck's power while leaving its size alone. Show and take count from the same catalogue for every rarity.

The minimum each act from the spine alone is three distinct three-option combat choices, with at most one taken per choice, plus Nan's separate opening trophy array in Act 1 and each earlier boss's choices. On a planning route of seven reward fights (including one Hard), a shop and one Stores per floor, the acts show roughly 26 / 29 / 29 cards if the boss choice is counted on entry to the following act. Equivalent by payment timing 29 / 29 / 26. Shop cash is finite and the normal choices allow at most one pick. Typical rarity workload of that 84-option budget is about 46 common, 25 uncommon and 13 rare after boss odds and pity. Even-draw projections on the catalogue sizes are about 73%, 47% and 43% offered in a run, using the finite-pool approximation in the status note. Per rarity that's about 26, 19 and 10 distinct cards. Read exact weighting, repeats, placements, cross-run overlap and the shape of winning decks as stronger evidence than that pencil estimate. In the checked reference the corresponding offer counts were roughly 50 / 35 / 10, and the per-card shares 92–94% / 62–65% / 44–50%. These are historical readings, not gate lines. LN364's one-act reading of 61 / 36 / 16% is the starting point. Shop/Hard-heavy tails and pity can change the projection.

One opening (3), three Hard, three Stores and three shops (2 each) show 21 ordinary trophies before repeats, and two boss offers show 6. In a uniform even projection on 40 ordinary and a unique-within-screen boss draw on 14, per-kind show is about 41% ordinary and 38% boss. Nan's opening slot alone is 3/16. Reference ordinary/boss show was 15% / 27%, with 16.5 / 6 offers, and its declined trophies never recur. The normal eligible relic pool here may reoffer declined items from a different source, with one owned kind only. Keep the ordinary and boss tallies and the named opening slot separate in the measure. Check that different drafts actually take different engines, remove different starter copies, and pursue different fights. A bigger pool can meet the frequency band while offering functionally identical runs; the family and occupied-action audit guards against that.

The player's bid for growth as health and money change needs real winners and real passes. Take-everything loses draw alignment early, and competing cash-outs with mismatched makers are later dead weight. Compare take-everything, leave-everything, random, no-card, and an offer-specific draft on paired seeds. Use A2's fitted policy as the start, then refit on data for the definitions that shipped. Value a rig only if its reader matters, the second card of a redundant role differently, and the danger of an extra early cut to held health. Nan's opening shows several mostly positive options, and a trophy requiring a price displays the price. No single mostly positive trophy is its own nominal choice. Prize money won must be read against the actual prices paid for cards, pages if relevant, removals and trophies.

#### Share and the build's readings

These are counts of this draft's effect tags from the manifest, before engine probes. Strict cage union is 91/104 (87.5%) across the four starter kinds and reward cards. Fright reads or moves directly on 54, bars on 41, big noise on 15 and Dread on 15; overlaps count once in the union. By design a bar-cost card or a panic move qualifies under its actual count, and the ordinary Loud price is wide only. The quiet calm on Duck and the additional Loud bearers bring the cage wide count to 98/104 (94.2%). Hype acts directly on 17/104 (16.3%). For the Show use the strict 17 as its conservative wide count. Both together are 99/104 strict (95.2%) and 102/104 wide (98.1%). Action probes should report their independently observed counts. Where a role needs an existing opportunity, supply it in the same style as the turned example. Use `plan.leans` for the additional ordinary Loud bearers, calm on Duck and draw order in the Hype hand if measured. Keep the reference floors.

| Reference from the checked count | Strict cards of 75 | Wide cards of 75 | Character-specific relics acting / 11 |
|---|---|---|---|
| Silent poison | 9 (12.0%) | 9 (12.0%) | 3 (27.3%) |
| Silent shivs | 5 (6.7%) | 10 (13.3%) | 1 strict, 2 wide |
| Ironclad exhaust | 11 (14.7%) | 25 (33.3%) | 1 (9.1%) |

Use the owner-requested reference count at `docs/yard/research/reference-mechanic-share.md` sections 2, 6 and 8 and the earlier Beast count in 9.1. The cage share is concentrated because this is the way out of every fight. The Show sits close to Ironclad exhaust's strict share. Conservative catalogue minima for trophies are 14/54 on cage (Spare Hinges, The Stick of Chalk, Foam Cushion, The Bullhorn, The Old Padlock, Spare Key, Fright Meter, Stage Weights, Earplugs, Leftover Lumber, Split Microphone, Crate of Clamps, Paper Walls, Broadcast Delay) and 6/54 on Show (Biscuit Tin, Ring Light, Contest Entry, Confetti Cannon, Crowd Pleaser, Call Back). These are named subsets with direct jobs. Run the probe over both trophied and ordinary doors. Dares are a risk module, rather than a third entry for the core share gate, and their makers and readers live in the catalogue (five bets; Stunt Mat, Receipt Book, Crowd Pleaser, Double or Nothing, Stacked Receipts and Sponsor's Purse among their trophies).

| Count | Making, multiplying, converting and spending |
|---|---|
| Fright and panic | Surprise! and Found You! aim, Bump at Night spreads, Everybody Back In echoes on arrivals, Dread ticks independently. Spooked and Double Take multiply. Two at a Time transfers spent panic into scare, Reaction Shot spends it into Hype, and Duck removes it. The door is the cash-in. Earplugs, chalk and stars change the order of a hand. |
| Bars | Steel Bars stocks before a run-in, Head Count makes some on the far side, Wall of Sound turns a played hand into a stock, and Prize Ribbon builds after the foes' turn. Double Up pays a mount, Rattle the Bars and Behind the Bars spend stock, and The Old Padlock or Scaffolding protects surplus. The door consumes it. |
| Big noise | Jump Scare, Encore and Lights Out have different effects before Loud. Louder!, The Bullhorn and Make Some Noise! multiply landed value. Air Horn, Match the Noise, Wall of Sound and Sound Check spend it in different ways after the action that raised it. |
| Hype | Wait For It buys setup, Turn It Up earns draw, Crowd Pleaser makes it off a risk, and Wild Crowd makes it from a door. Go Viral multiplies, Crowd Barrier converts its scale without spending, then Reveal or Cool Down consume. Biscuit Tin, Ring Light and Confetti Cannon shape which line to take. |
| Dread | Mark the Floor aims, Stay in Frame spreads, and Split Microphone applies after noise. Don't Look Away multiplies the stack, Double Feature repeats each tick, Across the Hall converts focus to spread, and The Replay and Night Marathon spend it. Night Vision rewards attending to the live stacks. Prize and Starstruck buy time for a tick, rather than creating Dread. |

##### Promises, rendering and measurement

Carry plan promises 1–25 at their existing positions and tests. Update the clauses whose effects changed. Promise 2 keeps zero energy and distinguishes additional payments on specific effects. Promise 9 counts the independent boss move even while a card suppresses a hit. Promise 17 says the four former floorless cards have draft floors, with a low-count and a meaningful-count example each. Promise 23 keeps actual caged progress nondecreasing through a burst, held door and reset. Promise 25 keeps the no-turn-clock rule, with Dread recurrences at the start-of-turn event, Starstruck at the end of the bearer move, and card modifiers with their event boundaries; no turn number unlocks anything. Promise 22 names the existing Mixed Bag trophy's conditional doubling where present. Keep the worked fight without new-card interference. Add the following numbered promises in plan order and their played examples in the game's tests, with the number in the test title.

| New promise | Played example that names it |
|---|---|
| 26. A big hand can spend noise after the cage fills. Smaller printed cards cannot feed it. | Play Jump Scare and Lights Out, then Wall on a full cage, versus taking Air Horn for panic. Spend, refill with a second big card. Repeat with the upgraded starter Hello, which contributes no credit. |
| 27. Bar conversions that need a mount consume it. | With the same bars in two arms play Rattle with zero mounts and with one. Then lay a second mount, Double Up, hold or pay with the remaining bars, and reload midhand. |
| 28. Dread ticks before draw and may fill the cage; it still needs a door. | Play Mark and Stay, endure an enemy move, trigger Dread, and play Duck after a loud card before the hold. Compare the same state after a double tick and after a burst. |
| 29. Putting a card back can buy next hand's answer. | Put Duck back on a draw play, reshuffle with further draws, play Duck next deal. Opposed branch spends it now and pays the future short door. |
| 30. A dare settles on the first eligible real door, with its quoted terms. | Play the custom four-head dare before and after a midturn shut, then exercise a burst and final close. Compare bet payout spent on a shop card. |
| 31. A boss shows only rare cards and offers a separate trophy choice if the run continues. | Complete the earlier act and the last act, compare pity after all-rare and no-rare rewards, take one trophy and leave each optional type. |
| 32. A map route pays the kind shown. | Follow a seed through every branch to one next row, sample every stop kind, then play a gate with a Hard room walked past. |
| 33. Nan's shuffled case offers three trophies. | Use dev seeds with distinct lists, select one then reopen the run before the next act. Confirm with seeds from the confirm set. |
| 34. Keeping surplus on Scaffolding costs shown health. | Use a legal free door and a held door with both keep and ordinary outcomes. Another fixture hits a price the player cannot survive. A Hundred Days with Scaffolding leaves the same bars without a bill. |

Effects, keywords and evaluated data remain the only source for face, tooltips, offers and forecast, including terms and marked costs. No preview script in the client duplicates a calculation. Order the art/intent/tooltip hooks from `engine.pack.enter`, the shell's outcome path, and actual event facts. Cover every reward, starter, junk, trophy, status, and installed glyph at both faces as reachable: deal, lay, hover, target (also refused), offer, lock, and save. Compare button and hand previews with actual step changes to bars, targets, hit deltas, Hype, burn, resolved dare, choice lists and card piles. Capture one board with a credited status tick and one with a one-shot leaving the pile. A regular action and its X or P counterpart should have distinct stay/leave glyphs and accessible pile labels (e.g., after C05 and U24 draws, and after C02 and C32 aimed scares). Scan normalized opening effect plus glyph for look-alikes and the whole face at reached tiers against the harness word budget. The four-word maximum here applies to names, and the face gets the full ordinary budget. Keep glyphs mounted where the held look already has a played row. Text after a held door states the result on that step. Tooltips may reveal exact mechanical terms without leaving the current state.

| Reading | Concrete check of the design |
|---|---|
| Fires (P6) | Force plausible hands for rare cases, then play each card and each trophy in a run for a positive logged effect. Don't count a zero-panic calm or a skipped prize as its proof. Mark wear from opening, store, hard, shop and boss. Every offered entry has a state intended to fire; keep `plan.unfired` empty unless a future implementation adds a deliberately inert item. Buffering is a noncard play. Record `run/lab/coverage.json` for the gate on the implementation. |
| Card census and offers | Use `discover:census` first. Compare card vs dead on paired seeds at baseline, in each intended deck, at different turn orders, and in the first-hand forced deal if reached. Track fights won, held-door/attack costs, HP carry, money actually turned into growth, distinct effects fired and slot displaced. Read the reference player and shipped expert; winning through at the point of the read comes first. Save weak rounds and the cause before retuning, including good-only-when-behind or only-when-ahead explanations. Use `discover:growth` after that; same-draft undo a plausible draw or put-back before blaming dilution. Read normal choice, always first, random and table, and every-leave/never-leave arms against judging. |
| Routes and strength | `discover:routes` at base and reached tier, plus the four deck ablations and the existing matched-plain/Act 2 harness in synthesis. Require each family to pass the actual gate and distinguish own-route from support. Show draw matched on all arms. Starter, random-filler and one-pick arms read `discover:strength`, `discover:tiers`, and the cruise curve in the census. Report a conspicuous single-card excess under LN70 and LN380. Where an owner row holds a card as built, put that effect and its row in `plan.kept` (A Hundred Days, LN7 with its worked example). |
| Owner's card and room health | In A2 the pilot played A Hundred Days on the hardest pusher when bars were short and kept it back when it would split a full cell. In the test for LN251, hold the same nerve and count fixed for both cards. Compare A Hundred Days and Steel Bars on a covered boss room, at a relevant shortfall and in a mixed room where a split costs squared payout. Read turns when the card's usable window never came. That separates a lost slot against a lone boss from the saved payment in an actual crowd. Keep the owner fixture and adjust acquisition or the better face only after that read. |
| Pilot cause | A2's fitted one-act pilot won 38 of 40 Hard runs. Carry its leaf, turn-order polish, draw chance sampling and boss lookahead as the baseline. The results live at `run/results/A2/r1/p1/solo.md`. Add paired positions for mounting before Rattle, preserving Wall for a second batch, spending or keeping Hype with held-door threats, resolving Dread before choosing setup and the Burn/put-back menu. Evaluate every remaining in-cage foe and actual hold cost. Side by Side remains suspect: compare a rat now with both next turn and save the cases where a stronger search chooses worse. Compare run growth use to same-build human runs, with upgrades, purchases, removes and nontrivial passes. |
| Fight ends and pressure | Play whole Hard acts with the strongest player and the gate's wider player. Save seed, board and cause of any joint stall, and separate cases won by the wider player only. Include the Tenant, Cell Nine, the Barricade, counting through prizes, most costly Hard rooms, removal-resistant starter and safe-wait with high Block and all four packages. The rules price each repeated burst and the foe's own escalating moves. The harness's finite search budget belongs to the pilot. There is no fight-length cutoff in play. |
| Pool and map | `discover:pool-seen` reports actual seen by rarity, repetition within a run and overlap across runs, ordinary/boss sources and the opening slot. Bump time from the one-act sample to new floors and read the reference beside it. Use seeded `MapRules` checks and client typecheck and suite on gameplay merges before trunk, with cheaper representative samples where the current suite is too expensive. |
| Names | From the lane, `python3 -B yard/tools/research/titles.py lint --dir docs/yard/beast/research`, then `titles.py check` and `belongs.py check` with that dir and `--items` pointing to `work/names.json` in this seat. Title lint passed with 10,425 entries. Both checks returned zero hits on the final 164 names. The first title pass changed R16 to Back in Your Box. Also ran the belongs lint read-only. Outputs are in `work/titles-lint.txt`, `work/titles-check.json`, `work/belongs-check.json` and `work/belongs-lint.txt`. The belongs lint reports inherited owner-form and common-word diagnostics. The name scan ran to completion. Used the filled list for LN30. No reseeding, research fetch, sim, gate or write to the lane or run. |

#### The ask the pool answers

**T5-second-route.** Keep the Show's engine and rebuild the Volume in place. In the old arm big cards did their job first and then made their reader useless. On 14 of 34 measured big-noise turns the reader stayed in hand. The requested 17-card run test on the strong pilot recorded Volume 0/40, Show 6/40 and plain decks 0/40 at the as-decided arm. The later boss-as-rooms proof is a different size arm. Encore helped on its own while Air Horn, Wall of Sound and Make Some Noise! each fell below the prior comparison. Draw and unsupported panic are distinct causes.

Air Horn now removes existing panic when all foes are already in. Wall of Sound makes a full cage's cost payable, including through its improved face. Its 54-bar example exists even with no foe left to scare. The value is strong without Encore's draw and available on the actual turn a Volume deck went wrong. Noise expires and is spent, so the player chooses when to cover a completed door and when to reserve the reader after a second generator. Cheap basic Loud is excluded at both tiers. The independent Rig and Crowd also give the bars and room packages their own act-clearing candidates.

Run the old arm, new readers alone, new makers alone, and both, with Encore's draw equalized or removed within paired comparisons, and the Show uncut. Stage the two judges of the hypothesis: count filled-cage turns where a reader is both playable and useful, then count paid/burst doors and health lost in those same states. A reader can clear the cheap-cage test and still lose rooms because the available stock does not match the deal; record co-draw, reader choice and source card order. Repeat on A2's best piloting at the settled boss sizes and the ask's given Act 2 snapshot. The ask's own three acts in ten is the criterion, with dev first and confirm after. The design resolves the reader's missing job. Clearing the criterion and route band remains an implementation reading.

#### What the engine cannot express yet

- **Cage amounts and staged acts** at `yard/games/beast/mechanics/cage/{rules,port,types,words,scales}.ts`. Add spent big-noise read, printed-eligible feed, separately sourced star/spook change, choice of mount instance, spend-and-scale bar operation, conditional targeted reads, `payHealth` before a legal installation, and selectors for current cage occupants or direct-source class and before/after intent. Snapshots are from the operation phase. Add the live views and forecast of each, and teach share/search to read the new sources. Existing scalar events remain for unchanged faces.
- **Dread** in the cage hooks. Count state per enemy and source, early player-turn batch before draw, per-application event attribution and transfer/spend, and state serialization. Handle `forget`, summed echoes, a burst and a terminal door in the game's event order. No direct engine damage op for foes. Add effect amounts for tick/next-move suppression, source facts and named glyphs. Use the standard core StatusDef for the existing three.
- **Post-action condition and choice plumbing** in cage and core ops/forecast where needed. For `topdeck`/Burn branch callbacks, carry the actual instance result before effect continuation. Use the existing pause/resume flow to choose a card. For Burn, the engine's eligible-instance list enforces the protected last live copy of each kept kind. Add a branch to the existing end-turn projection for Scaffolding's keep offer, with choice meaning, full price and release path. Core prize still skips the next move for any selected loose target. Terms that preserve the boss's count must be exposed through the module hook even on a skipped move.
- **Exhausted powers and trophies** need a live played glyph for each armed effect, with empty/available/consumed state. The same effect definitions feed word rendering, forecast and count claims. Implement event triggers that run after a completed draw, actual prize denial, blocked hit, door, mount/consume or run-in batch where appropriate, with deterministic order by effect phase then definition id. No repeated trigger from its own derived event unless the effect is an arrival echo evaluated by the finite run-in list. Hard-only jury effects should have explicit alternatives so the ordinary simulations exercise both.
- **Drawn Nan group and extra shop slot** in `yard/packages/core/src/content.ts` and `yard/packages/core/src/run/rewards.ts`. Current `FirstChoice.draw` only samples cards. Add a `drawRelics` option for taking a seeded distinct subset from the allowed list, using existing draw logic with a stable key independent of the card stream. Add the extra-slot event for House Account at the actual shop-stock boundary, with its quoted money cost. Reuse current boss reward slots and pity. Roll reward data once per screen so hovering or resuming can't change the offer.
- **Per-bet terms** on `dare.bet`, serialized with the open bet and the quote before a card goes down. Resolve midturn door before the terminal fight close. Trigger payout modifiers against base, then flat prize money, and pay health at the next due player boundary. Preserve the final-fight nonlethal forfeit behavior. No dare rule writes cage state.
- **A4 hooks** for Director and SCP-3125, existing left-behind encounter facts and possible Netted intent. Their pressure belongs to the foes and the map, as does a holder's ability to eventually finish on the starter. This pool supplies cheap targeted answers and general alternatives. The guard or its boss writes what the preview consumes. None of these need a new foe or a new art production pass in A3.

#### Most broken

1. **Deafen an already full room and make it hold.** Make Some Noise!, Louder!, Bullhorn, then Lights Out and Jump Scare. With Bullhorn on Lights Out these two contribute (2 × 2 × (5 + 3 + 3) = 44) big noise. Wall at base gives 138 bars, or Sound Check trades some of that surplus for removing panic. Earplugs lets the player do this late. The danger is a hand missing the reader, or a prior loud card bringing in a foe before Earplugs.
2. **Stack Dread on the biggest nerve, then multiply the ticks.** Mark, Night Shoot, Don't Look Away, Double Feature, then Night Marathon or Across the Hall into a multi-foe room. With stacks 24 before the tick, Double Feature gives 48 Fright and Night Marathon's better face can cash those 24 before the tick for 96. Broadcast Delay can accelerate natural ticks. The player has to buy the time and cover an arrival before their next hand.
3. **Build a rig battery and turn it into one giant scare.** Two mounts, 30 bars, Double Up to 65 (base floor 5), then Rattle with the other mount. Spend 32 for 102 Fright at base while 33 bars remain. A gate that reaches nerve before those bars are up can turn the shot into a burst. The spent mounts are gone.
4. **Hype twice through the floor.** Wait For It, Hype Man, Turn It Up, Go Viral, Megaphone, The Unboxing and Crowd Barrier. At Hype 22, Megaphone and The Unboxing together deal 95 before Loud. The same Hype is still there for the next shot. An early Reveal or Cool Down spends the stock, and excessive panic before the bar reader costs health.
5. **Catch the hardest pusher and use the entire cage again.** A Hundred Days takes the front foe on very short bars; Crate of Clamps adds its base push; Build Another Door and the real bars make successive midturn captures. Each door may spend opportunities for a group bet and split the square.
6. **Film a chain of run-ins.** Spread Dread, establish Everybody Back In and No Off Switch, then use one quiet run-in. The cascaded echo gets larger as later foes have larger nerve. The best chain can overload a cage even without playing Loud.
7. **Take enough money to change the next floor.** A four-head close with Last to Leave and Cash the Cheque already open stacks square and bet payouts, then Double or Nothing and Mixed Bag buy the next mounts or multipliers. A burst drops the head count before any payment, and a small premature door settles both bets immediately.
8. **Draw most of the deck in one hand.** Party Popper on qualifying loud work, Turn It Up, Check the Locks and Play It Back take you through several different readers. Used-up and already-played copies stay out. Test the coldest next hand as well as the chain: the opening deal wants remaining cards and the player paid a deck slot in every fight.

#### Late notes

- **LN6 — taken.** The Beast wins by caging every remaining thing.
- **LN7 — taken.** Keep the owner's A Hundred Days and its dated fixture.
- **LN8 — taken.** All routes end at the Site's last cage, with the Foundation among its contestants.
- **LN9 — taken.** Draft, trophies and the branching Site all serve that contest.
- **LN10 — taken.** Challenge names cover prizes, long stays, auditions, countdowns, noise and a replay.
- **LN11 — taken.** The host's labels supply the joke while the Site and its threats stay serious.
- **LN12 — taken.** Use the existing licensed cast and credits, caging and original look. Read its word scope with LN412.
- **LN13 — taken.** Four named scaler, maker and ablation pairs, including two different leading channels.
- **LN14 — taken.** Every count read enters the module's scales list from its face operations.
- **LN15 — not mine.** T2's referee round and briefs repair already belong to story.
- **LN16 — taken.** Only this seat's `draft.md` and `work/` were written. The art and gate instructions are for the picture seat.
- **LN17 — taken.** Pool actions retain the built End turn and its video control.
- **LN18 — taken.** The new cards' names and live count spots use the host's existing video frame.
- **LN19 — taken.** Threat rises in play, and the caging actions let the existing frightened exchanges work.
- **LN20 — taken.** Use the carried owner ledger, evidence checks and promises for the pool.
- **LN21 — taken.** Offers pay the visible branching Site map by kind.
- **LN22 — taken.** The chosen reward depends on the kind already shown while choosing a route.
- **LN23 — taken.** The built Site floor plan draws the map that feeds the rewards.
- **LN24 — taken.** Keep the controls' plain jobs and the game-owned frame. LN412 governs the words.
- **LN25 — not mine.** The placement of jokes in the frame is a graphics and style choice.
- **LN26 — not mine.** The kept renderer is the T7 frame.
- **LN27 — not mine.** The chalk on the End turn control belongs to the kept graphics.
- **LN28 — not mine.** Attack poses belong to the graphics pack.
- **LN29 — not mine.** Existing art acceptance floor belongs to the graphics measure.
- **LN30 — taken.** Filled list used. Title lint and both name scans ran read-only.
- **LN31 — taken.** Match grown decks against grown plain controls and make offers pay for a growing deck.
- **LN32 — taken.** Keep the settled cage, first-round terms, dares and map. Draw, omission and route tests have independent arms.
- **LN33 — taken.** Preserve row 7 as the earliest Hard placement, with the existing dated test carried forward.
- **LN34 — not mine.** The art seat owns scene measurement records.
- **LN35 — not mine.** The original round brief was withdrawn in LN36. Its live play questions appear under LN37 and the panic rows.
- **LN36 — taken.** All added scare and Loud effects use sourced cage Fright, with panic beyond nerve and the held fixture.
- **LN37 — taken.** Compare best plain decks and replaced scalers, isolate weak decisions and retain rounds. Take Cover's comparison controls defense.
- **LN38 — taken.** Use at-zero stays, chosen ordinary aims, real shut doors, names read from effects, scales and cage value.
- **LN39 — taken.** Keep three Hard stops and two ways in the map's rules.
- **LN40 — taken.** Add reward, laid, offer and saved-cell facts to the shell's existing arrangement.
- **LN41 — taken.** This pool handles route replacements, the term on the owner's cell and suitable gear. Chassis strings and story directions remain with their asks.
- **LN42 — taken.** Make the Volume payoff useful even on full cage hands. Preserve the new A2 order search as baseline.
- **LN43 — taken.** Repeated escapes raise the future hit, and the shared arms read the actual burst board and extra width.
- **LN44 — taken.** Cut the idle days count, specify the pot's distinct money job, and reread real-route damage, Everybody Back In, draw order and boss threat.
- **LN115 — taken.** Immediate Fright and Dread packets both attribute work through the cage port to a card.
- **LN116 — taken.** Each rendered claim points to an engine effect and fact, on both tiers and all surfaces.
- **LN119 — not mine.** The call is in the shipped intro. Card rewards introduce no second scene.
- **LN124 — taken.** Prize money, trophy, ends and shut-in wording use established words and sources.
- **LN125 — taken.** Preserve firstFight slot and Rest/Read. Shuffle the options behind Nan.
- **LN126 — taken.** The opening still uses the labeled reward view and retains the core Rest choice.
- **LN127 — taken.** Hard rooms preview trophy pay. Burst shows its own actual state, including Dread and spent bars.
- **LN151 — not mine.** The art band and prior frame probes belong to T7.
- **LN152 — taken.** A burst drops excess Fright and Duck remains a quiet way to calm back to nerve.
- **LN155 — taken.** Carry the owner's named Tenant replay as an unchanged regression.
- **LN153 — taken.** Last-copy Duck remains kept and its calm is teachable in the first room.
- **LN154 — taken.** Cover repeat-price, real-door and strongest/wider play arms with timed intent, safeguards and ramp.
- **LN156 — taken.** Preserve half-nerve recovery, no panic, no already-landed run-in, and the original named test board. Stress Dread after the same burst.
- **LN160 — taken.** Use the shell's existing facts and tooltip placement for every new control and count it exposes.
- **LN161 — taken.** Keep Buffering's data and escalating Cornered. Core player credit is the Beast.
- **LN163 — not mine.** T7's pixel and art checks are maintained on the kept client.
- **LN165 — not mine.** Face, backdrop and cold-reader evidence from the art round are graphics work.
- **LN169 — taken.** Nan keeps the last Duck and explains it on her shop page. Art overlays remain in their lane.
- **LN170 — taken.** Solve filled-cage Volume and use mount, Hype and Dread hands to force distinct order decisions.
- **LN171 — taken.** Remove the tally from general UI and retain the fixed term on the owner's cell.
- **LN181 — taken.** A Hundred Days visibly records the exact duration. Tally Stick's old role is selection without a days bank.
- **LN172 — taken.** Every pool count gets effect and setter claims plus a cold read by play.
- **LN173 — taken.** The pot's reward role is prize money and dares while the actual door still spends bars.
- **LN182 — taken.** The old redundant gauge has no replacement door currency.
- **LN174 — taken.** Bars cover the door, big noise funds one conversion, Hype powers the Show and Dread pressures nerve over beats. Push is derived.
- **LN175 — taken.** Hype holds from one hand to the next and pays only when a named card makes use of it.
- **LN176 — taken.** Broad finite table of makers, multipliers, converters, protection, cash-outs and supporting trophies.
- **LN183 — taken.** Deepen all five named areas on the kept mechanic, including real roles behind the old pot and tally.
- **LN177 — taken.** Compare core card and trophy participation to the checked reference, and name the semantic operations to probe.
- **LN178 — taken.** Use the existing independent reference count from Slay the Spire.
- **LN179 — taken.** Unclosed occupants never sit through enemy moves for free. Defensive patience gets its own attack price read.
- **LN184 — taken.** Probe bars-first, high Block and delayed door on both difficulty settings.
- **LN180 — taken.** Test repeat pressure and rescue under safest real lines, especially the new defensive trophy engines.
- **LN185 — taken.** Use its counts and waiting questions on the new pool. Graphics probes remain at T7.
- **LN186 — taken.** Keep v0.5 as the prior playable record.
- **LN187 — taken.** Build from the revised cage semantics and keep the older findings as data.
- **LN188 — taken.** Use the finished reference and its mechanical parts, with the theme research already present.
- **LN189 — taken.** Count makers, protectors, cash-ins and trophies across the whole pool. Core groups are cage and Show.
- **LN192 — taken.** The cast, story and kept visual treatment supply the play and its voice.
- **LN193 — not mine.** Full 3D production belongs to graphics. The pool uses its existing facts and poses.
- **LN194 — taken.** Every route still ends with things in cells.
- **LN195 — taken.** This design stays with the closed pen rules.
- **LN196 — taken.** The last deck still faces SCP-3125 as the final gate.
- **LN197 — taken.** His real fight is the final test. The kept video follows the fight.
- **LN198 — taken.** The example and cards rely on the kept SCP-3125 credit and ending and use no book material.
- **LN199 — taken.** Cage stays central and every core family has room to branch. The story and look underlie it.
- **LN200 — not mine.** Asset import and temporary art replacements belong to graphics.
- **LN201 — taken.** Close the reader price holes, keep a dangerous enemy turn and compare route decks after ordinary rooms.
- **LN202 — not mine.** Soundtrack is part of the kept client production.
- **LN203 — not mine.** Fallen staff placement is a room and art choice.
- **LN204 — not mine.** Site damage is already in the graphics work.
- **LN205 — not mine.** Viewer tooltips belong to the kept support on the scene.
- **LN206 — taken.** No card, trophy or count reads viewer status or fallen crew.
- **LN207 — taken.** No pool line comments on the story dress's gameplay role.
- **LN208 — taken.** Use fight data for the new markers and leave scene extras as scene data.
- **LN229 — taken.** Counts have claims and reasons visible in play. Preserve close on loss and current source forms.
- **LN230 — taken.** Preserve the kept credit and proper status nouns in the common view. New effects get facts and tooltip anchors.
- **LN231 — not mine.** Wiki publishes credits from the game's data in W1.
- **LN232 — taken.** Supply the player explanation, the legitimate setter and share for each core count. Test safe wait alongside.
- **LN246 — taken.** Go past the slice with 100 reward kinds and 54 trophies, and put partners' real contribution on trial.
- **LN247 — taken.** Same increase belongs to A3 itself. Test together and apart, including actual late-game build diversity.
- **LN248 — taken.** Midturn shut settles the earliest eligible dare before the fight pays.
- **LN249 — taken.** Owner's cell keeps bars, empty slam has no door and no betting result, the boss counts prized moves, and Last One In is picked by the module.
- **LN250 — taken.** Show and Volume have matched draw controls. Their payoffs have non-draw wins to demonstrate.
- **LN251 — taken.** Keep the author's play and fixed figure, and isolate whether it saved bars or squandered a group reward.
- **LN252 — taken.** A Rig and a Crowd each have a full list and a distinct class of proofs.
- **LN253 — taken.** Keep Take Cover's r9 base, give Block its draw-place price and subtract defense when turning it into offense.
- **LN254 — taken.** Carry old waiting readings, compare the new safe-wait arms and expose repeat prices to A4 encounters.
- **LN255 — taken.** Keep one last copy of each protected kind. Every other copy can give up its place.
- **LN256 — taken.** Test the bar and crowd decks separately against plain across full acts, with subtractions of their makers and readers.
- **LN293 — taken.** A2's stronger boss player and source-aware leaves govern this new test. Its search rollout bound is not a game rule.
- **LN354 — taken.** Big noise has a floor and useful full-cage readers. Dares claim actual payment. Empty-cage bars survive the turn.
- **LN356 — taken.** Power and exhaust facts say Used up as built. The existing entry line and shared terms stay in the credits.
- **LN364 — taken.** Open on a variable three-of-sixteen draw. Keep whole-run exposure beside the reference and the one-act sample.
- **LN367 — not mine.** The code-built 3D client is the kept renderer.
- **LN383 — not mine.** The T7 patch and decisions belong to that round.
- **LN384 — taken.** Keep old builds and failed measurements. Carry a retune on the work that revealed its cause.
- **LN385 — taken.** A playable build stays available; the advisory findings keep their ordinary owner-directed disposition.
- **LN386 — taken.** No switch of the playable screen is made by this draft.
- **LN388 — taken.** The historic waiting failure remains A6 evidence. This pool specifies the defensive combinations to read again.
- **LN389 — taken.** The existing one-act census is the start. Preserve the whole-run request for F3 and use actual new measurements when later acts land.
- **LN390 — taken.** Same-build human growth-use data is still missing. Record the limitation on any read that needs it.
- **LN399 — taken.** Starstruck is binary in facts, with its actual hit modifier on the intent. G2 owns the glyph defect.
- **LN400 — taken.** A Hundred Days is a specific hand visibility case in the pool replay. Layout repair remains G2's.
- **LN401 — taken.** Mounted and other installed instances have a live drawn glyph and consumed state. G2 owns layout.
- **LN402 — taken.** The two five-word names are shortened. Use the at-rest row with the play state that caught them.
- **LN403 — not mine.** The figure-band tuning belongs to the 3D graphics stage.
- **LN412 — taken.** The name check is against saved title/works data for the new pool. A real name in inherited words is no ruling.
- **S1-Q1 — taken.** Use the owner's 4.0 answer with scope, entry attribution and the client and wiki credits.
- **S1-Q2 — taken.** Carry the owner's hook intact.
- **LN415 — taken.** Keep page coverage and the current client suite's sample/time defect visible when implementing. A1 owns the sweep repair.
- **LN416 — not mine.** Art edge tuning was carried to G3.

#### Decided in your seat

| Decision | Alternative | Evidence and how to overrule it |
|---|---|---|
| Spend Volume's noise on a payment that works after run-in. | Give more loose Fright or keep one bank for every reader to use. | The ask counted blocked readers in full cages. Overrule if the full-cage arm uses the reader and still loses more than a matched plain deck. Diagnose co-draw, target fit and costs first. |
| Separate Rig by a mount fuel cost and Crowd by Dread. | Assert big bars and occupants in an ordinary draw are already two routes. | Rattle's prior arms paid for their own burst, the reader must ask something more than preexisting bars, and the crowd takes its own timing bill. Overrule using each clear against both equal hand and equal draw, with its new cost removed as the comparison. |
| Quiet ordinary starters do the whole first lesson. | Solve safety with a stronger starter or upgrade automatically. | A2 measured useful picks after its mended play, and Hello's old volume made the Popper free value. Overrule only if the first-room replays show the singleton/paired floor failing ordinary play, after order and opportunity costs are fixed. |
| Remove days from the run summary. | Design a second day resource or make a delayed payout. | Cold players had no application to name, and waiting then pays twice. Overrule by a distinct playable between-fight job backed by A4 data. Keep the 100 on the card and its own closed cell. |
| Preserve the battle screen's pile and map logic and use generated words. | Create new panel rules for new effects. | Existing truth, face and first-time findings are caused by what each action actually does. Overrule when the single engine projection cannot show a field by adding that field, with the engine as source. |
| One catalogue for three acts, with a wide roll for Nan. | Fix the same opening trophies or allocate exclusive act card pools. | LN364's strongest problem was the fixed opening slot. The full-run exposure depends on distinct work, not labels. Overrule from full-run exposure and acquisition readings if even a tuned offer curve cannot pass. |
| New statuses use explicit source-aware cage operations, and only actual positive changes appear as Fire. | Credit generic health loss or idle reads as output. | The gate needs visible sourced nerve loss and player-fired effects. Overrule by a shared chassis expression that produces the same events and observable semantics. |
| Keep scope at design and read-only name checks. | Simulate figures against a substitute engine or alter the lane. | A3 asks for a blind draft. Overrule at synthesis by implementing, then running strongest-player checks under the shared lock on the correct data and seed partitions. |

#### Asks

- **what** Existing T3-refill-line. A caging game needs a calibrated route-line reading when stress uses room refill. The route tool's current `shape.ts` still keeps nerve stock per room and then refills. A turn's measured Fright tops out at that stock regardless of the scale of a successful conversion. Print the calibration against this same shape, with finished rooms and effective Fright alongside the ratio. Needed when reading the arranged routes beside health-stress controls. **to** harness. **path** `yard/packages/discover/src/shape.ts` with the band in `yard/harness/targets.ts`. Keep the existing ask rather than filing a duplicate.

#### Open

1. Implement and play the four routes at real Act 2 and Act 3 sizes. First prove Volume against T5-second-route, with next priority the strength, wait cost and provenance of Dread at and after a burst. Pair each with its missing-part arm and winner's reached tier.
2. Read slow lines, dangerous doors and the latest A4 gates on the strongest and wider players. Existing Side by Side and the new chance/draw and guard interaction need tests. A4's last two floor packs and pressure jobs remain dependencies.
3. Read card and trophy fires, weak-card causes, no-cruise, offer judgment and full-run exposure. The present share is a catalogue count and the exposure is an estimate. Confirm with whole runs and people using their growth.
4. Implement all promised face, count and prize facts and play their regression fixtures before a merge. The check for the old titles passed; the inherited belongs lint diagnostics go with the research data. The renderer shows the statuses and installed pieces using the kept look.
