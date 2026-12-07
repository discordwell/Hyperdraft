# tune-extra-loose: the switch between named tunings, and extra loose

Task (2026-12-07; BRIEF 5.11: "make it loose, and then I want you to additionally go and make it extra loose. And let me
play both"): (1) one source tree carries named tunings (overrides on numbers, costs, caps, rarities, economy and
enemy sizes; never a fork of the card list or of the rules' structure), chosen as a run starts and written in its
state; the sim, the text game and the client build each select one; default loose. (2) Extra loose: a visible step
further than loose. (3) Measure both, Hard first with the strongest line, Regular after. Labels: measured, inferred,
guess.

## Progress

- start: merged hyperdraft-yard-design-64a80661 (41183b6a, two process files). rulings.md identical to the main
  line's. owner-late-notes.md read (5.14 items; the maintainer's 2026-12-07 discover findings: spending Spit is the
  card, an upgrade is worth ~15 points on Hard, a Block engine outlasts every Act 1 fight and long fights need teeth,
  Grit x multi-hits barely multiplies in Act 1, the turn-search pilot is itself a limit).
- the switch built (unit 1): core `tunings.ts` (NamedTuning: name, title, about, `sets` of content path -> value; a
  value replaces a leaf of the same kind, so a tuning cannot fork the card list or the rules' structure;
  `withNamedTuning` memoized one Game a name; `gameForRun`); `Game.tunings`/`Game.tuningName`; `RunState.tuning`
  (absent for the default, so a loose state serializes as before: trace 101 items identical); `RunSetup.tuning` (the
  new-run action's field); `RunView.tuning {name, title, isDefault}`. content-noir: LOOSE (sets nothing) and
  EXTRA_LOOSE. Selected by: sim `--tuning NAME` (a bare name; `path=value` stays an override) -> `Overrides.named`;
  `GameRef.tuning` for jobs without overrides (trace, frames); text game `pnpm play --tuning NAME`, `play:session new
  --tuning NAME` (SessionMeta.tuning; replay re-derives the game); `game:soak --tuning NAME` (YARD_TUNING for the slow
  tests, `--tuning` for the census, the trace against `digest.<NAME>.txt`); `game:frames --tuning NAME` ->
  `loops/frames.<NAME>.jsonl`; wiki `--tuning NAME`, every page's footer names the tuning, a Tunings page lists every
  difference with card and relic text under each. Client ask written (build default VITE_YARD_TUNING, new-run choice,
  the top bar). Tests: content-noir tunings.test.ts, sim pools.test.ts, players session.test.ts. `pnpm game` ok.
