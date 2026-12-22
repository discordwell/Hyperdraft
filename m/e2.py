p='src/table/games/_mtg_board.py'; s=open(p).read()
def sub(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
sub('''    placing = mine and active == seat and (d.kind == "attack" or (step == "main1" and bool(me["placed"])))
    if not placing and''','''    placing = mine and active == seat and (d.kind == "attack" or step == "main1")
    if placing and not me["placed"]:    # nobody is sent yet: what each could meet is known all the same
        could = _could(game, active, None)
        return {"by": "you", "stage": "placing", "result": None, "strikes": [], "could": could, "lanes": []} if could else None
    if not placing and''')
open(p,'w').write(s)
