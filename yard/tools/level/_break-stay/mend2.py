import pathlib, sys
p = pathlib.Path(__file__).resolve().parents[3] / "packages/content-noir/test/staying.test.ts"
t = p.read_text()
for a, b in (
  ('import { LESSON, noir } from', 'import { LESSON, QUIET_JOB, noir } from'),
  ("  readonly as?: (s: GameState) => void;\n",
   "  readonly as?: (s: GameState) => void;\n  /** What he has done in it by then. */\n  readonly did?: (s: GameState) => GameState;\n"),
  ("stays: throwsTwo },\n];",
   "stays: throwsTwo },\n"
   "  // A Quiet Job with a man put down pays nothing. It paid the whole fee once he had got up again (found in play, 25 December 2026).\n"
   "  {\n"
   "    case: \"the_paddy_wagon_act3\",\n"
   "    as: (s) => { (enc(s) as { job?: unknown }).job = { id: QUIET_JOB, since: s.run.day }; enc(s).enemies[0]!.hp = 1; },\n"
   "    did: (s) => play(noir, setHand(s, [30]), 30, enc(s).enemies[0]!.uid),\n"
   "  },\n];"),
  ("const won = (r: Room): GameState => edit(start(noir, { case: r.case, deck: DECK }), (s) => {",
   "const won = (r: Room): GameState => (r.did ?? ((x) => x))(edit(start(noir, { case: r.case, deck: DECK }), (s) => {"),
  ("  r.as?.(s);\n});", "  r.as?.(s);\n}));"),
):
    if t.count(a) != 1: sys.exit(f"{t.count(a)} of {a[:70]!r}")
    t = t.replace(a, b)
p.write_text(t)
