# Drunk design: the bill (2026-12-03)

Run notes for rewriting bible parts 1 and 4 to the maintainer's ruling on the
owner's drinking direction (BRIEF §5.1). Documents only: `docs/yard/noir/bible/01-mechanics.md`
and `04-cards-and-relics.md`.

## Checklist

- [x] Part 1: §1 Drink paragraph; rules 13, 23, 78, 80-84, 129, 143; new rules 165+ in §2.7
- [x] Part 1: §3.1 Drunk row; §4 Bruiser and Fixer; §6.3 Iron Liver and Gin Mill note; §7 citations of rule 84
- [x] Part 1: §8 lists (drop `drunkThreshold`, name the new pieces with text forms); Fork 3; §10 item 7; §11.8 change log
- [x] Part 4: 8 drinks' notes and skip-whens; Black Coffee, Dutch Courage, Mean Drunk, Rotgut, Sacramental Wine
- [x] Part 4: drinking relics (Hip Flask, Swizzle Stick, Bar Tab kept; Breath Mints, Iron Liver, Hair of the Dog, Rosa's Tab, Bootlegger's Truck redesigned); Gin Mill checked
- [x] Part 4: §10 V entries (V2, V8, V20, V23, V34c, V34d, new V35, V36, existing-pieces line, turn preamble); §11 pairings; §12 table; §13 flags; §14 counts; §15 declined notes; §16 change summary
- [x] Self-check: no free drinking past 2 every turn; no state without a way out; no always-pick drinking relic; every keyword has a numbered rule; grep "spend limit" near "Drunk"
- [x] Commit

## Design decisions

- New rules 165 to 172 sit at the end of §2.7, after rule 84 (deleted, number kept).
  Rule 13 (order) carries the sequence: Block, Bleeding, the bill is read, Drunk
  drops, energy, the draw (each card rolled for Blur as it joins the hand),
  Reeling rolled, start-of-turn effects, stored effects.
- "Bill" is a keyword (rule 165) so rules and the forecast can name it. No card
  text needs it.
- Blur is rolled only on rule 13's draw. Cards added to the hand (temporary) and
  cards drawn later are never Blurred. Blur ends after rule 21, so a card an
  effect keeps is clear next turn.
- The ruling's default stands over BRIEF §5.1's sketch: a Blurred card can be
  neither played nor spent. `blurSpendable` is Fork 3's alternative.
- Relic jobs, one each, no hard conflicts (elite relics are given, not chosen,
  so a relic that switches another off would repeat pilot 1's forced trap):
  - Iron Liver: play a Blurred card for 1 more energy (the haze, paid in energy).
  - Rosa's Tab: Blurred cards can be spent, each as 1 wild (converter: Blur becomes case progress).
  - Bootlegger's Truck: a miss deals 10 to all enemies (converter: Reeling becomes a sweep).
  - Hair of the Dog: playing a drink ends Reeling (drink through it; the drink adds to the next bill).
  - Breath Mints: a turn with no drink drops Drunk by 1 more at its end (the binge-then-dry rhythm).
  - Hip Flask, Swizzle Stick, Bar Tab keep their text.
- Rejected relic ideas, with why:
  - Iron Liver as "pay the bill in HP, nothing rolled": switches off Rosa's Tab
    and the Truck when an elite hands it over.
  - Truck as "Blurred cards stay in your hand": at Drunk 4 every turn it sees 5
    clear cards a turn, the same as sober, so drinking past 2 is free but for Reeling.
  - Truck as "Blurred cards go on top of your draw pile": no window payoff reads
    the window between end of turn and the next draw, so the Legwork upside is illusory.
  - Hair as "a miss adds a temporary Shot of Rye": a second miss trigger beside
    the Truck is the same job.
  - Hair as "a drink clears the leftmost Blurred card": same job as Iron Liver
    (a Blurred card becomes playable).
  - Breath Mints as "Drunk 3+ becomes 2 and draw 1 fewer per point": same job as
    any certain-cost conversion, and near free.
- Gin Mill keeps "your Drunk becomes 4": turn 1 reads 4 (bill 2), turn 2 reads 3
  (bill 1) unless Black Coffee or Breath Mints clears it, and on turn 1 only a
  Drink 1 card fits under the cap. Real for every deck, near Mark of Pain's weight.
- Black Coffee keeps its text: once a fight, for a play and 1 energy, it clears
  the coming bill or makes room under the cap for a second round. It does not
  touch this turn's Blur or Reeling.

## Progress

- 2026-12-03: read worker.md, BRIEF 1.4 and 5.1, parts 1 and 4, core ops and tuning. Plan above.
- 2026-12-03: part 1 rewritten and committed (29778ee9): §1, rules 13, 23, 78, 82, 83, 84 (deleted), 129, 143, new 165 to 172, §3.1, §4, §6.3, §7.2, §8, Fork 3, §10 item 7, §11.2 note, §11.8.
- 2026-12-03: part 4 rewritten and committed (c85f9478): drinks and Black Coffee, Dutch Courage, Mean Drunk notes; five relics redesigned; Hip Flask and Bar Tab notes; Gin Mill note; §10 V2, V8, V23, V34c, V34d, V35, V36; §11 drinking pairings; §12 bill row; §13; §14; §15 superseded notes; §16.
- Self-checks run: grep for "spend" near "Drunk" in both files finds only text naming the penalty as replaced; table pipe counts consistent; every keyword (bill, Blurred, Reeling, misses) has a numbered rule.
- Wiki drift (not fixed, outside this run's files): `packages/wiki/data/rules.json` matched the base bible and no longer matches. Three wiki tests fail (rules.test "data/rules.json is the bible as it stands", build.test "passes every check" and "reports on its checks page"). The run that builds the bill runs `pnpm --filter @yard/wiki rules` and gives rules 165 to 172 examples or `no-example.json` entries.
- Code still on the old rule (for the engine run): DESIGN.md; core ops.ts, content.ts, rules.ts (`DrinkRules.spendPenalty`), observe.ts (`drunkStays`), text/render.ts; mechanics drink/drunk.ts, drink/index.ts, case/spend.ts and their tests; content-noir cards-neutral and drink-scry-pairs tests; protocol text.ts and fixtures.

## Pass 2: the critics' findings (2026-12-03)

Three critics (balance, rules-reader, owner-fit). Decisions, one line each:

- Accept: Truck "...and draw 2 cards" (critic 1.1); notes for §1 and §8.2 rewritten with the per-point arithmetic.
- Accept: Hair "Whenever you play a Drink card, if you are Reeling, you are no longer Reeling and draw 1 card." (critic 1.2), new V37 `reeling` condition.
  Decline critic 3.6's "leftmost Blurred card is no longer Blurred": at bill 1 one drink (which re-creates bill 1) clears the whole bill on 74% of turns (P(<=1 Blurred of 5 at 20%)), and it repeats Iron Liver's job.
- Accept: V34c timing (1.3); V36 never fires cardMissed, rule 170 "an effect ends it" (1.4, 2.5).
- Accept: Black Coffee "Draw 1 card" (1.5); upgrade "Scry 2. Draw 1 card." so the upgrade does not restore the free erasure.
- Accept: notes in 1.6 a-c, 3.7 a-c, 2.7, 2.8.
- Accept: rule 13/168 name which start-of-turn draws are rolled (2.1); new rule 173 "watch for a card you play" timing (2.2); Junk never Blurred (2.3); rule 172 rewritten (2.4 a-e, 3.1, 3.2 tail); new rule 174 a Blurred card is otherwise a hand card (3.4); rule 84 "Retired" (2.6 second half).
- Accept as measurement only: Fork 3 gains "damage lost to misses per Reeling turn" and the 1000/5000 alternative (1.1 lever, 3.5).
- Out of this pass's files, for the maintainer: BRIEF §5.1 "can still be spent" (3.3); wiki EXTRA_FORMS (2.6); Reeling scaling with the bill (3.5, ruling item 4); blur/reel weights (1.1, ruling items 2, 8).
- 2026-12-03: pass 2 written: part 1 rules 13, 78, 84, 166, 168, 170, 172, new 173 (§2.2) and 174 (§2.7), §1, §3.1, §6.3 note, §8 pieces, Fork 3, §11.8; part 4 Bruiser intro, Mean Drunk, Black Coffee (text), Absinthe, Hair of the Dog and Bootlegger's Truck (text), Gin Mill note, §10 preamble, turn, V23, V34c, V34d, V35, V36, new V37, Tier 1 leaf, §11 drinking 2 to 4, §12 bill row, §13, §14 vocabulary, §15 entry 8, §16. Wiki extractor parses the new rules (scratch run): Bill still has no users until terms.ts gains forms.
