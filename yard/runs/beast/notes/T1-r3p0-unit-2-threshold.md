# T1 r3 p0, unit-2-threshold: notes

- 2026-12-12: started. Read worker.md, the brief, the architect's contract (unit 2 `threshold`), late-notes to LN188.
  Lane: yard-trunk-lanes/beast/words at 0f4ef5a6b. Scratch: yard-trunk-lanes/beast/scratch/T1/r3/p0/unit-2-threshold.
  Paths: docs/yard/beast/research/threshold.md, docs/yard/beast/research/belongs/threshold.json.
- Read capture.md whole, the share count (sections 2-6; no "Checked" section at 2026-12-12), synthesis 1-4, 7.1.
  Late notes re-read: LN6..LN188, nothing new since launch.
- Plan: 4 kinds. capture: Pokemon (2.1), Monster Hunter (2.4), Palworld (2.2). charm: Persona 5, Deltarune, Griftlands.
  stun-to-kill: Sekiro, Library of Ruina (2.11), Honkai Star Rail, FF7 Remake. marks: StS2 Doom, StS1 Watcher Mark,
  MTG poison, Monster Hunter status buildup. Deckbuilders: StS1, StS2, Griftlands, Library of Ruina (+ MTG card game).
- StS2 Doom: the official StS wiki has a "Slay the Spire 2:" namespace (3000) with Cargo tables; cargoquery works.
  Necrobinder 80 regular cards (single player), 13 name Doom; 9 own relics, 2 name Doom; 261 shared relics, 0 name Doom.
- StS1 (Fandom Module:Cards/data, 367 cards): Mark = Pressure Points only; Judgment execute at 30(40) HP; Fatal/kill
  payoffs one per colour (Corpse Explosion, Feed, Sunder, Lesson Learned) + Hand of Greed, Ritual Dagger; relics on a death:
  Gremlin Horn (shared), The Specimen (Silent).
- MTG poison (Scryfall 2026-12-12): union 146 (2 false positives) of 34,063; makes 106, corrupted reads-3+ 26, poisoned
  reads 4, converts 5, answers 3; proliferate +90 outside. MTG Wiki (Fandom) Corrupted: "first nine didn't matter much".
  mtg.wiki itself: Cloudflare 403 (page and API) -> Fandom MTG wiki used.
- Monster Hunter Wiki: Status page "threshold ... is raised" after each proc; MHWilds 136 skills, 19 act on status/KO bar.
- Pokemon: Bulbapedia page+API 403 (bot check); Wayback copies read: Poke Ball (2026-12-11; 34 kinds, 38 with Hisuian),
  False Swipe (2026-12-06; Hold Back the variant). Palworld Wiki Capture Power (API): v1.0 formula, HP factor .769->1.0,
  10 spheres, 6 modules, 15 effigy ranks, 3 partner skills, 8 statuses x1.09, bear traps x1.14.
- Persona 5 (Megami Tensei Wiki, API): Hold Up (All-out Attack / Talk / Break Formation), Down (+25% dmg in P5),
  One More, Negotiation P5 section (mask/money/item; Royal savage Shadows below a quarter HP; Yoshida extortion).
  List of P5 skills: 646 rows (65 enemy-only); 12 name crit/Baton Pass routes to Down's payoff.
- Griftlands (Fandom, API): Battle page "Panic and Surrender" (panic meter ~25%; surrender 3 turns then Rally +25% dmg,
  lower threshold; execute or spare at the end; animals killed drop items); Sal 109 battle cards: Doom, Terrorize act on
  panic; Rook 99: none; Crackler (item), Bog Doom, Execute (unique); grafts: Booster Clamp (enemies no longer surrender).
  Relationships: murder in non-isolated fights -> Hated.
- Deltarune Wiki (API): Encounter page (Tired at <=50% HP; Pacify/Sleep Mist/Scythemare spare Tired; HP 0 -> flee, type
  LOST, party stronger from Ch2), Stats page Mercy section (bar from Ch2, ACTs raise it, cannot fall), Spell page
  (9 distinct party spells, 3 spare the Tired; BlueShoes, O.Glove cheapen). Wiki covers Chapter 5.
- Sekiro Wiki (Fandom, API): Posture and Vitality (vitality loss slows posture recovery; full posture -> deathblow; guard
  speeds recovery). No skill list with descriptions on Fandom; Fextralife's tree page names skills only. Sample: 18 pages
  from the Fandom search "posture" (first 50 hits) read by the revisions API: makes 6, scales 4, protects 2, own posture 6.
- Library of Ruina (Fandom Stats page: Staggered = discard dice/pages, can't act, resistances Fatal x2.0, full reset next
  Scene; staggering attacker gets 1 Light. wiki.gg List of Combat Pages 445 rows -> 439 in Module:CombatCardData/Data):
  foe bar: makes 12, scales 2, cashes in 1 (Onrush) = 15 of 439; own bar 7; self-stagger price 2. Every offensive die
  deals stagger equal to its roll (Combat Pages page).
- Honkai Star Rail (Fandom, API + categories 2026-12-12): Toughness page (break: Break DMG, delay 25%, type debuff incl.
  Freeze/Entanglement/Imprisonment, full toughness back next turn; unbroken take x0.9; multi-layer; Exo-Toughness 2.5/2.7).
  Relic sets 64, 6 raise Break Effect; light cones 174, 15 break-related; Super Break DMG abilities 8 (+1 increase).
- FF7 Remake (FF Wiki, API): Stagger (VII Remake): pressured window, 160% bonus raisable (300% trophy), Stop locks it,
  behind the scenes: made so spamming damage is less effective (Unreal Engine interview, cited by the wiki). Table: 13 rows
  (7 fill faster, 6 raise the bonus). Abilities page: every ability has a stagger rate; pool not cleanly countable.
- Darkest Dungeon Wiki (API): Stress 0-200, test at 100, heart attack at 200 (not counted). Browser slot free at 18:31
  UTC but not needed (pages, APIs and Wayback copies answered). v0.5 pack: 32 kinds; 0 read a thing at its nerve, 1 past
  (Duck), 4 what is in the pen; trophies 10: 1 past the bar, 3 on the shut.
- Next: write threshold.md and belongs/threshold.json, run tags.py and belongs lint.
- Wrote threshold.md (tags.py exit 0) and belongs/threshold.json (23 rows; lint 12 files 324 rows exit 0); entries and
  titles checks exit 0. Report at results/T1/r3/p0/unit-2-threshold.md. Late notes re-read: LN189 new (placed T3,
  not mine; v0.5 counts agree). No open asks to words.
