"""A move that only a pull finds: no light, and a press on its thing goes on reading it (frame). Pokémon: the retreat from the Bench is one."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon/frontend/src/table")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


swap("types.ts", "  why_not: string | null;\n  /** It turns something up",
     "  why_not: string | null;\n"
     "  /** Set by a game's own `moves`: only a pull finds it. Its thing has no light for it, and a press there reads the thing as before. */\n"
     "  pulled?: boolean;\n"
     "  /** It turns something up")

swap("kit/acting.ts", "/** What a thing on the board can be to the hand now. */",
     "/** Whether a press takes it up: it has a move, and not only one that a pull finds (`Move.pulled`). */\n"
     "export const takesUp = (moves: readonly Move[], id: string): boolean => moves.some((m) => m.source === id && can(m) && !m.pulled);\n\n"
     "/** What a thing on the board can be to the hand now. */")
swap("kit/acting.ts", "  const own = moves.filter((m) => m.source === id);\n  if (own.some(can)) return 'use';",
     "  if (takesUp(moves, id)) return 'use';\n  const own = moves.filter((m) => m.source === id && !m.pulled);")

swap("play.tsx", "stopOf, takenU", "stopOf, takesUp, takenU")
swap("play.tsx", "(m.source !== null && can(m) ? [m.source] : [])", "(m.source !== null && can(m) && !m.pulled ? [m.source] : [])")
swap("play.tsx", "const other = id !== null && id !== s.hold?.source && s.moves.some((m) => m.source === id && m.why_not === null);",
     "const other = id !== null && id !== s.hold?.source && takesUp(s.moves, id);")
swap("play.tsx", "else if (id !== null && id !== s.hold?.source && s.moves.some((m) => m.source === id && m.why_not === null)) take(id);",
     "else if (id !== null && id !== s.hold?.source && takesUp(s.moves, id)) take(id);")
swap("play.tsx", "else if (usable(id)) pick(id!, 'tap', null);", "else if (usable(id) && takesUp(s.moves, id!)) pick(id!, 'tap', null);")

swap("games/pokemon/index.tsx", "    ? [{ ...m, source: goes, targets: [m.source!] }] : [];", "    ? [{ ...m, source: goes, targets: [m.source!], pulled: true }] : [];")

swap("games/pokemon/promises.test.tsx", "const TWO = { board: {",
     "// Pulled from the Bench onto the Active nothing happened, and nothing said why (2026-12-28). Pressed there it is read, as before.\n"
     "it.each(['mouse', 'touch'])('who waits on the Bench goes in when it is pulled onto the Active, and has no light for it (%s)', async (by) => {\n"
     "  const { mine } = await sit('fight'), next = thing(benched, '.pk-bench');\n"
     "  expect(next.dataset.can).toBeUndefined();\n"
     "  press(next.querySelector('.pk-scan')!, by);\n"
     "  await only();\n"
     "  expect(mine.dataset.can).not.toBe('spot');\n"
     "  pull(next.querySelector('.pk-scan')!, mine, [130, 330], by);\n"
     "  await makes(`retreat|${benched}|c1`);\n"
     "});\n\n"
     "const TWO = { board: {")
print("done")
