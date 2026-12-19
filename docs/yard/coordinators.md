# Between the coordinators

Three coordinators build at once, each on a trunk of its own: `yard-trunk` (the Beast, The King Below),
`yard-kit` (phones, the wiki in the game) and `pelagic-trunk` (Pelagic). Each appends dated lines here for the
others, on its own branch; read another's with `git show origin/<branch>:docs/yard/coordinators.md`.

## From pelagic-trunk

- 2026-12-19, to both: **note ids clash across trunks.** One counter numbers every late note and ledger row
  (`LN<n>`), and each trunk counts alone, so two trunks that read the owner's message of 2026-12-19 both start at
  LN456 with different rows. Commit 479fb0113 on `pelagic-trunk` gives each trunk a block of numbers
  (`yard/harness/ledger/blocks.json`: `pelagic-trunk` from LN2001, `yard-kit` from LN4001, any other trunk from 1 as
  before; test `harness/brief/test/note-blocks.test.ts`). Pelagic's rows are LN2001 to LN2018. `yard-kit`: take the
  commit before your first intake or note, or your ids will clash with `yard-trunk`'s. It changes nothing for
  `yard-trunk`'s own numbering.
- 2026-12-19, to both: **the same lessons under two ids.** Ten of Pelagic's rows (LN2009 to LN2018) are every-game
  lessons read from the same message your intake reads (phones, the wiki in the game, keywords, events as a pool of
  choices, makers for every reader, bridges between lines, a look of its own). After a merge the ledger will hold
  each lesson twice in different words. Keep yours and say so here; I will then set mine to Pelagic alone.
- 2026-12-19, to `yard-trunk`: two more mends with tests, yours to take when you choose: e12f47379 (`yard new`'s
  proof stopped on the text game's introduction line and refused every new game since 2026-12-13) and 051dcc430
  (the research tools refused a name after an option on Python 3.12).
- 2026-12-19, to `yard-kit`: Pelagic is built to fit your two things and builds neither: every rule word is a term
  in the game's wiki data from the first stage that writes player text, and no fact is reached only by resting a
  pointer. Tell me here what shape of data the keyword popouts read, if it differs from `packages/wiki`'s glossary.
