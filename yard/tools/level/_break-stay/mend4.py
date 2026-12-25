import pathlib, sys
root = pathlib.Path(__file__).resolve().parents[4]
def swap(path, *pairs):
    p = root / path
    t = p.read_text()
    for a, b in pairs:
        if t.count(a) != 1: sys.exit(f"{path}: {t.count(a)} of {a[:60]!r}")
        t = t.replace(a, b)
    p.write_text(t)
swap("docs/yard/four-dollars/staying.md",
  # What a player with the piles before him found, beside the builder's own count.
  ("**The last blow, once for all of Act 3.** On Hard whoever shows a blow lands it as an ordinary case closes.",
   "**Played by hand and searched, later on 2026-12-25,** on 12 boards other than those and up to three turns past the first one that could close: the Pot, Dunphy's and Around the Block never left a dollar, a card or a point of health more. The Funhouse and Five Chairs did on Hard, by the last blow alone.\n\n**The last blow, once for Acts 2 and 3.** On Hard whoever shows a blow lands it as an ordinary case closes."),
  ("That is so in every ordinary case of the act. It is a price for closing, no pay for waiting, and it stays.",
   "That is so in every ordinary case of both acts. The most seen: 29 health in The Last Car up the Hill (35 on turn 4, 64 two turns later), and 20 and 15 in The Funhouse (45 on turn 3, 65 on turn 4; 19 and 34). It is a price for closing, no pay for waiting, and it stays."),
  ("closing at once left 50 health on the average (49 by the old rule), and no turn more ever left a point more.",
   "closing at once left 50 health on the average (49 by the old rule), and no turn more left a point more there. On two boards searched since it did, by the last blow above."),
  ("## Four changes\n\nThe most-met first. Each can be built without asking.", "## Five changes\n\nThe most-met first, and the last one found by playing. Each can be built without asking."),
  ("## What stays, and why\n",
   "### 5. A Quiet Job\n\n**Built** 2026-12-25.\n\n"
   "**Now.** It pays double and two picks with nobody beaten down, and nothing with anybody. It asked who lay there as it closed. In Act 3 people get up again, so whoever had put a man down stayed three turns and had the whole fee, $32 to $56 and two cards.\n\n"
   "**Then.** A man put down is put down, up again or not.\n\n"
   "**Where.** The count `beaten` has `only: \"everDown\"` (`core/src/ops.ts`), and `jobs.ts` asks for it. The Undertaker on Hard keeps `down`: Amos Crale up again does not count for himself.\n\n"
   "## What stays, and why\n"),
  ("- **Down Number Nine, Visiting Hours, Ma Mulcahy's on Hard and Captain Royce's drawer** have new rules (`room-turns.md`), and nothing in them pays for waiting.",
   "- **Hair of the Dog.** The first Drink of a case heals 3. With none in the hand a turn more to draw one is worth those 3, once.\n"
   "- **Visiting Hours, Ma Mulcahy's on Hard and Captain Royce's drawer** have new rules (`room-turns.md`), and nothing in them pays for waiting.\n"
   "- **Down Number Nine pays for waiting, and is open.** The three men out of the dark come with the steps, but the last wave's two on turn 4 ride up as well, 2 max health each. Searched on six boards that came to it, on both settings: a turn more had 2 to 8 more max health on six of the ten that could be closed. Mostly it cost 12 to 32 health. On one it cost 6 for 8 (Regular, 27 of 78 on turn 3, 21 of 86 on turn 4). `later.md` has a way out."),
  ("The Pot, Dunphy's, A Lesson, The Reading Room, Ring the Bell and Too Heavy, each one symbol short",
   "The Pot, Dunphy's, A Lesson, The Reading Room, Ring the Bell, Too Heavy and a Quiet Job with a man put down, each one symbol short"),
)
swap("yard/tools/level/stays.ts",
  ('"case down_number_nine": "Three men, and they come with the first three steps.",',
   '"case down_number_nine": "Open: three men come with the first three steps, but the last wave\'s two on turn 4 ride up as well. A turn more had 8 more max health for 6 health on one board.",'),
  ('"lead quiet_job": "Nobody beaten down can only be lost.",', '"lead quiet_job": "Nobody beaten down can only be lost, whoever gets up again.",'))
p = root / "docs/yard/four-dollars/later.md"
t = p.read_text().rstrip("\n")
p.write_text(t + "\n- Down Number Nine pays for a turn more: the last wave's two men, due on turn 4, ride up for 2 max health each (staying.md). If only whoever\n  was there with the steps, or came out of the dark, were worth it, nobody would wait for them.\n")
