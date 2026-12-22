def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
F='frontend/src/table/games/mtg/'
edit(F+'Board.tsx',('''  const { board, table, card } = usePlay<MagicBoard>(), laid = offers(board, table);
  if (!laid.length) return <Asked />;
''','''  const { board, table, card } = usePlay<MagicBoard>(), laid = offers(board, table);
  if (!laid.length) return <Asked />;
  const lie = (who: Who) => new Set([...board[who].graveyard, ...board[who].exile]), yours = lie('you'), theirs = lie('foe');
  const whose = (id: string) => (yours.has(id) ? <b className="ty-whose">Yours</b> : theirs.has(id) ? <b className="ty-whose" data-foe="">Theirs</b> : null);
'''),('''<Face id={cardOf(m)} card={card(cardOf(m))} size="hand" /></span>}</Choice>''','''<Face id={cardOf(m)} card={card(cardOf(m))} size="hand" />{whose(cardOf(m))}</span>}</Choice>'''))
edit(F+'tapestry.css',('''.t-table .ty-offer .mx-answers .t-button {''','''.ty-whose { position: absolute; left: 50%; bottom: calc(var(--u) * -9); padding: calc(var(--u) * 2) calc(var(--u) * 12); transform: translateX(-50%); border-radius: 99px; background: #2c6b3f; color: #fff; font: 700 calc(var(--u) * 19)/1.15 Grenze, serif; box-shadow: 0 0 0 calc(var(--u) * 2) var(--ink); } .ty-whose[data-foe] { background: var(--down); }
.t-table .ty-offer .mx-answers .t-button {'''),
('''  .t-table .ty-offer .t-choice-one { width: calc(var(--u) * 82); }''','''  .t-table .ty-offer .t-choice-one { width: calc(var(--u) * 82); } .ty-whose { font-size: calc(var(--u) * 14); }'''),
('''.ty[data-asked=mulligan] .mx-asked .t-button { min-height: calc(var(--u) * 52);''','''.ty[data-asked=mulligan] .mx-asked p { font-size: calc(var(--u) * 18.5); } .ty[data-asked=mulligan] .mx-asked .t-button { min-height: calc(var(--u) * 52);'''))
