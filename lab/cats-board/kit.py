import os
B=os.path.expanduser('~/wt/cats/frontend/src/table/')
def edit(f, pairs):
    t=open(B+f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(B+f,'w').write(t)
edit('types.ts',[('''  /** Its line in the log. After the name of `by`,''','''  /** How long it stays, against the others: 2 is twice as long. */
  lasts?: number;
  /** From this beat on the card that was played stands on the board, and is no longer held up over it. */
  down?: boolean;
  /** Its line in the log. After the name of `by`,''')])
edit('useTable.ts',[(''': beatMs(pace, count));''',''': beatMs(pace, count) * (inside[i].beat.lasts ?? 1));'''),
('''  const shows = coming ? holds.beats[begun - 1] ?? holds.own : null;''','''  const shows = coming ? holds.beats[begun - 1] ?? (beats.some((b) => b.down) ? null : holds.own) : null;''')])
edit('kit/motion.tsx',[('''    const stood: Map<string, Stood> = new Map();
''','''    const stood: Map<string, Stood> = new Map();
    for (const card of document.querySelectorAll<HTMLElement>('.t-announce-card')) {
      const rect = card.querySelector('.t-announce-face')?.getBoundingClientRect();
      if (rect) stood.set(`held:${card.dataset.card}`, { rect, copy: null });
    }
'''),
('''    const announced = step.source === null ? undefined : [...document.querySelectorAll<HTMLElement>('.t-announce-card')].find((c) => c.dataset.card === step.source)?.querySelector('.t-announce-face')?.getBoundingClientRect();
''',''),
('''(next && step.source === id && step !== prev.step ? announced : undefined) ?? stood.get(key)?.rect''','''(next ? stood.get(`held:${id}`)?.rect : undefined) ?? stood.get(key)?.rect'''),
('''          el.animate(
            [{ translate: `${a.x - b.x}px ${a.y - b.y}px`, scale: String(grown), zIndex: 40 }, { translate: '0 0', scale: '1', zIndex: 40 }],
            { duration: next ? 300 : 180, easing: 'cubic-bezier(.2,.8,.25,1)' },
          );''','''          const leap = next ? Number(el.dataset.leap) || 0 : 0;
          if (leap) el.animate(arc(a.x - b.x, a.y - b.y, grown, leap), { duration: Math.min(720, 380 + Math.hypot(a.x - b.x, a.y - b.y) * 0.4), easing: 'cubic-bezier(.4,.1,.5,1)' });
          else el.animate(
            [{ translate: `${a.x - b.x}px ${a.y - b.y}px`, scale: String(grown), zIndex: 40 }, { translate: '0 0', scale: '1', zIndex: 40 }],
            { duration: next ? 300 : 180, easing: 'cubic-bezier(.2,.8,.25,1)' },
          );'''),
('''interface Drawn {''','''/** The way of a thing that jumps to where it stands now, `high` pixels over the straight line. */
const arc = (x: number, y: number, grown: number, high: number): Keyframe[] => Array.from({ length: 9 }, (_, i) => {
  const t = i / 8, left = 1 - t;
  return { translate: `${x * left}px ${y * left - high * 4 * t * left}px`, scale: String(1 + (grown - 1) * left), zIndex: 40 };
});

interface Drawn {'''),
])
t=open(os.path.expanduser('~/wt/cats/docs/cards/FRAME.md')).read()
a="| `says`, `by` | Its line in the log."
assert a in t
t=t.replace(a,"| `lasts` | How long it stays, against the others: 2 is twice as long. |\n| `down` | The card that was played stands on the board from this beat on, and is no longer held up over it. |\n"+a)
a="Do not use the CSS properties `translate`, `scale` or `::after` on a `Thing` (use `transform`)."
assert a in t
t=t.replace(a,a+" With `data-leap={60}` it jumps there, 60 pixels high, instead of sliding.")
open(os.path.expanduser('~/wt/cats/docs/cards/FRAME.md'),'w').write(t)
