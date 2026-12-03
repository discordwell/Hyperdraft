# Wiki and executable rules

Research brief for YARD, 2026-12-02. Tags: **[S]** sourced, URL inline. **[I]** inferred from the cited sources. **[J]** my judgment. Notes: `docs/yard/research/notes/wiki-and-executable-rules.notes.md`. Typed effect operations and signature counters are in `hyperdraft-lessons.md`.

## Findings

### Rules text from effect data

F1. Slay the Spire 1 keeps text and behaviour apart. A language file holds the sentence and marks numbers with `!D!`, `!B!` and `!M!`. The card's `use()` method holds the behaviour and reads `baseDamage` and `baseMagicNumber` ([Dynamic Variables](https://github.com/daviscook477/BaseMod/wiki/Dynamic-Variables), [Custom Cards](https://github.com/daviscook477/BaseMod/wiki/Custom-Cards)) [S]. The numbers cannot drift, but the sentence around them can [I].

F2. Slay the Spire 2 fills hand-written SmartFormat templates such as `Gain {DexterityPower:diff()} [gold]Dexterity[/gold].` from variables registered on the card. Its formatters include plural, conditional, show-if-upgraded and `diff`, which colours a value that differs from base ([decompiled v0.103.2 notes](https://blog-clooney-io.pages.dev/notes/sts2-localization-formatters/), [ModSmith](https://cpimhoff.github.io/Sts2-ModSmith/docs/concepts/localization.html)) [S, community sources].

F3. Slay the Web, an open-source JavaScript Spire clone, stores `damage`, `powers` and `actions` next to a hand-written `description`, and `upgrade()` rewrites the description by hand. The upgraded Bash and Pommel Strike texts have lost their final period ([bash.js](https://github.com/oskarrough/slaytheweb/blob/main/src/content/cards/bash.js)) [S].

F4. Forge puts behaviour and text on one line and generates nothing: `NumDmg$ 3 | SpellDescription$ CARDNAME deals 3 damage to any target.` ([lightning_bolt.txt](https://github.com/Card-Forge/forge/blob/master/forge-gui/res/cardsfolder/l/lightning_bolt.txt)) [S].

F5. A Cobalt Core card returns a list of actions such as `new AAttack { damage = GetDmg(s, 1) }`. A mod card that registers only a name has no description, and an unusual card sets `data.description` by hand ([BangCard](https://github.com/Shockah/Cobalt-Core-Mods/blob/master/Dyna/Cards/BangCard.cs), [DoSomethingCard](https://github.com/Shockah/Cobalt-Core-Mods/blob/master/Soggins/Cards/DoSomethingCard.cs)) [S]. The face is drawn from the actions, and hand text is the escape hatch [I].

F6. XMage generates rules text from effect objects. `DamageTargetEffect.getText()` writes "each of" before "up to N" targets and chooses among "equal to the number of", "equal to" and "for each". `setText()` overrides the result ([DamageTargetEffect.java](https://github.com/magefree/mage/blob/master/Mage/src/main/java/mage/abilities/effects/common/DamageTargetEffect.java)) [S]. `VerifyCardDataTest.checkWrongAbilitiesText` compares each generated line with MTGJSON's Oracle text, after rewriting known mismatches such as mana abilities split per colour. It is opt-in per set and only warns ([VerifyCardDataTest.java](https://github.com/magefree/mage/blob/master/Mage.Verify/src/test/java/mage/verify/VerifyCardDataTest.java)) [S]. I counted card files under `a/` and `b/` at commit `3094d37`. Of 3,769, 711 call `setText()`, 721 define their own effect class, and 1,349 (35.8%) do one or both [S, measured]. About a third of cards fall outside a mature shared vocabulary [I].

F7. MTG Arena works in reverse. A Python parser turns English rules text into CLIPS rules, and "80% or so" of new cards "just work". Each card gets "a little scripted game of Magic that checks that the card is functioning properly", and rules work happens "without a graphical client at all". For Living Breakthrough, a bug surfaced after the first test passed, a second while adding another card's test, and QA found a third ([Werner, 2023-07-31](https://magic.wizards.com/en/news/mtg-arena/on-whiteboards-naps-and-living-breakthrough)) [S].

F8. I found no primary documentation of Hearthstone's or Legends of Runeterra's text placeholders, and no Dominion simulator that renders text.

### Executable documentation

F9. rustdoc runs every documentation code block so "examples within your documentation are up to date and working". Lines starting with `#` run but stay hidden. A doctest passes if it does not panic, so an example with no assertion checks nothing ([rustdoc](https://doc.rust-lang.org/rustdoc/write-documentation/documentation-tests.html)) [S].

F10. Python's doctest demands exact output and breaks on set order, addresses and floats. Its docs say "filling your docstrings with obscure test cases makes for bad documentation" and "Regression testing is best confined to dedicated objects or files" ([doctest](https://docs.python.org/3/library/doctest.html)) [S].

F11. Specification by example splits a readable specification layer from an automation layer and holds that documents "validated frequently" are "a reliable source of information" ([Wikipedia](https://en.wikipedia.org/wiki/Specification_by_example)) [S]. Cucumber says to organise steps by domain concept and warns against steps that bundle several actions ([anti-patterns](https://cucumber.io/docs/guides/anti-patterns/)) [S]. The book itself is paywalled, and I did not read it.

F12. Jest says to review committed snapshots and "fight against the habit of regenerating snapshots when test suites fail" ([Jest](https://jestjs.io/docs/snapshot-testing)) [S]. "Vitest does not write snapshots in CI", so a mismatched, missing or obsolete snapshot fails the run, and `toMatchFileSnapshot` takes any file extension ([Vitest](https://vitest.dev/guide/snapshot)) [S].

F13. Storybook 11 treats each story as a test case. A plain story is a render test, and a `play` function makes it an interaction test ([Storybook](https://storybook.js.org/docs/writing-tests)) [S]. It is the nearest precedent for one example that is both illustration and test [I].

F14. Forge ships 381 puzzle files. Each declares a goal and turn limit, then lists every zone with counters, attachments and object IDs inline ([puzzles](https://github.com/Card-Forge/forge/tree/master/forge-gui/res/puzzle)) [S].

### Game wikis

F15. The Slay the Spire wiki page for Perfected Strike has an infobox (cost, type, rarity, colour, base and upgraded art), an Interactions list of every "Strike" card, and an Update History table by version. Edge cases are prose: it counts itself, and damage "is calculated at the time of playing" ([Perfected Strike](https://slaythespire.wiki.gg/wiki/Perfected_Strike)) [S].

F16. The Jaw Worm page lists HP with its Ascension 7 value and a move table of name, intent icon and effect. Its Pattern section is prose: "After using Chomp, it has a 59% chance of using Bellow and a 41% of Thrash" ([Jaw Worm](https://slaythespire.wiki.gg/wiki/Jaw_Worm)) [S]. Editors derived those numbers from code. The decompiled `getMove(num)` rolls 0 to 99 and applies hand-set fallback odds such as `randomBoolean(0.5625F)` ([decompiled mirror](https://github.com/Li-Binghui/MySlayTheSpire/blob/master/src/main/java/com/megacrit/cardcrawl/monsters/exordium/JawWorm.java)) [S]. After Chomp, Bellow is 0.25 × 0.5625 + 0.45 = 59.06% [S, computed].

F17. The wiki's enemy data module stores type, HP, starting powers and intents with prose text. It has no field for move order, odds or conditions. Where odds or conditions appear, they sit inside prose, as in "Only chooses self if alone", and one comment asks "Probability of using defend vs Slash?" ([Module:Enemies/data](https://slaythespire.wiki.gg/wiki/Module:Enemies/data)) [S]. The Monsters page warns "Information may be wrong or incomplete" ([Monsters](https://slaythespire.wiki.gg/wiki/Monsters)), and 1,056 pages await updates ([ToUpdate](https://slaythespire.wiki.gg/wiki/Category:ToUpdate)) [S].

F18. The Vulnerable page works an example, (6+2) × 1.5 = 12, and says "Strength is applied before multiplicative effects". It states no rounding rule and no time when the duration ticks down ([Vulnerable](https://slaythespire.wiki.gg/wiki/Vulnerable)) [S].

F19. Balatro's community wiki gives Blueprint a compatibility block (copyable, perishable, eternal), the effect kinds it does not copy, and a table of 29 incompatible jokers ([Blueprint](https://balatrowiki.org/w/Blueprint)) [S]. Its Scoring page numbers the resolution steps and shows joker order changing a score from 640 to 480 ([Scoring](https://balatrowiki.org/w/Scoring)) [S].

F20. Cobalt Core's wiki gives each enemy one line, such as "Tiny, evasive ship that automatically dodges some attacks" ([Enemies](https://cobaltcore.wiki.gg/wiki/Enemies)) [S]. The Monster Train wiki refused the first automated read (HTTP 402); it was read later through a browser pane and the wiki's own API, see F20a.

F20a. Monster Train's Fandom wiki, read on 2026-12-02 through a browser pane and through `api.php?action=parse&prop=wikitext` (which answers a plain HTTP request where the rendered page returns 402) [S, read directly by the maintainer].
- Page types: a navigation box grouped as Rings, Battle, Cards, Resources, Strategy, Lore; one sortable [Enemies](https://monster-train.fandom.com/wiki/Enemies) table; a page per enemy, card, and clan; and three rules pages, [Status Effects](https://monster-train.fandom.com/wiki/Status_Effects), [Card Effects](https://monster-train.fandom.com/wiki/Card_Effects) and [Battle Effects](https://monster-train.fandom.com/wiki/Battle_Effects).
- The Enemies table has one row per enemy: name, ability text in the game's own keyword language ("Relentless. Sweep. Lifesteal 10."), type (Major Boss, Boss, Heavy and so on), ring, and attack and health at the lowest and highest difficulty rank. It counts 56 enemies, 19 of them bosses, 6 of those major.
- Enemy behaviour is stated in one or two plain sentences, exact where the behaviour is fixed: Daedalus "Every turn before the Relentless phase, he places a Constructed Explosive on the train" ([Daedalus](https://monster-train.fandom.com/wiki/Daedalus,_the_Professor)); Seraph "will spawn 1 Lightwing every round" ([Seraph](https://monster-train.fandom.com/wiki/Seraph)). There are no move tables and no odds.
- The Status Effects page is a table with four columns: Effect, Description, Stacking, Notes. The Stacking column says how a stack behaves in a fixed phrase: "Duration (1 stack = 1 turn)", "Intensity (1 stack = 1 extra attack)", or "None". The Notes column holds the ordering and edge-case rules: "Damage to Armor will not trigger Fragile"; "Damage from debuffs is applied before the debuffs are purged"; "Cards cannot be played between Relentless combat rounds".
- A card page gives a one-line identity (clan, type, where it comes from), lore, a Strategy section and a suggested-upgrades table ([Torch](https://monster-train.fandom.com/wiki/Torch)). The card's own rules text and numbers come from an infobox template.
- Gaps a hand-edited wiki leaves: an enemy infobox with "?" for attack and health at one rank ([Chains the Sighted](https://monster-train.fandom.com/wiki/Chains_the_Sighted)), and an editor's hidden comment on Purify asking "Does this decay?". Boss pages say little about behaviour; wave composition lives on separate combat pages.
- No Monster Train wiki was found on wiki.gg at `monstertrain.wiki.gg` (redirects to the wiki.gg home page) or `monster-train.wiki.gg` (404) [S].

F21. Documentation drifts. A Slay the Spire 2 patch on 2026-05-22 changed enemies and cards that "the official patch notes didn't mention" ([Explosion](https://www.explosion.com/187595/slay-the-spire-2-patch-buffs-aeonglass-boss-reworks-cards-and-enemies/)) [S]. A player found that correlated random generators in the v0.107.0 beta made one card "literally impossible to obtain" in single player ([tck.mn](https://tck.mn/blog/correlated-randomness-sts2/)) [S]. I found no player threads about specific wiki errors.

### Enemy behaviour as data

F22. Slay the Spire 2 replaced `getMove` with a declared graph. A `MonsterMoveStateMachine` holds states and a start state, and each `MoveState` pairs an action with the intents the player sees and names a `FollowUpState` ([tutorial](http://tutorials.sts2modding.com/docs/03-baselib/03-11-add-monster/)) [S]. `RandomBranchState.AddBranch` takes a weight (constant or lambda), a cooldown, and a repeat rule: `CanRepeatForever`, `CanRepeatXTimes`, `CannotRepeat` or `UseOnlyOnce`. Ineligible branches get weight 0, and the roll runs against the sum of the rest. `ConditionalBranchState` takes the first branch whose `Func<bool>` is true ([RandomBranchState.cs](https://github.com/Zamiell/slay-the-spire-2-emulator/blob/main/decompiled/MegaCrit.Sts2.Core.MonsterMoves.MonsterMoveStateMachine/RandomBranchState.cs)) [S].

F23. spire-codex regex-parses that decompiled code into prose such as "Every turn after that it picks A N percent of the time". It captures only constant weights, and an unmatched condition falls back to the raw expression, "ugly but accurate rather than wrong" ([monster_parser.py](https://github.com/ptrlrd/spire-codex/blob/main/backend/app/parsers/monster_parser.py)) [S]. The percentage is weight over total weight. With A at weight 2 and `CannotRepeat` and B at weight 1, it prints 66% for A, whose long-run share is 40% [I, computed].

### Static site generation

F24. Latest npm releases on 2026-12-02 are Astro 7.4.14, Starlight 0.43.2, Pagefind 1.6.0, MiniSearch 7.2.0, Vite 8.4.1, Vitest 5.1.2, fast-check 4.11.0 and Stryker 10.1.1. VitePress's latest stable release is 1.6.4 from 2025-08-05, and 2.0 is in alpha [S, npm registry].

F25. Starlight ships Pagefind search by default, with `pagefind: false` and `data-pagefind-ignore` for exclusions ([Starlight](https://starlight.astro.build/guides/site-search/)) [S]. Pagefind indexes built HTML into chunks, reports 10,000 pages searched for under 300 kB of transfer, and reads facets from `data-pagefind-filter` ([Pagefind](https://pagefind.app/), [filtering](https://pagefind.app/docs/filtering/)) [S]. Astro content collections take a custom loader and a Zod schema, build one page per entry through `getStaticPaths()`, and link collections with `reference()` ([content collections](https://docs.astro.build/en/guides/content-collections/)) [S]. MiniSearch is an in-memory index with prefix and fuzzy search ([MiniSearch](https://github.com/lucaong/minisearch)) [S].

### Checking text against behaviour

F26. Stryker inserts small faults and reruns the tests. A fault no test catches has "survived", a gap that coverage misses ([Stryker](https://stryker-mutator.io/docs/)) [S]. fast-check runs random command sequences against the real system and a simple model, shrinks failures, and replays them from a seed and path ([model-based testing](https://fast-check.dev/docs/advanced/model-based-testing/)) [S].

F27. Apart from MTG Arena and XMage, I found no published account of a studio auditing card text against behaviour.

## What this means for YARD

R1. **Effect vocabulary and renderer** (F1 to F7) [J].
- An effect is a TypeScript discriminated union, such as `{ op: 'damage', amount: Amount, target: Target }`. `Amount` is a constant or a typed count such as `{ count: 'cardsInHand', tag: 'drink' }`. Conditions are data, never closures.
- Each op has one interpreter function and one render function in one module, and the type checker makes both exhaustive.
- The renderer has grammar helpers for plurals, "and" and "or" lists, "each of", and sentence case. XMage's damage effect shows how much grammar one op needs (F6).
- Rendering takes a context of base, upgraded or in combat. In combat the value comes from the interpreter's own damage function and is highlighted when it differs from base, as in Slay the Spire 2 (F2). Intents use the same function, so an intent cannot show one number and deal another.
- Keywords render as links to glossary pages.

R2. **Escape hatch** (F5, F6) [J]. A `custom` op names a handler and carries hand-written text. Every sentence of that text needs a worked example, and the build lists each custom card with its example count. Above 10% custom, add ops. `hyperdraft-lessons.md` F2.5 shows that a closed vocabulary breeds samey cards, so a new op is routine.

R3. **Worked-example format** (F7, F9 to F14) [J].

```ts
example({
  id: 'vulnerable-after-strength',
  teaches: ['status.vulnerable', 'rule.damage-order'],
  setup: { player: { hand: ['strike'], statuses: { strength: 2 } },
           enemies: [{ id: 'thug', hp: 30, statuses: { vulnerable: 1 } }] },
  steps: [play('strike', { target: 'thug' })],
  expect: [hp('thug', 18)],
})
```

- `setup` is a partial state that defaults complete, like rustdoc's hidden lines and Forge's puzzle state.
- `expect` holds typed assertions. The wiki renders the sentence under the example from `expect`, so the prose cannot disagree with the check.
- The test run plays the steps through the real core, checks `expect`, and stores the event log as a Vitest file snapshot that CI never writes.
- The wiki shows the setup, each step, and the event log in rendered text. A client-side island replays it on the same core.
- The tutorial reuses the example. Setup becomes the board, and each step becomes the action the player must take.
- Regression cases stay in a separate test folder, as doctest advises.

R4. **Wiki page types** (F15 to F21) [J]. Every list is generated from content data and example results.
- Card. Cost, type, rarity, symbols, base and upgraded text with differences highlighted, keywords, tags, where it drops, every card and relic that reads its tags, copy-effect flags as on Blueprint, examples, and change history.
- Enemy. HP per difficulty tier, starting statuses, a move table with intent and effect text per tier, the R5 behaviour section, encounters and examples.
- Encounter. Enemies, reinforcement schedule, the case-track symbol sequence, clock, end conditions, pool weight and the leads that point to it.
- Mechanic or keyword. The exact rule including rounding and timing, numbered resolution steps as on Balatro's Scoring page, a pair of examples where order changes the result, and every user of the mechanic.
- Relic, lead, glossary and turn-structure pages, and a changelog generated from content diffs, so no change ships unlisted (F21).
- The manual is a curated reading order over mechanic pages and tutorial examples.

R5. **Enemy behaviour** (F16, F17, F22, F23) [J]. Copy Slay the Spire 2's graph without its closures:

```ts
type BehaviourState =
  | { kind: 'move'; move: MoveId; next: StateId }
  | { kind: 'random'; branches: { to: StateId; weight: number;
      repeat: 'any' | 'notTwice' | { maxInARow: number } | 'once'; cooldown?: number }[] }
  | { kind: 'if'; cases: { when: Condition; to: StateId }[]; otherwise: StateId };
```

Weights are constants, and a `Condition` comes from a short list: HP below a fraction, turn number, a player status at or above N, case progress, allies alive. The simulator and renderer read the same object. The renderer writes a sentence per state and enumerates an exact next-move table per recent-history state, the table Jaw Worm's editors computed by hand. It never prints a weight as "percent of the time".

R6. **Site generator** (F24, F25) [J]. Astro 7 with Starlight and its built-in Pagefind. A custom loader imports the content pack and the example results JSON the test run writes. Pages carry `data-pagefind-filter` facets for type, cost, symbol and act. Page generation lives in plain TypeScript functions, so a Vite multi-page build with MiniSearch can replace Starlight if its 0.x releases break. VitePress has had no stable release since August 2025.

R7. **Agreement checks** (F6, F7, F21, F26) [J]. Tests run before the wiki build, and any failure stops both.
1. Coverage. Every op, status, keyword, condition kind, behaviour state kind and mechanic rule ID appears in some example's `teaches`. Examples cover every custom-text sentence.
2. Mutation testing. Stryker mutates the effect interpreter with the examples as the suite. A surviving mutant names an op its examples do not pin.
3. Text collisions. Two cards with the same rendered text and different effects fail. A fast-check property extends this to generated effects.
4. Model-based tests for the scry stack, drunkenness, adjacency and the case track.
5. Statistical claims. Simulated move frequencies per enemy must match the rendered table, which also catches correlated random streams (F21).
6. The end-to-end wiki check in BRIEF.md section 4, step 6.


**Added after reading the Monster Train wiki (F20a) and the owner's guidance in BRIEF.md section 1.7 [J].** Monster Train's wiki is the closest shipped match to what the owner asked for, and YARD's wiki should follow its shape:
- An enemy page states behaviour in one or two plain sentences, exact where it is fixed ("always opens with", "every turn", "on turn 3") and approximate where it is random ("about 30%, never twice in a row"). No move tables and no state graphs for the reader. This replaces the exact next-move table recommended above.
- One sortable table lists every enemy with its ability text, type, act, and its numbers on regular and hard.
- Each status gets a row with Description, Stacking (a fixed phrase: duration, intensity, or none) and Notes. Ordering and timing rules live in the Notes column and on one short rules page, and each such rule carries a worked example.
- Generation fixes the gaps hand editing leaves: no "?" stats and no unanswered "does this decay?".

## Risks and unknowns

- Generated text may read stiffly beside hand-tuned Spire text [J].
- Exact move tables need a small history state. Conditions on player state make long-run shares undefined, and the renderer must say so [I].
- Snapshots invite blind regeneration (F12), so review must read the rendered diff [I].
- Slay the Spire 2 details come from decompiled code and community notes [S].
- Starlight's 0.x versions allow breaking minor releases [I].
- Unread: Hearthstone's text format, the Specification by Example book. The Monster Train wiki was read after the first pass (F20a).
- The 10% threshold and the mutation gate are untested [J].

## Verification

I reopened the five sources that carry the most weight.

| Claim | Recheck | Outcome |
|---|---|---|
| F6, XMage comparison and 35.8% | Reran the count; reread `VerifyCardDataTest.java` 3074 to 3261 | Confirmed |
| F7, MTG Arena figures and bugs | Refetched the article | Confirmed |
| F17, no order or odds fields | Refetched the module | Corrected. Some odds sit inside move prose |
| F22, StS2 branch rules | Reread `RandomBranchState.cs`, `MoveRepeatType.cs` | Confirmed |
| F24, F25, Pagefind and versions | Refetched Starlight; requeried npm | Confirmed; F16 and F23 arithmetic rerun |
