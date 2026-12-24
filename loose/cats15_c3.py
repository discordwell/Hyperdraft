def ed(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a); s=s.replace(a,b)
    open(p,'w').write(s)
ed('Counting.tsx',
('''falls = beat?.kind === 'falls', counts = beat?.kind === 'counts' || falls;''','''falls = beat?.kind === 'falls', deed = beat?.kind === 'points', counts = beat?.kind === 'counts' || falls || (deed && shares.length > 0);'''),
('''/** `sits`: over a cat that sits up, else over one as it lies. */
interface Chip { share: Share; sits: boolean; going: boolean }''','''/** `sits`: over a cat that sits up, else over one as it lies. `deed`: it is paid for what it did, and lies among others who bring nothing: twice as large. */
interface Chip { share: Share; sits: boolean; going: boolean; deed: boolean }'''),
('''sits: counts && !falls && !still(), going: false }))]);''','''sits: counts && !falls && !still(), going: false, deed }))]);'''),
('''over = Math.min(table.beatMs - 100, whens[n - 1] + 330);''','''over = deed ? table.beatMs - 80 : Math.min(table.beatMs - 100, whens[n - 1] + 330);'''),
('''chips.map(({ share: { who, cat, by }, sits, going }) => {''','''chips.map(({ share: { who, cat, by }, sits, going, deed }) => {'''),
('''h = Math.max(at[who].sign * 0.84, 17 * at.s);''','''h = Math.max(at[who].sign * 0.84, 17 * at.s) * (deed ? 1.7 : 1);'''),
('''      if (kind === 'counts') for (const voice of ['count', 'sum']) ahead(voice);''','''      if (kind === 'counts' || (kind === 'points' && gains)) for (const voice of ['count', 'sum']) ahead(voice);'''),
('''of sharesOf(gains)) if (kind === 'counts') paint(''','''of sharesOf(gains)) if (kind === 'counts' || kind === 'points') paint('''),
)
ed('sound.ts',
('''  if (kind !== 'sick' && kind !== 'counts' && kind !== 'falls') cues''','''  if (kind !== 'sick' && kind !== 'counts' && kind !== 'falls' && !(kind === 'points' && (beat as CatBeat).gains)) cues'''))
ed('beats.ts',
('''    case 'points': return { ...b, lasts: 1.1,''','''    case 'points': return { ...b, lasts: b.gains ? forMs(DEED_MS) : 1.1,'''),
('''/** Where a friend who is brought comes from''','''/** A cat is paid for what it did: it sits up with that, and is looked at. */
const DEED_MS = 800;
/** Where a friend who is brought comes from'''))
