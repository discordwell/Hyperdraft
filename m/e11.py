def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/table/games/_mtg_board.py',('''    if me is not None and me["divide"]:
        attacker = me["divide"]["attacker"]
''','''    if d.kind == "mulligan":
        return {**ask, "prompt": "You begin, and draw no card on that turn." if game.turn_manager.turn_order[0] == seat
                else "They begin. You draw a card on your first turn."}
    if me is not None and me["divide"]:
        attacker = me["divide"]["attacker"]
'''))
edit('frontend/src/table/magic/board.tsx',("{ask.kind !== 'mulligan' && <p>","{!!ask.prompt && <p>"))
edit('frontend/src/table/games/mtg/tapestry.css',('''.mx-new-hand { display''','''.ty[data-asked=mulligan] .mx-asked p { margin-bottom: calc(var(--u) * 12); color: var(--cream); font-size: calc(var(--u) * 30); text-align: center; text-shadow: 0 0 3px var(--ink), 0 0 5px var(--ink), 0 0 9px var(--ink); } .ty[data-asked=mulligan] .mx-asked > div { display: block; }
.ty[data-asked=mulligan] .t-fate { display: none; } /* new cards are new cards: a question mark on each says no more */
.mx-new-hand { display'''))
