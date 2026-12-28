"""W19: no KO on an attack once the match is over. P17: an Energy of the tray that can go to one Pokémon only goes there with one press; with several to choose from it is marked as taken up; and the words say "up to"."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


swap("frontend/src/table/games/pokemon/Mon.tsx", "{ ...card, attacks: stood } : card)", "{ ...card, attacks: stood.map((a) => ({ ...a, knocks_out: undefined })) } : card)")
swap("frontend/src/table/play.tsx", """    if (laysOn(id)) {
      const twice = !!s.laying?.once && id === laidAt.current.id && at - laidAt.current.at <= TWICE_MS; // a double click chooses it, and does not take it back
      if (at > askedAt.current && !twice) { // one on its way before the question was seen is no answer to it
        laidAt.current = { id, at };
        lay(id);
""", """    const places = !s.laying || laysOn(id) ? [id] : [...new Set(s.moves.filter((m) => can(m) && m.source === id && m.targets.length === 1).map((m) => m.targets[0]))];
    const onto = places.length === 1 ? places[0] : null; // a card of the question that can lie in one place only goes there (Pokémon's Energy, 2026-12-28)
    if (laysOn(onto)) {
      const twice = !!s.laying?.once && id === laidAt.current.id && at - laidAt.current.at <= TWICE_MS; // a double click chooses it, and does not take it back
      if (at > askedAt.current && !twice) { // one on its way before the question was seen is no answer to it
        laidAt.current = { id, at };
        lay(onto);
""")
swap("frontend/src/table/games/pokemon/pokemon.css", ".pk-spread-card:is([data-aimed], [data-chosen]) { scale: 1.05; z-index: 3; }", ".pk-spread-card:is([data-aimed], [data-chosen], [data-held]) { scale: 1.05; z-index: 3; }")
swap("frontend/src/table/games/pokemon/pokemon.css", ".pk-spread-card:is([data-aimed], [data-chosen])::after {", ".pk-spread-card:is([data-aimed], [data-chosen], [data-held])::after {")
swap("src/cards/pokemon/printed/effects.py", 'f"Infernal Reign: attach {left} more Fire Energy"', 'f"Infernal Reign: attach up to {left} more Fire Energy"')
swap("src/cards/pokemon/printed/effects.py", 'f"Electric Generator: attach {n} Lightning Energy"', 'f"Electric Generator: attach up to {n} Lightning Energy"')
print("done")

A = "frontend/src/table/games/pokemon/Asked.tsx"
swap(A, "/** The Energy cards of the tray that have gone to a Pokémon already: whichever was carried there, else the next. */\nfunction useGone(cards: readonly string[], n: number): readonly string[] {",
     "/** The Energy cards of the tray that have gone to a Pokémon already: whichever was carried or pressed there (`held`), else the next. */\nfunction useGone(cards: readonly string[], n: number): [readonly string[], MutableRefObject<string | null>] {")
swap(A, "    held.current = null;\n  }\n  return gone.current;\n", "    held.current = null;\n  }\n  return [gone.current, held];\n")
swap(A, "  const gone = useGone(gives", "  const [gone, held] = useGone(gives")
swap(A, "useState, type CSSProperties, type RefObject }", "useState, type CSSProperties, type MutableRefObject, type RefObject }")
swap(A, '<div ref={cards} className="pk-spread-cards" onScroll={beyond}>', '<div ref={cards} className="pk-spread-cards" onScroll={beyond} onPointerDown={(e) => { held.current = (e.target as Element).closest<HTMLElement>(\'[data-thing]\')?.dataset.thing ?? null; }}>')
print("and the pressed one goes")
