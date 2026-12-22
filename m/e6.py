def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
F='frontend/src/table/'
edit('src/table/games/_mtg_tell.py',('''        if c.get("damage"):
            said.append(''','''        if c.get("ward"):
            said.append(f"ward (whoever aims at it pays {value(c['ward'])} too)")
        if c.get("damage"):
            said.append('''))
edit(F+'magic/shape.ts',('''  tapped?: boolean;
  sick?''','''  /** What the other side pays more to aim at it: "2 life", "{4}". */
  ward?: string;
  tapped?: boolean;
  sick?'''))
edit(F+'magic/signs.tsx',('''  hexproof: 'M12''','''  ward: 'M12 1.500 21 5v6.500c0 5-3.500 8.800-9 11-5.500-2.200-9-6-9-11V5l9-3.500ZM12 4.500 5.800 6.900v4.600c0 3.600 2.300 6.300 6.200 8.100 3.900-1.800 6.200-4.500 6.200-8.100V6.900L12 4.500ZM12 7.500l3.500 4.300-3.500 4.300-3.500-4.300Z',
  hexproof: 'M12'''),
('''SHOWN.filter((w) => card?.keywords?.includes(w));''','''SHOWN.filter((w) => card?.keywords?.includes(w) || (w === 'ward' && card?.ward));'''))
edit(F+'games/mtg/Board.tsx',
('''import { Asked, Buried, Uses, drawn, has, withSigns,''','''import { Asked, Buried, Uses, drawn, has, withSigns,'''),
('''          {struckFirst.map(''','''          {warded.map((s) => <span key={s.id} className="ty-hit" style={{ transform: `translate(${u(s.spot.x)}, ${u(s.spot.y - sizeOf(card(s.id)).h * s.spot.k)})` }}><span className="ty-could">{withSigns(card(s.id)!.ward!)} more</span></span>)}
          {struckFirst.map('''),
('''  const worn = (id: string) =>''','''  const warded = attacking || ['attack', 'block', 'divide'].includes(board.ask?.kind ?? '') ? [] : stands.filter((s) => s.who === 'foe' && card(s.id)?.ward && asked.spots.has(`thing:${s.id}`));
  const worn = (id: string) =>'''),
('''  const { preview, hold, card, game } = usePlay<MagicBoard>();''','''  const { preview, hold, card, game, asked } = usePlay<MagicBoard>();'''))
edit(F+'games/mtg/Figure.tsx',('''title={meaning(w)}''','''title={w === 'ward' && card.ward ? `Ward. Whoever aims at it pays ${card.ward} more, or nothing happens.` : meaning(w)}'''))
