"""P15: the round arrow of the tray moves the row, on and back. P16 (all games): the X of a card held open comes where it stays, not while the finger still lies there and the panel is about to be laid out anew."""
from pathlib import Path

TOP = Path("~/wt/h-pokemon/frontend/src/table")


def swap(file: str, old: str, new: str) -> None:
    path = TOP / file
    text = path.read_text()
    assert text.count(old) == 1, (file, text.count(old), old[:60])
    path.write_text(text.replace(old, new))


ASKED, CSS = "games/pokemon/Asked.tsx", "games/pokemon/pokemon.css"
swap(ASKED, "const cards = useRef<HTMLDivElement>(null), [more, setMore] = useState(false);", "const cards = useRef<HTMLDivElement>(null), [more, setMore] = useState(0); // which way: 1 on, -1 back")
swap(ASKED, "    const c = cards.current;\n    setMore(!!c && [...c.children].some((e) => (e as HTMLElement).offsetLeft + (e as HTMLElement).offsetWidth > c.scrollLeft + c.clientWidth + 8));\n",
     "    const c = cards.current, on = !!c && [...c.children].some((e) => (e as HTMLElement).offsetLeft + (e as HTMLElement).offsetWidth > c.scrollLeft + c.clientWidth + 8);\n"
     "    setMore(on ? 1 : c && c.scrollLeft > 8 ? -1 : 0);\n")
swap(ASKED, "      {more && !aside && <i className=\"pk-spread-more\" aria-hidden />}\n",
     "      {more !== 0 && !aside && <button type=\"button\" className=\"pk-spread-more\" data-back={more < 0 ? '' : undefined} aria-label={more > 0 ? 'More cards' : 'Back'}\n"
     "        onClick={() => cards.current!.scrollBy({ left: more * cards.current!.clientWidth * 0.8, behavior: still() ? 'auto' : 'smooth' })} /> /* a press went through it and took the card below (2026-12-28) */}\n")
swap(ASKED, "import { Scan } from './Mon';\n", "import { Scan } from './Mon';\nimport { still } from './strikes';\n")
text = (TOP / ASKED).read_text()
assert text.count("data-more={more && !aside") == 1, "data-more"
(TOP / ASKED).write_text(text.replace("data-more={more && !aside", "data-more={more > 0 && !aside"))
swap(CSS, "0 3px 8px rgb(20 35 60 / .5); pointer-events: none; animation: pk-more", "0 3px 8px rgb(20 35 60 / .5); animation: pk-more")
swap(CSS, ".pk-spread-more::before {", ".pk-spread-more[data-back] { right: auto; left: 6px; scale: -1 1; animation: none; }\n.pk-spread-more::before {")

swap("kit/Inspect.tsx", "    const room = roomFor(it, whole);\n    if (!room) return null;\n",
     "    const room = roomFor(it, whole);\n    if (!room) return null;\n    it.toggleAttribute('data-cut', cut.current); // once the finger is gone it is laid out anew: until then its X would stand where it does not stay (2026-12-28)\n")
swap("kit/kit.css", ".t-read[data-pinned] :is(.t-read-name", ".t-read[data-cut] .t-close { visibility: hidden; }\n.t-read[data-pinned] :is(.t-read-name")
print("done")
