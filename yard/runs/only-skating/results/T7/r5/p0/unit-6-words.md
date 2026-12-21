# T7 r5 p0: unit-6-words

Stage T7 (the slice) of `only-skating`, round 5, unit `words` of the architect's plan
(`run/results/T7/r5/p0/architect.md`), 2026-12-20. Lane: graphics, on `b970a9691` with the other units' work beside mine.
Nothing committed. Paths are from the lane's root or the run folder.

## What I did

- **`yard/games/only-skating/wiki/terms.ts`** (new; from the scaffold's). The game's one registry of terms, as
  `termsFor(game)` and `terms`:
  - every id of `client/shape.tsx` `TERM`: the four kinds, the four god tricks, the four gods, the bar, the line, Grip,
    land, ride on, decay, the closing-in hit, wipe-out, Ultimate, Hat Trick, 4x4, Emperor's Own Groove, 8x4, debt,
    blessing, Bailiff, Skate with her;
  - every other rule word of the pack's rules: trick, god trick, feat, spot, signature line, Grabbed, Roped, Whistled,
    Marked, Sand, act, Rest, most health, awake, and core's Block, energy, Exhaust, Pocket and Scry. 48 terms in all.
  - **The popout** says what the thing is for in one or two sentences. Each kind says what it does for her (LN606):
    spin is the best for big damage (LN604), grind is for Block (LN607), Hands keep her on the board through Grip
    (LN609), and flip protects the line from decay (LN610). Each god says its kind and its blessings (LN624).
  - **The page** is the game's own module rules, word for word: the rules the term rests on, or the sentence of a rule
    about it. It holds no rule of its own (B5.29-page-says).
  - **Every figure** is read from the pack. The line's and the debt's numbers come from their tuning. Each feat's shape
    and acts come from the feats' own function (`featsOn`, `featsOf`).
  - **Makers and readers** come from `rolesOf`, with the game's reading of its data. A card's are read tier by tier
    from its line data and face (Boneless makes Hands and Grip only once fixed). A foe's come from its moves'
    operations and hit words. A part's come from a table by its key, since parts carry no operation.
  - `names` holds the things' names, the acts' places and the blessings' names.
- **`client/index.tsx`**:
  - `words.terms` is the whole registry (`registryOf`: the terms over the status rows), so a status chip anchors its
    term too.
  - `keywords` and Block's line now come from the same registry.
  - `forms: FORMS_LAID` is set.
  - `termsOf` is kept for the tests that read a meaning by word. It no longer imports `line.tsx` or `offer.tsx`.
- **`client/test/terms.test.tsx`** (new, 13 tests):
  - each `TERM` id is a term, and terms.ts's ids are `TERM`'s;
  - the shell is handed the terms and the status rows;
  - every rule word the wiki's `rule-word` reading finds is a term or a name;
  - every figure is backed by its rules (the wiki's `term-figures` reading), and a tuned pack moves the popouts and
    pages;
  - each feat's shape holds against `featsOn`;
  - makers are read tier by tier;
  - words inside a name are not marked.
- **`client/test/words.test.tsx`**: brought to the registry, now 14 tests. The voice and workshop checks now cover every
  term's name, popout and page line. A new test holds the manifest's hook to the owner's line exactly (LN535, dated
  comment).
- **Unchanged, as the plan says:** `intro.ts`, `dress.tsx` (`DRESS` null), `audio.ts`, `hard.ts`, `credits.ts`. The
  bible names no `credits/` source and the game has no audio table, so the credits list is empty and
  `page.credits-shown` has nothing to hold.

## Defects found, with their regression test

1. "No Man's Land", Act 2's place, marked "Land" as the landing.
2. "Scuff asleep against her bag" marked "asleep" as a blessing's sleep.

Both were seen in a scan of every bible line against the registry. The acts' places are now names, and "asleep" is no
longer a form. The regression test is `client/test/terms.test.tsx` "leave a name's words and a word in another sense
unmarked".

## Checks run

- `tsc -p games/only-skating/client` is clean, and so are my files under `-p games/only-skating/client/test`. The test
  project's other errors are in `art.tsx` and `look.test.tsx`, the look unit's work in progress.
- `terms.test.tsx` passes 13 of 13 and `words.test.tsx` 14 of 14. `looked`, `looked-r2` and `tips` (which read
  `termsOf` and the client) still pass.
- The whole client suite has 26 failures, all in `fight`, `seen`, `phone` and `look`, the neighbours' work in progress.
  None is in my paths or reads my files.
- The wiki's own readings on these terms:
  - `term-figures`: 225 figures. The only ones not backed are the feat terms' (ask below), and no id is unknown.
  - `rule-word`: clean except the blessing names (ask below).
  - Voice words: none in any term's name, popout or page.

## Asks filed

- **`T7-feat-rule` (to gameplay).** No module rule names the feats by act, the 8x4 or when Skate with her is listed. The
  figures of hat-trick, four-by-four, emperors-own-groove, eight-by-four and feat are therefore unbacked for
  `wiki.term-figures` (W1, F5). The terms already name `debt.feats` and take it up when it exists.
- **`T7-terms-names` (to harness).** `wiki.rule-word` reads names by `said.ts` alone, not `GameTerms.names`, so the
  debt's blessing names read as capitalised rule words.

## For the integrator

- With terms given, the shell's run bar draws its Rules control ("?") beside Settings on every page of a run. Look at the
  bar at 1024 x 768 in `pnpm gfx` (`screen.clipping`).
- On every page, a rule word in a sentence the shell draws is now a popout and a page. Nothing else on the page changes.

## Carried, dropped

- Carried: the kind tags (`TRICK`, `PLAIN`), the HARD line, the credits, the intro, the drawers' names.
- Dropped: index.tsx's typed meanings (`termsOf`'s old table). They are replaced by the registry, whose popouts say the
  same things with the same tuned numbers.

## Open

1. The feat terms' figures rest on no rule until gameplay adds `debt.feats` (ask `T7-feat-rule`). This waits on that ask
   and is W1's to read, not a T7 check's.
2. `wiki.rule-word` will list the blessing names until the harness reads the registry's names (ask `T7-terms-names`).

## Left

- Held and nested explanations (LN536, LN537) wait on the harness (the architect's ask `T7-held-tips`).
- The gfx loop, the gate and the cold read on this work are the integrator's.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | A term's page is the module rules' own sentences | Pages written by hand | The page then keeps no rule of its own (B5.29-page-says), and a tuned number moves it | Give a draft its own `page` in `termsFor` |
| 2 | The shell is handed the terms with the status rows | Hand terms.ts alone, as the bench does | A status chip anchors its term by name (PlateParts `termNamed`), and LN496 asks it of every thing with a meaning | `terms: termsFor(game)` in index.tsx |
| 3 | Nineteen terms beyond `TERM` (trick, feat, spot, the marks, Block, energy, Exhaust and the rest) | `TERM`'s ids alone | The wiki's rule-word reading finds each as a rule word in the rules; LN496 | Drop their drafts |
| 4 | The blessings are names, not terms | A term for each blessing | "More" and "Again" open ordinary sentences and would be marked in story lines; the offer already says each blessing's words | Add blessing drafts with forms that skip a sentence's start |
| 5 | Each feat's figures come from the feats' function until a rule names them | Leave the feats without figures | LN611 and LN615: a feat is its shape, and a person needs it | Answer `T7-feat-rule` |

## Late notes

I read the file at the start, at each append to my notes and before finishing: 239 rows, LN257 to LN669, and none was
added while I worked.

- **Taken here:** LN496, LN606, LN495, LN535, LN494 (this unit's words), LN604, LN607, LN609, LN610, LN600, LN624,
  LN509, LN611, LN615, LN621, LN617 (the glyph on each kind's term), LN501, LN612, LN266, LN270, LN358.
- **The rest are not mine:** each is placed at another stage, or is a T7 row the architect gave to another unit or to
  the harness, as the result says row by row.
