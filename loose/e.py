p='tests/table/lesson_play.py'; t=open(p).read()
a='''    with counted(match.ids):
        while port.outcome(game) is None'''; assert a in t
t=t.replace(a,'''    getattr(getattr(game, "state", None), "_mtg_port", {}).get("people", {}).pop(you, None)  # Magic asks a person more than it asks a bot
'''+a); open(p,'w').write(t)
