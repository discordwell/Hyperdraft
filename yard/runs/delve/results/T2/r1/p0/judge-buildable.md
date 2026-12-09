# T2 r1 p0, judge-buildable: can each draft be built in this engine and proved by its checks

The drafts are in the gameplay lane, `docs/yard/delve/story/draft-*.md`. Line numbers below are theirs. The engine's
facts come from `docs/yard/delve/research/engine-costs.md` (§1, §3, §6, §7) and `what-binds.md` §3 and §4. The checks are
the fifteen rules in `yard/packages/lint/src/story/` and the harness's reader in `yard/harness/checks/story/run.ts`.

## Ranking

| Rank | Draft | Hook carried in a form the checks hold | Proved as data | Run layer, against the engine |
|---|---|---|---|---|
| 1 | draft-3, *The Buried Sun* | Yes: the splinter, traced through both seams; hook-object passes | **Yes.** Its encoding passes all fifteen rules, rerun here | L. The simplest loop: dig one cell, resolve it, go home. No night system to build |
| 2 | draft-2, *Holing Through* | Yes: Fell's survey, with hook words and holders | The kit, yes (reproduced here exactly). The rest is mapped in §15, not run | L, with two couplings that cost more and one that reads as a countdown |
| 3 | draft-4, *Dig Quietly* | Yes: the tablet, with hook words and holders | The kit, yes (run here). The rest is mapped in §11, not run | L, the heaviest: din, located arrivals, walk-back cost, fittings, with the night trigger left open |
| 4 | draft-1, *The Quiet Seam* | Yes: the Keeping Lamp | The kit, yes (run here). The gate would fail as written: more than 50 cases have no way in or out | L, the clearest spec (12 chambers, nights at home), but rows are not days |
| 5 | draft-codex, *Morning Underfoot* | Weakly: the shutter is not the hook's thing, and no hook words are given | The kit fails as written (`kit-fixed` in 1,000 of 1,000 routes) | L, and the least specified: no state or action can be read off it |

**How LN13's "rank on the hook first" is applied here.** Each draft's hook is judged first, through this seat's lens:
whether the hook is carried by an object the hook check can trace, whether its stakes sit on spine lines every run
sees, and whether it needs a mechanism the engine lacks. Four hooks pass that test, so it separates only draft-codex.
Whether the owner would repeat a hook, and whether its stakes fit the tone, are the other judges' lenses. My one-line
read of each is in its section, and it does not move this ranking.

## What holds for all five

- **Every run layer is L.** All five refuse the lead board under new words (LN8), so each needs the run layer behind an
  interface: 1,624 lines of `core/src/run` today, plus board features and client screens (engine-costs §6). That
  interface lands before A4 (engine-costs §7, "The run structure"). The drafts differ in how clearly they specify it
  and in how much they couple it to the fight.
- **Every draft maps its layer onto the check's days.** Each puts the spine by depth (a row or a band is a day), so
  every run sees every spine beat in order. The check's sampler (`runs.ts` `dealRun`) deals pool scenes onto free days
  2 to 11 in any order. That covers every order a dug layer allows, so a pass under the sampler holds in play.
- **A consumable system is new in all five.** Bundles, a belt, pack food or pocket things. The chassis has no potions
  (what-binds §4). Each needs a resource row, M (engine-costs §3).
- **A correction to drafts 1, 2 and 4.** They say the story checks cannot read delve until ask `T1-story-table` closes.
  That is true only of the content side. `bibleOf` reads `games/delve/bible/story.ts` with no row in `GAMES`, and the
  content view carries `openings` only when a game has a telling (`content.ts` line 188). So on delve today the three
  T2 gates (`pieces-read-as-intended`, `spine-must`, `dates-agree`) are decided by the bible alone. The ask blocks the
  telling and the player-facing words at A4 and F1, not T2.

## draft-3, rank 1

**Hook.** "Somebody buried the sun, and the night will not end until you dig it back up." It is short and easy to
repeat, the stakes are every morning, and each act is one layer nearer the sun. The splinter carries it from the
first scene to the last.

**Proved.** Its encoding (`scratchpad/draft3/story.ts`, 64 scenes, 10 people, 24 facts) was rerun here on the lane's
lint: all fifteen rules, 0 findings. The three T2 gates pass. Rules 1 and 2 cover 18 must-see facts, 3 bosses, and 51
cases with ways in and out, over 1,000 sampled runs. The hints rise 2, 3, 4. The kit check gives 25 runs with three
pieces and 975 with four, across 9 finales. The draft reports that a copy with Marl never introduced fails the gate, so
the pass comes from a check that can fail.

**Take.**
- The encoding itself, as the synthesis's starting `story.ts`. It is the only draft already in the type's shape and
  passing it.
- "A row is the 'day' of the story data" (line 325): the cleanest bridge from a dug layer to the check's model.
- The run loop "After the cell resolves, she goes back to the house" (line 315): one dig, one result, home. It has no
  noise meter, no night trigger and no located arrivals, so it is the cheapest run layer of the five to build and to
  explain.
- The pursuer held in reserve, not written in (line 333). Nothing has to be built until T5 shows lingering pays.
- Elites pay keepsakes as rewards, not as optional steps, so every optional pay is inside the `Pay` union.

**Drop or change.**
- Services after every cell, gated only by food and ore (lines 315 and 347 to 348). The chassis's scarce days off
  (four an act, DESIGN 6.3) disappear, and no new count replaces them. Derive the scarce-action count from the layer
  before A4 (what-binds §4, "Hub and days off").
- The layer's size, "about five cells across and twelve rows down" (line 311), means 60 cells an act and at least 12
  digs to each boss. Most of those cells are generic fights for A4 to author. A smaller layer means new row days in
  the encoding. That edit is cheap now and dearer after A4.
- "About every other Act 3 fight gives a piece" (line 507) yields 25 three-piece runs in 1,000. That passes the
  check, but "fewer" almost never happens. Draft-2 showed the fix: fewer pool pieces give a find.
- The draft's pool tables (lines 410, 450, 486) hold only each piece's opening. The closes exist only in the scratch
  encoding, in a scratchpad that can be cleared. Copy the encoding into the lane before anything else.
- The person ids are names (`wren`, `stowe`), not roles. LN12 binds only the title and the hook, but the drafts that
  key people by role make the naming pass at A4 cheaper.
- `one-face-one-person` read no pictures (`pictures: []`), so rule 9 is unproved until G1. Draft-4's picture list
  (its line 632) is the template.

## draft-2, rank 2

**Hook.** "Something's digging up to the town. You dig down first." It is easy to repeat, the eerie stakes are a whole
town, and the title names the last scene. The hook check can hold it: the survey has hook words and holders at both
seams and at the end (§13).

**Proved.** The kit was rerun here from §15 on the lint's collectible rule: 296 runs with three pieces, 704 with four,
10 finales. That matches the author's figures exactly. Everything else is mapped and not run, but the mapping is the
most direct of the unrun drafts. It gives explicit days (spine at 0, 0.5, 0.75, 1, 6, 10, 12, 13; every pool case
"from day"), groups, follow-ups, Hard flags, facts with harms and ties, the turn scene, seam steps, objects, the kit,
meetings, who is gone, limits and chronology. Every pool case, and each of Act 1's cold opens, has a way in and a way
out. Act 2's two cold opens have no way out, and Act 3's cold open, the midpoints and the late cases are written as
lines with no marked way in or out, so the gate would list about eight cases until the synthesis marks them. Every pay
is in the `Pay` union. The hints rise 11, 13, at least 16.

**Take.**
- §15 (line 592) as the checklist for the synthesis's `story.ts`, whichever draft wins.
- "In Act 3 only the Tenth and the three elites put a block in the kit" (line 275). It is the one measured move that
  makes "fewer" a real outcome (36 of 1,000 before it, 296 after).
- The named fallback (line 647): fixed routes on the same sheets. It is the only draft that says what survives if the
  L run layer cannot be afforded.
- Night inside the fight as arrivals with a tell (§3.1). That is waves, which the engine already has (S, engine-costs
  finding 7). No separate night encounter is needed.

**Drop or change.**
- "the Folk Below's road appears on it a little higher each night" (lines 407 to 408). A line climbing toward the
  town reads as a countdown, and L75's ledger check asks whether anything counts down. Drop it, or make it a tell
  that comes with arrivals.
- "A lamp put out on the route leaves a dark stretch, and the next night comes along it heavier" (lines 419 to 420).
  This feeds the layer's geometry into the fight's setup, a run-to-fight coupling that none of the cheaper layers
  need. Keep light as a stock, and drop the geometry.
- Sillstone as "A wall block that takes the Borer's blows" (line 312). A thing with its own health in a fight is a
  structure: M to L, because damage, intents and the forecast assume only the player or an enemy (engine-costs §3).
  Write it as Block.
- The token's "Dov comes down the cage once" (line 315). An ally in the fight is a third unit kind (`UnitRef` is the
  player or an enemy). Make it a one-shot effect.
- "Tapper ... copies the player's last move" (line 106). No operation does this today. It is unverified against
  core's closed list of 34 operations. Leave it to T3 or drop it.
- The station is "the safe place every seam ends at" (line 412). The draft never says whether, or how often, the
  player returns to it inside an act. That is the run layer's service economy, and it is open.

## draft-4, rank 3

**Hook.** "You're clay, and your lazy maker wants you quiet. Permanently." Each act is one of his remedies, so it
carries the run. The tablet carries it in the data: hook words "dig. quietly" and "his tablet", held at both seams
and at the end (§11). Whether a comic cause carries a last boss is the tone judges' call. The draft gives its own test
for it (§1.4).

**Proved.** The kit was run here from §7.3 and §11: 40 runs with three pieces, 960 with four, 9 finales. It passes.
The rest is §11's plan, the most complete on paper. It gives keys, facts with ties and harms, the turn scene, follow-ups,
elites, hint counts (5, 8, 9), objects with hook words and holders, the kit, chronology, and the only picture list for
rule 9. Every piece has an opening and a close. None of it has been run.

**Take.**
- §11 (line 572), and its picture list (line 632) in particular, for G1's rule 9.
- "Depth is the story's day" with spine bands across the layer's full width (line 246), so every route breaks
  through every spine scene.
- Kit kinds that each switch off one of the boss's made things (§7.4). Each is an S modifier on features the engine
  already has: a summon, an intent, a heal.

**Drop or change.**
- "Night comes after some digs ... How many digs, and how much din wakes him, are T3's" (line 199), and "What a
  return costs is T3's" (line 202). The run layer's two pressures are left unspecified, so the layer cannot be
  costed or checked against L75 until T3 writes them.
- Arrivals "at the opening nearest your noise" (line 197). Arrival points that follow the dug geometry are the
  costliest coupling of the five.
- "the fittings built at the Damp for this act" (line 210). If they are structures, that is M to L. Write them as
  relics for the act.
- Behind the Door pays "a tip: the boss's hollow and one sealed room lit" (line 285). §6.1 already shows the boss's
  hollow, so half the tip pays nothing. Keep the sealed room.
- "sherds, and first clay" (line 369). First clay is a material, outside the `Pay` union. Pay sherds and leave the
  material to A3.

## draft-1, rank 4

**Hook.** "Little folk hold the mountain up, and someone's starving them." It is plain, warm and played straight, and
it carries the run: who starved them, then the thief's trail down, then the share remade. The Keeping Lamp traces it
through every seam.

**Proved.** The kit was run here (rows 2 and 4 read as days 5 and 9): 387 runs with three pieces, 613 with four, 10
finales. It passes, with the widest spread of the five. As written, though, the gate would fail. The pool tables
(lines 175 to 191, 209 to 223, 241 to 253) give each chamber only what it "Holds". The nights are titles only. The
cold opens have no lines. That is more than 50 cases with no way in and no way out, so `pieces-read-as-intended` lists
`no-way-in` and `no-way-out` for each until the lines are written. Act 3 has no hint lines (line 156 lists Acts 1 and
2 only), so the advisory `turn-teased` lists Act 3 as flat.

**Take.**
- "The spine sits by depth, not by chamber" (line 126) on a 3 by 4 field: the smallest, clearest layer of the five.
- Nights as fights at the shaft head, "Around every third dig, with a tell" (line 128). These are arrivals with a
  tell, which the engine has (S). L75 holds because nothing is numbered.
- Noise as a later bill on night weight (line 130): one counter, with no geometry coupling.
- "each kind answers one of Reuben's weapons" (line 257). Every effect switches off a chassis feature that exists
  (summons, a Scene, hidden intents, one intent). All are S.

**Drop or change.**
- Write a way in and a way out for every chamber, night and cold open before this draft can pass the gate.
- "Haul it up: a bundle" (line 183), and the elites' "a keepsake" as an optional step's pay (line 189 and its
  siblings). Neither is in the `Pay` union. Pay a card, gold or a heal, and keep the keepsake as the elite's reward.
- "Each is said once an act at most" (line 85). The refrains rule is once a speaker over the run. The scenes as
  written already meet it, but the stated rule is looser.
- "if it is an elite, it moves off unless dug next" (line 154). This is one more run-layer rule, with no story need.
- Tag the Act 3 lines as hints after the turn, as drafts 2 and 4 do, so the count rises.

## draft-codex, rank 5

**Hook.** "You dig up daylight to bring morning back to town." The stakes are that the village packs up and leaves.
The hook object is a kitchen shutter (§11, default 11), which is not the thing the hook is about, and the draft names
no hook words. So the hook check would trace an object while nothing guards the hook's words.

**Proved.** The kit fails as written. "The shutter is the fixed piece, introduced at the start" (line 163). The
collectible rule reads the fixed piece only in the kit's own act, so the run here gave `kit-fixed` in 1,000 of 1,000
routes. With the fixed piece moved to Act 3's opening, every route ended with three pieces: four pool pieces fill a
cap of two on every sampled run, so the rack fallback (line 165) never fires. The spine is numbered prose (line 110
on), with no days or rows, and Act 1 has no midpoint. The synthesis would have to invent the mapping.

**Take.**
- Every piece written with both an opening and a close (from line 141).
- The pool window rule (line 159): "All Act 1 pieces first become available after the first night ... Gate and boss
  approach scenes play after that act's pool window has closed." It maps straight onto pool days.

**Drop or change.**
- The cut face (line 96): bands, skim or sink, "support shoulders", and footing heights. No state, action or count
  can be read off it, so it cannot be sized or built from this text.
- No elites in any act, and "Boss relic choice: Absent" (line 270). This drops chassis features the engine already
  has, and the kit check's elite rule then proves nothing.
- The fixed piece: move it to an Act 3 scene, or the kit check fails on every route.

## For the synthesis, from this lens

1. Copy `scratchpad/draft3/story.ts` into the lane first. It is the only proved encoding, and it can be cleared.
2. Use draft-2 §15 and draft-4 §11 as checklists, and draft-4's picture list for rule 9.
3. Whatever wins, keep the run layer's pressures to the cheap forms: arrivals with a tell (waves, S), a later bill as
   one counter, light as a stock. Avoid geometry that feeds the fight, things with their own health, and an ally unit.
4. Derive the scarce-action count from the chosen layer before A4.
5. Run `pnpm yard check --stage T2 --game delve` once `story.ts` exists. Today it decides on the bible alone.

## Evidence

- draft-3's encoding: `node scratchpad/draft3/run.ts` from the lane's `yard/`. All fifteen rules, 0 findings
  (figures above).
- The kits: a throwaway skeleton per draft (slot, day, group, follow-up, Hard flag and kit, read from each draft) run
  through `packages/lint/src/story/collectible.ts`, 1,000 routes at seed 7. The file is
  `scratchpad/judge-buildable/kits.ts`, outside the repository.

| Draft | Pieces at the finale over 1,000 routes | Finales | Finding |
|---|---|---|---|
| draft-1 | 3: 387, 4: 613 | 10 | none |
| draft-2 | 3: 296, 4: 704 | 10 | none (the author's figures, reproduced) |
| draft-3 | 3: 25, 4: 975 | 9 | none (its own encoding) |
| draft-4 | 3: 40, 4: 960 | 9 | none |
| draft-codex, fixed piece where the draft puts it | 2: 1,000 | 6 | `kit-fixed` in 1,000 of 1,000 |
| draft-codex, fixed piece moved to Act 3's opening | 3: 1,000 | 6 | none; the count never varies |

- `scratchpad/` is the coordinating session's scratchpad folder, the one draft-3's report names. Its full path holds
  machine names, so it is not written here (the repository is public).

## Late notes (LN1 to LN13, as the file stood at my last read)

| Row | Mark | How |
|---|---|---|
| LN1 | taken | Each draft is judged as a three-act game built and proved through the harness's own checks. |
| LN2 | not mine | The turn of a fight is T3's. |
| LN3 | not mine | The defining mechanic is T3's. |
| LN4 | not mine | The theme's verbs are judged by the theme lenses, not by this one. |
| LN5 | not mine | It concerns Four Dollars' animation. |
| LN6 | taken | engine-costs.md and what-binds.md were used as they stand. No reading was repeated. |
| LN7 | not mine | This seat names nothing. The drafts' name checks are the naming lens's. |
| LN8 | taken | Each draft's run layer was judged for its cost and how clearly it is specified. None is the lead board under new words. |
| LN9 | not mine | Colour measures are T6's. |
| LN10 | not mine | The mechanic drafts are T3's. Where a story piece would force one of the bench's costs (draft-2's wall block), it is costed above. |
| LN11 | not mine | It is T1's round-2 plan. |
| LN12 | taken | The hook comes first in every verdict. No draft or encoding uses the title or the hook as an identifier. Draft-3's person ids are names, which is noted. |
| LN13 | taken | The ranking leads with the hook, judged through this lens (see "How LN13 is applied"). The ten items' data-readiness is judged per draft. |

## Done

All five drafts were ranked through the buildability lens, with what to take and drop at the drafts' lines. Draft-3's
encoding was verified against all fifteen rules. Each draft's kit was run through the lint's collectible rule.

## Open, worst first

1. The only proved encoding sits in a scratchpad that can be cleared. If it is lost, draft-3's document lacks its pool
   closes.
2. No draft's run layer is costed in lines. All are L, and the interface must land before A4.
3. `runs.ts` deals a fixed act (days 2 to 11 of 12). A layer whose act length varies (draft-1's 4 to 12 digs) is
   checked under that fixed model, so the kit spread in play is not the spread the check prints.
4. The `Pay` union has no relic or consumable kind. Draft-1 and draft-4 pay those.
5. Rule 9 is unproved for every draft until pictures exist (G1).
6. The telling and the player's words on delve are unread until ask `T1-story-table` closes (A4, F1).
