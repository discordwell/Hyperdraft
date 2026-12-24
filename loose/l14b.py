p='frontend/src/table/lesson-steps.ts'; s=open(p).read()
a='''  /** One sentence, at most twelve words. "{card}" in it is the name of the card it is said of: then only that one is meant. */'''; assert a in s
s=s.replace(a,'''  /** One sentence, at most twelve words. "{card}" in it is the name of the card it is said of: then only that one is meant. A path of the
   *  board in braces ("{you.tonight.where}") is what stands there: a word, or a card's name. */''')
a='''  if?: Readonly<Partial<Record<string, string | number | boolean>>>;'''; assert a in s
s=s.replace(a,'''  if?: Readonly<Partial<Record<string, string | number | boolean | null>>>;''')
a='''      return named ? { say: say.replace('{card}', board.cards[named].name), moves: fit.filter((m) => m.source === named) } : { say, moves: fit };
'''; assert a in s
s=s.replace(a,'''      return { say: filled(say, board, named), moves: named ? fit.filter((m) => m.source === named) : fit };
''')
a='''function isIt(what: string,'''; assert a in s
s=s.replace(a,'''/** A line with the words that its braces stand for. */
const filled = (say: string, board: Board, card?: string) => say.replace(/\\{([^}]+)\\}/g, (_, path: string) => {
  const is = String(path === 'card' ? card : at(board, path));
  return board.cards[is]?.name ?? is;
});

'''+a,1)
open(p,'w').write(s)
p='tests/table/lesson_play.py'; s=open(p).read()
a='''            said = said.replace("{card}", board["cards"][fits[0].source]["name"])
        if fits:
            return said, fits'''; assert a in s
s=s.replace(a,'''            said = said.replace("{card}", board["cards"][fits[0].source]["name"])
        if fits:
            return re.sub(r"\\{([^}]+)\\}", lambda path: _named(board, _at(board, path[1])), said), fits''')
a='''def tried(want'''; assert a in s
s=s.replace(a,'''def _named(board: dict[str, Any], is_: Any) -> str:
    return board["cards"][is_]["name"] if is_ in board["cards"] else str(is_)


'''+a,1)
open(p,'w').write(s)
p='src/table/games/minecraft.py'; s=open(p).read()
a='''def full_text(spec: C.Card)'''; assert a in s
s=s.replace(a,'''def _tonight(w: C.World, seat: int) -> Optional[dict[str, Any]]:
    """The dearest monster of this hand that is paid for, or that one more dig pays for, and where to dig: the tutorial speaks of it."""
    s = w.seats[seat]
    monsters = sorted((c for c in s.hand if w.card(c).kind == C.MONSTER), key=lambda c: -sum(w.card(c).cost))
    for c in monsters:
        if C.affords(s, w.card(c).cost):
            return {"card": c, "paid": True, "dig": None, "where": None}
    if not s.acted:
        for c in monsters:
            for lane, name in enumerate(C.LANES):
                if not s.mined[lane] and all(have + more >= price for have, more, price in zip(s.mats, C.digs(w, seat, lane)[0], w.card(c).cost)):
                    return {"card": c, "paid": False, "dig": f"ground{lane}", "where": f"in the {name}"}
    return None


'''+a,1)
a='''            if own:
                told["crafts"] ='''; assert a in s
s=s.replace(a,'''            if own:
                told["tonight"] = _tonight(w, i)
                told["crafts"] =''',1)
a='''"turn": w.turn + 1, "active"'''; assert a in s
s=s.replace(a,'''"turn": w.turn // 2 + 1, "active"''',1)
open(p,'w').write(s)
