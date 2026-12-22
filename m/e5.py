def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/cards/interceptor_helpers.py',('''        interceptor, ward_effect, description="Ward trigger",
''','''        interceptor, ward_effect,
        description=f"Ward {mana_cost}" if mana_cost else f"Ward—{custom_cost or f'Pay {life_cost} life'}",
'''))
edit('src/ai/mtg/words.py',('''    word = _BY_EVENT.get(named, "")
''','''    if named.startswith("Ward"):
        return f"{named}, or what aimed at it is countered."
    word = _BY_EVENT.get(named, "")
'''))
edit('src/table/games/mtg.py',('''token, level (of a Class''','''token, ward ("2 life", "{4}": what the other side pays more to aim at it), level (of a Class'''))
edit('src/table/games/_mtg_board.py',('''            level=_level(obj),
''','''            level=_level(obj), ward=_ward(game, obj),
'''),('''def _level(obj: Any)''','''def _ward(game: Any, obj: Any) -> Optional[str]:
    """What aiming at it costs its controller's opponent besides."""
    aimed = Event(type=EventType.TARGET_CHOSEN, payload={"target_id": obj.id, "controller": P._other(game, obj.controller)})
    prices = [i.description.removeprefix("Ward").strip("— ") for i in game.state.interceptors.values()
              if (i.description or "").startswith("Ward") and i.filter(aimed, game.state)]
    return " and ".join(p.removeprefix("Pay ").removeprefix("Waterbend ") for p in prices) or None


def _level(obj: Any)'''))
