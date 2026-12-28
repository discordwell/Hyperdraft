"""D8 (all games): the row of decks and the buttons stay where they are, whichever deck is chosen. D7: the marks of your matches stand beside the name of the game."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon/frontend/src/table")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


swap("Door.tsx", "{told?.line && <p>{told.line}</p>}", "{told?.line && <p data-most={most}><span>{told.line}</span></p>}")
swap("Door.tsx", "  const { pointed, of } = usePointed(game.tellsPointed), told = pointed ?? deck;\n",
     "  const { pointed, of } = usePointed(game.tellsPointed), told = pointed ?? deck;\n"
     "  const most = decks.reduce((all, { line = '' }) => (line.length > all.length ? line : all), '');\n")
swap("table.css", ".t-seat-words p { margin-top: 8px; max-width: 30ch; }\n",
     ".t-seat-words p { margin-top: 8px; max-width: 30ch; }\n"
     "/* The longest words of all the decks hold the place: with another deck chosen the row of them and the buttons below stay where they are (2026-12-28). */\n"
     ".t-seat-words p[data-most] { display: grid; } .t-seat-words p[data-most] > span, .t-seat-words p[data-most]::after { grid-area: 1 / 1; } .t-seat-words p[data-most]::after { content: attr(data-most); visibility: hidden; }\n")
swap("games/pokemon/leader.css", "@media (min-width: 701px) and (max-height: 500px) {",
     "@media (min-width: 701px) and (min-height: 501px) { /* the marks of your matches stand beside the name, on a plate: one ball alone hung in the trees at the far edge (2026-12-28) */\n"
     "  [data-game=pokemon] .t-door-head { grid-template-columns: auto minmax(0, 1fr); column-gap: calc(34 * var(--u)); } [data-game=pokemon] .t-door-head > p { grid-column: 1 / -1; }\n"
     "  [data-game=pokemon] .t-door-head > .t-door-record { grid-area: 1 / 2; align-self: center; justify-items: start; }\n"
     "  [data-game=pokemon] .t-door-record > * { --sign: 32px; padding: 9px 15px; border-radius: 16px; background: rgb(255 255 255 / .82); }\n"
     "}\n"
     "@media (min-width: 701px) and (max-height: 500px) {")
print("done")
