def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/table/games/_mtg_outcome.py',('''def came_of(words: Words, events: Iterable[Any]) -> str:
    """Nothing when there is nothing to say that the board does not."""
''','''def came_of(words: Words, events: Iterable[Any], own: Optional[str] = None) -> str:
    """Nothing when there is nothing to say that the board does not. Where the card ``own`` itself goes is not said."""
'''),('''    said: dict[str, list[tuple[str, str]]] = {}     # what is said, of which: whose it is and its name
''','''    events = list(events)
    said: dict[str, list[tuple[str, str]]] = {}     # what is said, of which: whose it is and its name
    shown = {e.payload.get("revealed") for e in events if e.type == EventType.EXPLORE}
'''),('''                if what:
                    say(what, thing, known=was''','''                if what and thing != own:
                    say(what, thing, known=thing in shown or was'''))
edit('src/table/games/_mtg_board.py',('''        what = came_of(words, state.event_log[facts["since"]:])
        label = (name if getattr(facts["item"], "card_id", None) else f"{name}'s ability") + (f": {what}" if what else " happens")
''','''        card_id = getattr(facts["item"], "card_id", None)
        what = came_of(words, state.event_log[facts["since"]:], card_id)
        stays = card_id is not None and state.objects[card_id].zone == ZoneType.BATTLEFIELD
        label = (name if card_id else f"{name}'s ability") + (" comes into play" if stays else "" if what else " happens") + (f": {what}" if what else "")
'''),('''    name = words.name(source) if source else ""
''','''    name = words.name(source).removesuffix(" Token") if source else ""
'''))
edit('src/table/games/mtg.py',('''                elif a.kind in _ANSWERS and said[seat]:
''','''                elif a.kind in _ANSWERS and said[seat].startswith("Choose "):
'''))
edit('src/ai/mtg/words.py',('''        return self.choosing(a)

''','''        said = self.choosing(a)
        return said if mine else re.sub(r"\\byour\\b", "their", said)

'''))
