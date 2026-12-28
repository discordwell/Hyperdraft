B='~/wt/h-scp/frontend/src/table/games/scp/'
def sub(f, *pairs):
    s=open(B+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(B+f,'w').write(s)
sub('House.tsx',
 ("""  const [bx, by, b, gap] = lootOf(s), load""",
  """  // What they still held lies beside its number, where they stood, as far as their gear (2026-12-28: five dark pictures the size of a fingernail, and nobody knew what they were).
  const held = theirs && !s.phone && wonBy(table, board) ? side.hand : [], from = 172, room = Math.min(224, Math.max(150, (gear.length ? stands[people.length][0] : x1) - 12 - from));
  const [bx, by, b, gap] = lootOf(s), load"""),
 ("""      <div ref={bind(LOOT)} className="scp-loot\"""",
  """      {held.map((id, i) => {
        const at = from + (i * Math.min(80, room - 76)) / Math.max(1, held.length - 1, (room - 76) / 80);
        return <Thing key={id} id={id} className="scp-gear scp-held" style={{ ...box([at, 772, at + 76, 872]), '--i': i } as CSSProperties}><Painting art={board.cards[id]?.art} width={100} /></Thing>;
      })}
      <div ref={bind(LOOT)} className="scp-loot\""""),
 ("""  const { board } = usePlay<Scp>(), foe = board.foe;
  if (foe.side === 'guards') {""",
  """  const { board, table } = usePlay<Scp>(), foe = board.foe, laid = !s.phone && !!wonBy(table, board); // at the end their hand lies with their gear (`Drain`)
  if (foe.side === 'guards') {"""),
 ("""      {foe.hand.length > 0 && <span className="scp-seen-hand">""", """      {foe.hand.length > 0 && !laid && <span className="scp-seen-hand">"""),
 ("""      <Acts className="scp-matches-left" />""", """      {!laid && <Acts className="scp-matches-left" />}"""),
)
sub('ending.css',
 (""".scp-end-room { position: absolute; left: calc(50% + 18 * var(--u)); bottom: calc(238 * var(--u)); width: calc(972 * var(--u));""",
  """[data-game=scp] .t-ending { pointer-events: none; } /* the house behind it can still be read */
.scp-end-room { position: absolute; left: calc(50% + 8 * var(--u)); /* clear of the count of the points, right of it (2026-12-28) */ bottom: calc(238 * var(--u)); width: calc(936 * var(--u));"""),
)
