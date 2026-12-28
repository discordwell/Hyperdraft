from pathlib import Path
R = Path("~/wt/h-scp/frontend/src/table/games/scp")
def put(path, *pairs):
    p = R / path; s = p.read_text()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a); s = s.replace(a, b)
    p.write_text(s)
put("Corridor.tsx", ('''/** `i`: how far back they stand; the first of them is about to do something. */
''', '''const ACROSS = 30, DOWN = 15, SEEN = 60; // the grid a figure is measured on, and the alpha from which it is there
const shapes = new Map<string, string>();
/** Where a figure can be seen in the box of its picture, as a `clip-path`: beside her head lay the card behind her, and pointing at it told of her (2026-12-28). */
function shapeOf(img: HTMLImageElement): string | undefined {
  const known = shapes.get(img.src), brush = known ? null : Object.assign(document.createElement('canvas'), { width: ACROSS, height: DOWN }).getContext('2d');
  if (!brush) return known;
  brush.drawImage(img, 0, 0, ACROSS, DOWN);
  const { data } = brush.getImageData(0, 0, ACROSS, DOWN), left: string[] = [], right: string[] = [];
  for (let y = 0; y < DOWN; y++) {
    const there = Array.from({ length: ACROSS }, (_, x) => x).filter((x) => data[(y * ACROSS + x) * 4 + 3] > SEEN);
    if (!there.length) continue;
    const at = (x: number) => [y, y + 1].map((row) => `${(100 * x) / ACROSS}% ${(100 * row) / DOWN}%`);
    left.push(...at(there[0]));
    right.push(...at(there[there.length - 1] + 1));
  }
  const shape = `polygon(${[...left, ...right.reverse()].join(',')})`;
  shapes.set(img.src, shape);
  return shape;
}

/** `i`: how far back they stand; the first of them is about to do something. */
'''), ('''  const { at, take } = useCarry((under) => (under?.closest('.scp-doorway') ? move ?? null : null), () => play.look(id, true));
''', '''  const { at, take } = useCarry((under) => (under?.closest('.scp-doorway') ? move ?? null : null), () => play.look(id, true)), [shape, setShape] = useState<string>();
'''), ('''data-taken={taken ? '' : undefined}
''', '''data-taken={taken ? '' : undefined} data-held={at ? '' : undefined}
'''), ('''style={{ '--i': i, ...(at && { '--dx': `${at.x - at.from.x}px`, '--dy': `${at.y - at.from.y}px`, transition: 'none', pointerEvents: 'none', zIndex: 9 }) } as CSSProperties}
''', '''style={{ '--i': i, '--shape': shape, ...(at && { '--dx': `${at.x - at.from.x}px`, '--dy': `${at.y - at.from.y}px`, transition: 'none', zIndex: 9 }) } as CSSProperties}
'''), ('''      <img src={src} alt={card.name} draggable={false} />
      {taken''', '''      <img src={src} alt={card.name} draggable={false} onLoad={(e) => setShape(shapeOf(e.currentTarget))} />
      {taken'''))
put("scp.css", ('''.scp-figure[data-can] { cursor: grab; }
''', '''.scp-figure { pointer-events: none; } /* only where they can be seen (`shapeOf`) */
.scp-figure::before { content: ''; position: absolute; inset: 0; clip-path: var(--shape, none); }
.scp-figure:not([data-held], [data-taken]) :is(.scp-tag), .scp-figure:not([data-held], [data-taken])::before { pointer-events: auto; }
.scp-figure[data-can] { cursor: grab; }
'''))
