def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
d='~/wt/pokemon/frontend/src/table/games/pokemon/'
sub(d+'Asked.tsx',
("import { Chosen, Tray } from './lay';\n", "import { Chosen, Tray, inTray } from './lay';\n"),
("import { Bead, Counters } from './signs';\nimport { Scan } from './Mon';\nimport type { Card, PokemonBoard, Question } from './types';\n",
 "import { Bead, Counters } from './signs';\nimport { Scan } from './Mon';\nimport type { Card, PokemonBoard, Question } from './types';\n"),
('''function Spread(is: { ask: Question; stop?: Move }) {
  const { board, table, card, marked: now, sent, make, el, laid: all, laying, makeLaid } = usePlay<PokemonBoard>();
''','''/** The Energy cards of the tray that have gone to a Pokémon already: whichever was carried there, else the next. */
function useGone(cards: readonly string[], n: number): readonly string[] {
  const { hold } = usePlay<PokemonBoard>(), gone = useRef<string[]>([]), held = useRef<string | null>(null);
  if (hold?.source && cards.includes(hold.source)) held.current = hold.source;
  gone.current = gone.current.filter((id) => cards.includes(id)).slice(0, n);
  while (gone.current.length < Math.min(n, cards.length)) {
    gone.current.push(held.current && !gone.current.includes(held.current) ? held.current : cards.find((id) => !gone.current.includes(id))!);
    held.current = null;
  }
  return gone.current;
}

/** The tray: every question that takes cards, or lays them on your Pokémon, asks here, and the cards lie in it. */
function Spread(is: { ask: Question; stop?: Move }) {
  const { board, table, card, marked: now, sent, make, el, laid: all, laying, lay, makeLaid } = usePlay<PokemonBoard>();
'''),
('''  const of = ask.lay?.of, has = (id: string) => laid.has(id) || ask.picked.includes(id);
''','''  const of = ask.lay?.of, gives = ask.lay?.cards, has = (id: string) => laid.has(id) || ask.picked.includes(id);
  const gone = useGone(gives ?? NONE, gives ? [...laid.values()].reduce((sum, n) => sum + n, 0) : 0);
  useEffect(() => { // how many of cards all alike: all that can be, and a press takes one off
    if (ask.lay?.counted) of![ask.options[0]].forEach((id) => lay(id));
  }, [ask]); // eslint-disable-line react-hooks/exhaustive-deps
'''),
('''  const ids = useMemo(() => [...new Set([...ask.picked, ...ask.options.flatMap((o) => ask.lay?.of?.[o] ?? [o]), ...ask.looked_at])], [ask]);
''','''  const ids = useMemo(() => [...new Set([...ask.picked, ...ask.lay?.cards ?? ask.options.flatMap((o) => ask.lay?.of?.[o] ?? [o]), ...ask.looked_at])], [ask]);
'''),
('''    const pile = el(`zone:you.${ask.where}`)?.getBoundingClientRect()''','''    const pile = el(ask.where === 'hand' ? 'pk:hand:you' : `zone:you.${gives ? 'deck' : ask.where}`)?.getBoundingClientRect()'''),
('''  }, [ask.where, el]);
  const cards =''','''  }, [ask.where, gives, el]);
  const cards ='''),
('''  const from = ask.where === 'discard' ? 'Your discard pile' : ask.looked_at.length ? 'The top of your deck' : 'Your deck';
''','''  const from = ask.where === 'discard' ? 'Your discard pile' : ask.where === 'hand' ? 'Your hand' : ask.looked_at.length ? 'The top of your deck' : 'Your deck';
  const open = (id: string) => has(id) || (gives ? gives.includes(id) && !gone.includes(id) : ask.options.includes(id) || laying?.as?.has(id));
'''),
('''data-lays={of ? '' : undefined} data-more''','''data-lays={of || gives ? '' : undefined} data-gives={gives ? '' : undefined} data-more'''),
('''        <button type="button" className="t-button" onClick={() => setAside(!aside)}>{aside ? 'Show the cards' : 'See the table'}</button>
        {of && laying &&''','''        {!gives && <button type="button" className="t-button" onClick={() => setAside(!aside)}>{aside ? 'Show the cards' : 'See the table'}</button>}
        {(of || gives) && laying &&'''),
('''        {stop && !of && (sent''','''        {stop && !of && !gives && (sent'''),
('''data-no={ask.options.includes(id) || has(id) || laying?.as?.has(id) ? undefined : ''}>''','''data-no={open(id) || gone.includes(id) ? undefined : ''} data-gone={gone.includes(id) ? '' : undefined}>'''),
('''const askedFor = ({ words, lay }: Question) => (lay?.of ? words.replace(/ \\(\\d+ of \\d+\\)$/, '') : words);
''','''const askedFor = ({ words, lay }: Question) => (lay?.of ? words.replace(/ \\(\\d+ of \\d+\\)$/, '') : lay?.cards ? words.replace(' more ', ' ') : words);
const NONE: readonly string[] = [];
'''),
('''  const { ask } = board;
  const kept =''','''  const { ask } = board, spread = inTray(board);
  const kept ='''),
('''  const spread = ask?.where === 'deck' || ask?.where === 'discard';
''',''),
('''    <>
    {ask.looked_at.length > 0 && (
      <div className="pk-looked">
        <small>The top of your deck</small>
        {ask.looked_at.map((id) => <span key={id} data-look={id} data-no={board.cards[id].kind === 'Energy' ? undefined : ''}><Scan card={board.cards[id]} width={150} /></span>)}
      </div>
    )}
    {ask.lay && !ask.lay.of ? <Tray board={board} /> : <div ref={box}''','''    ask.lay && !ask.lay.of ? <Tray board={board} /> : <div ref={box}'''),
('''    </div>}
    </>
  );
}''','''    </div>
  );
}'''),
('''<MoveButton key={m.id} move={m} className="t-main">{said(m)}</MoveButton>))}''','''<MoveButton key={m.id} move={m} className={m.id === 'pick|no' ? '' : 't-main' /* bright is what one wants */}>{said(m)}</MoveButton>))}'''),
)
sub(d+'Hand.tsx',("import { Chosen } from './lay';\n","import { inTray } from './lay';\n"),
)
sub(d+'index.tsx',("import { fallen, lays, worth } from './lay';","import { fallen, inTray, lays, trayMoves, worth } from './lay';"),
('''  yesWord: (move, board) => (board.phase === 'setup' || ['deck', 'discard'].includes(board.ask?.where ?? '') ? undefined : pickWord(move)),''','''  yesWord: (move, board) => (board.phase === 'setup' || inTray(board) ? undefined : pickWord(move)),'''),
('''/** An Energy card of the hand goes where''','''/** What the tray gives (lay.tsx). And an Energy card of the hand goes where'''),
('''function moves(all: Move[], board: PokemonBoard): Move[] {
''','''function moves(every: Move[], board: PokemonBoard): Move[] {
  const all = trayMoves(every, board);
'''))
