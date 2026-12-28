from pathlib import Path
root = Path("~/wt/h-pokemon")
def sub(path, *pairs):
    p = root / path; s = p.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (path, s.count(old), old[:80])
        s = s.replace(old, new)
    p.write_text(s)
sub("frontend/src/wiki/dress.css",
    ("""/* Hints: the cards a way begins with""", """/* Three cards in a row stand clear of the step's number, which lay on the first one's name; the row is fitted to the room that is left. */
.wk-root .wk-ph:has(> .wk-ph-row > :nth-child(3)) { padding-left: 60px; } .wk-root:not([data-form=desk]) .wk-ph:has(> .wk-ph-row > :nth-child(3)) { padding-left: 42px; }
/* How many of a card a deck has hangs under its edge and not on its last word. */
.wk-root[data-form=desk] .wk-many > b { bottom: -19px; }
/* A sign whose words say no more than what stands beside it has no note: it lay over the next one. */
.wk-say:empty { display: none; }
/* Hints: the cards a way begins with"""),
    (""".wk-root .wk-begin .gw-plate :is(p, .gw-uses) { display: none; }""", """.wk-root[data-form=desk] .wk-abouts:not(:has(.wk-begin > :nth-child(3))) .wk-begin { width: 251px !important; } /* no way here begins with three: the words stand beside the two */
.wk-root .wk-begin .gw-plate :is(p, .gw-uses) { display: none; }"""))
sub("src/wiki/entries.py",
    ("""        "signs": listed,
""", """        "signs": [{**s, "line": ""} if _says_no_more(s) else s for s in listed],
"""),
    ("""        "mistakes": [{"head": _NAMED.sub(r"\\1", wrong), "text": mark(instead)} for wrong, instead in mistakes],
""", """        "mistakes": [{"head": _NAMED.sub(r"\\1", wrong), "text": mark(instead), **({"pic": pic} if (pic := _pictured(mark(wrong), mark(instead), words)) else {})}
                     for wrong, instead in mistakes],
"""),
    ("""def meaning(look: str) -> str:""", """def _says_no_more(sign: dict) -> bool:
    \"\"\"Whether its line only says again what stands there anyway: its heading and its name.\"\"\"
    plain = lambda said: re.sub(r"\\W+", " ", said.lower()).strip()
    return "to" not in sign and plain(sign["line"]) in (plain(sign["name"]), plain(f"{sign['under']} {sign['name']}"))


def _pictured(wrong: str, instead: str, words: list[dict]) -> Optional[str]:
    \"\"\"What stands beside a mistake: the first card it names, else the sign or the card of the first word that has one. Ten of them had the same grey book.\"\"\"
    named = re.findall(r"\\[\\[([a-z]:[^|\\]]+)\\|", f"{wrong} {instead}")
    of_words = {f"t:{w['id']}": w.get("shows") or (f"glyph:{w['sign']}" if "sign" in w else None) for w in words}
    return next((to for to in named if to.startswith("c:")), None) or next((pic for to in named if (pic := of_words.get(to))), None)


def meaning(look: str) -> str:"""))
