exec(open('/tmp/kin7/edit1.py').read().split("# ---- acts.ts")[0])
s=open(D+'Throw.tsx').read()
i=s.index("/** What a blow took, on the star"); j=s.index("const TORN = [",i)
s=s[:i]+"""/** What a blow took, on the star that was held against it while it was aimed. It is there for `ms` and then it is gone, before what comes next. */
export function Wound({ n, x, y, size, ms }: { n: number; x: number; y: number; size: number; ms: number }) {
  return (
    <span className="kin-wound" style={{ left: px(x), top: px(y), '--s': px(size), animationDuration: `${ms.toFixed(0)}ms` } as CSSProperties}>
      <Burst /><b>{n}</b>
    </span>
  );
}

"""+s[j:]
open(D+'Throw.tsx','w').write(s)
s=open(D+'Fx.tsx').read()
i=s.index("      if (b.took) {\n"); j=s.index("      if (b.last && at.body && own?.form)",i)
s=s[:i]+"""      if (b.took && own?.form) { // blows that come one after another do not cover each other
        const k = own.health ?? 0, small = h < 170 * unit, size = (108 + 62 * f) * unit * (small ? 0.54 : 1), ms = b.last ? Math.min(500, s.ms) : 500;
        const { x, y } = beside(at, own.form, turned(own.form, towards(who) as 1 | -1), b.struck ? -d : 0, at.y + (0.06 + jitter(k, 32) * 0.16) * h, size);
        s.add(<Rides at={at} frames={moved.frames} ms={moved.ms}><Wound n={b.took} x={x} y={y} size={size} ms={ms} /></Rides>, ms);
      }
"""+s[j:]
s=s.replace("""function show(beat: Beat, s: Stage) {
""","""/** A free spot at a figure for a number `size` wide: on the side it is struck from (`side`), clear of its face. In the figure's own box. */
export function beside(at: Point, form: string, mirror: boolean, side: number, y: number, size: number): { x: number; y: number } {
  const [across, down, wide] = measure(form).face ?? [0.5, 0, 0];
  const face = { x: at.x + (mirror ? -1 : 1) * (across - 0.5) * at.w, y: at.y + (down - 0.5) * at.h, r: wide * at.h };
  const clear = face.r * 0.75 + size * 0.45, dy = y - face.y, way = side || (face.x > at.x ? -1 : 1);
  const x = at.x + way * at.w * (side ? 0.2 : 0.05);
  const need = Math.abs(dy) < clear ? Math.sqrt(clear * clear - dy * dy) : 0;
  const out = way * Math.max(way * (x - at.x), Math.min(at.w * 0.5, way * (face.x - at.x) + need));
  return { x: out + at.w / 2, y: y - at.y + at.h / 2 };
}

/** What stands on a figure goes with it wherever it is thrown. */
function Rides({ at, frames, ms, children }: { at: Point; frames: Keyframe[]; ms: number; children: ReactNode }) {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    run(own.current, frames.map(({ transform, offset, easing }) => ({ transform, offset, easing })), { duration: ms, fill: 'forwards' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span ref={own} className="kin-rides" style={{ left: px(at.x - at.w / 2), top: px(at.y - at.h / 2), width: px(at.w), height: px(at.h) }}>{children}</span>;
}

function show(beat: Beat, s: Stage) {
""",1)
open(D+'Fx.tsx','w').write(s)
sub('beat.ts',[
("""  const lasts = b?.kind === 'grow' ? GROWS[step.board.cards[b.id as string]?.size === 'vast' ? 'vast' : 'other'] : LASTS[b?.kind ?? ''] ?? 1;
""","""  const lasts = b?.kind === 'grow' ? GROWS[step.board.cards[b.id as string]?.size === 'vast' ? 'vast' : 'other'] : b?.kind === 'hurt' && b.last ? LAST_BLOW : LASTS[b?.kind ?? ''] ?? 1;
"""),
("""/** What has grown stands there with""","""/** The number of a last blow is gone before the paper begins to burn, and is read by then. */
const LAST_BLOW = 1;
/** What has grown stands there with"""),
])
css=open(D+'kindling.css').read()
import re
i=css.index(".kin-wound { position: absolute;"); j=css.index("\n",css.index("@keyframes kin-wound"))
css=css[:i]+""".kin-rides { position: absolute; transform-origin: 50% 100%; }
.kin-wound { position: absolute; z-index: 2; width: var(--s); height: var(--s); margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2); animation: kin-wound .5s both; }
.kin-wound .kin-burst { position: absolute; inset: 0; width: 100%; height: 100%; }
.kin-wound .kin-burst path { stroke: #a92a3b; stroke-width: 3; }
.kin-wound b { position: absolute; inset: 0; display: grid; place-items: center; font: 400 calc(var(--s) * .5)/1 var(--t-display); font-variant-numeric: lining-nums; color: #a92a3b; }
@keyframes kin-wound { 0% { opacity: 0; transform: scale(.3) rotate(-14deg); animation-timing-function: cubic-bezier(.2, .8, .4, 1); } 3% { opacity: 1; } 14% { transform: scale(1.22) rotate(5deg); animation-timing-function: ease-in-out; } 26% { transform: scale(1) rotate(0deg); } 84% { opacity: 1; transform: scale(1) rotate(0deg); animation-timing-function: ease-in; } 100% { opacity: 0; transform: scale(.55) rotate(8deg); } }"""+css[j:]
open(D+'kindling.css','w').write(css)
