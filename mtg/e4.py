import sys
sys.path.insert(0,'/tmp/mtg/tools')
from edit import edit
edit('src/engine/library_search.py',("""    candidates = collect_library_candidates(state, player_id, filter_fn)

    # Normalize""","""    candidates = _enough_of_each(state, collect_library_candidates(state, player_id, filter_fn), max_count)

    # Normalize"""),("""def create_library_search_choice(""","""def _enough_of_each(state: GameState, found: list[str], most: int) -> list[str]:
    \"\"\"No more copies of one card than can be taken: the seventh Forest found is the first one again.\"\"\"
    names = [state.objects[oid].name for oid in found]
    return [oid for i, oid in enumerate(found) if names[:i].count(names[i]) < most]


def create_library_search_choice("""))
edit('src/ai/mtg/hand.py',("""    chosen = P.selection(a.id)
    ids = tuple(i for i in chosen if isinstance(i, str) and (i in game.state.objects or i in game.state.players))
    label = f"Choose {words.all(ids)}" if ids else f"Choose {a.label}" if chosen else "Choose nothing"
    return replace(a, label=label, targets=ids)
""","""    ids = tuple(i for i in P.selection(a.id) if isinstance(i, str) and (i in game.state.objects or i in game.state.players))
    return replace(a, label=words.choosing(a), targets=ids)
"""),("""Action("done", "Done" if picked else "None", "done",""","""Action("done", f"Done: {words.all(picked)}" if picked else "Choose nothing", "done","""))
edit('src/ai/mtg/words.py',("""        place = {ZoneType.GRAVEYARD: " in the graveyard", ZoneType.EXILE: " in exile", ZoneType.HAND: " in hand"}.get(obj.zone, "")
        return""","""        place = {ZoneType.GRAVEYARD: " in the graveyard", ZoneType.EXILE: " in exile", ZoneType.HAND: " in hand",
                 ZoneType.LIBRARY: " in the library"}.get(obj.zone, "")
        return"""),
("""        if a.targets:
            label += " on " + self.all(a.targets)
""","""        if a.targets:
            head, colon, does = label.partition(": ")
            label = f"{head} on {self.all(a.targets)}{colon}{does}"
"""),
("""        if mine:
            return a.label
        ids = [i for i in P.selection(a.id) if isinstance(i, str)]
        if any(i in self.state.objects and not self.sees(i) for i in ids):
            return f"Choose {'a card' if len(ids) == 1 else f'{len(ids)} cards'}"
        return f"Choose {a.label}"
""","""        ids = [i for i in P.selection(a.id) if isinstance(i, str)]
        if not mine and any(i in self.state.objects and not self.sees(i) for i in ids):
            return f"Choose {'a card' if len(ids) == 1 else f'{len(ids)} cards'}"
        return self.choosing(a)

    def choosing(self, a: Action) -> str:
        \"\"\"A whole answer to the open choice: the cards it names, or its source with what was said.\"\"\"
        chosen, choice = P.selection(a.id), self.state.pending_choice
        if not chosen:
            return "Choose nothing"
        if all(isinstance(i, str) and (i in self.state.objects or i in self.state.players) for i in chosen):
            return f"Choose {self.all(chosen)}"
        if choice is not None and isinstance(chosen[0], bool):
            return f"{'Yes' if chosen[0] else 'No'}: {choice.prompt}"
        source = self.state.objects.get(choice.source_id or "") if choice is not None else None
        return f"{source.name}: {a.label}" if source is not None and self.sees(source.id) else f"Choose {a.label}"
"""))
edit('src/table/games/_mtg_board.py',("""base=[printed.power, printed.toughness])""","""base=None if printed.power is None else [printed.power, printed.toughness])"""))
