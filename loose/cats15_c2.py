def ed(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a); s=s.replace(a,b)
    open(p,'w').write(s)
ed('Stage.tsx',
('''  /** What its tag says; none on a cat that lies in a house. `there`: held over a place, the number it has at that place. */
  tag?: number | string | null;
  there?: number | string | null;''','''  /** What its tag says; none on a cat that lies in a house. */
  tag?: number | string | null;'''),
('''tag: last ? undefined : numberOf(mark, card, null), there: over && play.hold?.source === c.id ? numberOf(mark, card, over) : undefined, won:''','''tag: last ? undefined : numberOf(mark, card, there), won:'''),
('''turns: hopMs(i, n, !!better) + HOP_UP + (better ? better.after : 0),''','''turns: there ? 0 : hopMs(i, n, !!better) + HOP_UP + (better ? better.after : 0),'''),
('''    const raised = play.raised === c.id && !play.hold;
''','''    const raised = play.raised === c.id && !play.hold, there = play.hold?.source === c.id && play.by === 'tap' ? over : null; // touched, and then a place: it stays where it is
'''),
('''<Tag r={at.tag} style={{ left: 0, top: tagAt(key, 'dangle', at.hand.u * s * 1.05)[1] }}>{spot.there ?? spot.tag ?? '?'}</Tag>''','''{[null, ...(places ? PLACES : [])].map((place) => <Tag key={place} r={at.tag} at={place} way={place ? (places![place]! > Math.min(...PLACES.map((p) => places![p]!)) ? 'up' : 'down') : undefined} style={{ left: 0, top: tagAt(key, 'dangle', at.hand.u * s * 1.05)[1] }}>{(place ? places![place] : spot.tag) ?? '?'}</Tag>)}'''),
('''  const tagged = where === 'sill' ''','''  const places = spot.mark && new Set(PLACES.map((p) => spot.mark![p])).size > 1 ? spot.mark : null; // what is carried is a copy of this, so all it may have to say is in it, and the place it is over picks (`data-at`, cats.css)
  const tagged = where === 'sill' '''),
)
ed('Signs.tsx',
('''/** A collar tag. `won` puts it into a show rosette; `way`: its number has just gone up or down, and it is turned over. */
export function Tag({ children, r, won, way, className = '', style }: { children: string | number; r: number; won?: boolean; way?: 'up' | 'down'; className?: string; style?: CSSProperties }) {''','''/** A collar tag. `won` puts it into a show rosette; `way`: its number has just gone up or down, and it is turned over; `at`: it is the number of a cat that is carried over that place. */
export function Tag({ children, r, won, way, at, className = '', style }: { children: string | number; r: number; won?: boolean; way?: 'up' | 'down'; at?: PlaceName | null; className?: string; style?: CSSProperties }) {'''),
('''data-turned={way} style={{ '--r\'''','''data-turned={way} data-at={at ?? undefined} style={{ '--r\''''),
)
ed('cats.css',
('''.t-held-card .cats-whole[data-came]''','''.cats-dangle > .cats-tag[data-at] { display: none; } /* over a place it says what it is there, and nothing of the others */
'''+'\n'.join(f'.t-table:has(.cats-place[data-of={p}][data-over]) .t-held-card .cats-tag[data-at={p}] {{ display: grid; }}' for p in ('couch','sunbeam','bowl'))+'''
.t-table:has(.cats-place[data-over]) .t-held-card .cats-tag:not([data-at]):has(~ .cats-tag[data-at]) { display: none; }
.t-held-card .cats-whole[data-came]'''))
