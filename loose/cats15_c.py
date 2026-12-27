def ed(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a); s=s.replace(a,b)
    open(p,'w').write(s)
ed('count.ts',
('''/** What a cat brings, by where it stands (`points` of a house). */
export type Parts = Partial<Record<PlaceName | 'more', number>>;''','''/** What a cat brings, by where it stands (`points` of a house); `score`: its places have it already, and only the house number has waited for it. */
export type Parts = Partial<Record<PlaceName | 'more' | 'score', number>>;'''),
('''    for (const [at, n] of Object.entries(parts) as [keyof Parts, number][]) points[at] -= n;''','''    for (const [at, n] of Object.entries(parts) as [keyof Parts, number][]) if (at !== 'score') points[at] -= n;'''))
ed('Stage.tsx',
('''  /** What its tag says; none on a cat that lies in a house. */
  tag?: number | string | null;''','''  /** What its tag says; none on a cat that lies in a house. `there`: held over a place, the number it has at that place. */
  tag?: number | string | null;
  there?: number | string | null;'''),
('''tag: last ? undefined : numberOf(mark, card, null), won:''','''tag: last ? undefined : numberOf(mark, card, null), there: over && play.hold?.source === c.id ? numberOf(mark, card, over) : undefined, won:'''),
('''>{spot.tag ?? '?'}</Tag>{card?.breed && <Patch of={card.breed} size={at.tag * 1.5}''','''>{spot.there ?? spot.tag ?? '?'}</Tag>{card?.breed && <Patch of={card.breed} size={at.tag * 1.5}'''))
