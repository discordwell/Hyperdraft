p='games/finance/Board.tsx'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""/** Who blocks whom, who bet against whom, and the pump's hose: lines that lie between things and follow them. */
function Lines({ pairs }: { pairs: { from: string; to: string; kind: string }[] }) {""","""/** From a point to a point by way of a third, broad where it sets out and sharp where it gets to. */
const taper = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, wide: number): string => {
  const off = (ax: number, ay: number, bx: number, by: number, by_: number) => { const far = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / far * by_, (bx - ax) / far * by_]; };
  const [ax, ay] = off(x0, y0, cx, cy, wide), [bx, by] = off(x0, y0, x1, y1, wide * 0.62);
  return `M${x0 + ax} ${y0 + ay}Q${cx + bx} ${cy + by} ${x1} ${y1}Q${cx - bx} ${cy - by} ${x0 - ax} ${y0 - ay}Z`;
};

/** Who blocks whom, who bet against whom, the pump's hose, and at whom an attack is aimed: lines that lie between things and follow them. `under`: behind the balloons. */
function Lines({ pairs, under }: { pairs: { from: string; to: string; kind: string }[]; under?: boolean }) {""")
r("""        const d = hose ? """,""" const cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + a.height * 0.12; // under the numbers of who strikes
        const d = pair.kind === 'aim' ? taper(x0, y0, cx, cy, x1, y1, a.width * 0.11) : hose ? """)
r("""  return <svg ref={own} className="fi-lines" aria-hidden>""","""  return <svg ref={own} className="fi-lines" data-under={under ? '' : undefined} aria-hidden>""")
r("""  for (const id of list(attack?.line)) {
    if (!Object.values(attack?.blocks ?? {}).includes(id)) pairs.push({ from: `thing:${id}`, to: `thing:${board.active === 'you' ? 'foe' : 'you'}`, kind: 'aim' });
  }
""","""  const aims = list(attack?.line).filter((id) => !Object.values(attack?.blocks ?? {}).includes(id)).map((id) => ({ from: `thing:${id}`, to: `thing:${board.active === 'you' ? 'foe' : 'you'}`, kind: 'aim' }));
""")
r("""      <Lines pairs={pairs} />
""","""      <Lines pairs={aims} under />
      <Lines pairs={pairs} />
""")
s=s.replace("""        const d = pair.kind""","""        const d = pair.kind""")
open(p,'w').write(s)
p='games/finance/finance.css'; s=open(p).read()
r(""".fi-lines path[data-kind=aim] { stroke: var(--ink-dark); stroke-width: calc(3 * var(--u)); stroke-dasharray: 1 9; opacity: .8; }""",""".fi-lines[data-under] { z-index: 3; } .fi-lines path[data-kind=aim] { fill: var(--ink-dark); stroke: none; filter: none; opacity: .42; animation: fi-there .22s; }""")
open(p,'w').write(s)
p='games/finance/layout.ts'; s=open(p).read()
r("""  const room = Math.min(box.w / Math.max(1, across), (phone ? 118 : 292) * u);""","""  const room = Math.min(box.w / Math.max(1, across), (phone ? (n > 2 ? 118 : 160) : 292) * u);""")
r("""* Math.min(1, room / ((phone ? 78 : 215) * u) + 0.12);""","""* (phone ? Math.max(Math.min(1, room / (78 * u) + 0.12), Math.min(1.45, room / (105 * u))) : Math.min(1, room / (215 * u) + 0.12)); // one or two on a phone have the street to themselves""")
open(p,'w').write(s)
p='games/finance/sound.ts'; s=open(p).read()
r("""      if (step.kind === 'send') return [{ voice: 'block' }]; // its rope is let out, and is taut again""","""      if (step.kind === 'send') return [{ voice: 'drum' }];""")
r("""  blocked: {""","""  // One steps forward to attack: the drum of the parade, a stroke for each.
  drum: { ms: 300, level: -9, ...often, draw: (s) => { for (const [at, k] of [[0, 0.45], [0.075, 1]]) { s.tone({ type: 'sine', freq: s.vary(172, 0.03), to: 92, at, dur: 0.15, hold: 0.02, peak: k, attack: 0.002 }); s.burst({ at, dur: 0.02, type: 'bandpass', freq: 1500, q: 0.8, peak: k * 0.6 }); s.grains({ at: at + 0.004, span: 0.11, count: 16, dur: [0.004, 0.012], freq: [1700, 4600], q: 1, db: [-24 + 20 * Math.log10(k), -11 + 20 * Math.log10(k)] }); } } },
  blocked: {""")
open(p,'w').write(s)
