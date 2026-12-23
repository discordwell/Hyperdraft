import re
D='~/wt/mend2-kindling/frontend/src/table/games/kindling/'
def sub(f, pairs):
    s=open(D+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(D+f,'w').write(s)

# ---- acts.ts
s=open(D+'acts.ts').read()
s=s.replace("""const pose = (x: number, y: number, turn = 0, wide = 1, tall = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${wide.toFixed(3)}, ${tall.toFixed(3)})`;
const REST = pose(0, 0);
""","""type Pose = (x: number, y: number, turn?: number, wide?: number, tall?: number) => string;
const pose: Pose = (x, y, turn = 0, wide = 1, tall = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${wide.toFixed(3)}, ${tall.toFixed(3)})`;
const REST = pose(0, 0);

/** Who stands behind the table: so wide, with so much of it under the table's edge, in px. */
export interface Deep {
  w: number;
  deep: number;
}
/** Behind the table nobody jumps or tips over so far that one sees where the figure ends: it leans from its foot, slowly, for it is large. */
const rooted = ({ w, deep }: Deep): Pose => (x, y, turn = 0, wide = 1, tall = 1) => {
  const up = Math.min(-y * 0.3, deep * 0.4), most = (Math.asin(Math.min(1, (deep * 0.9 - Math.max(0, up)) / (w * 0.5 * Math.max(1, Math.abs(wide))))) * 180) / Math.PI;
  return pose(x, -up, Math.max(-most, Math.min(most, turn * 0.7)), wide, tall);
};
const poseOf = (behind?: Deep): Pose => (behind ? rooted(behind) : pose);
""")
s=s.replace("""/** `dx`, `dy`: the way to whoever is struck; `h`: how tall the one that strikes is; `d`: 1 when it goes to the right. */
function swingOf(motion: Motion, dx: number, dy: number, h: number, d: number): Swing {
""","""/** `dx`, `dy`: the way to whoever is struck; `h`: how tall the one that strikes is; `d`: 1 when it goes to the right. */
function swingOf(motion: Motion, dx: number, dy: number, h: number, d: number, pose: Pose): Swing {
""")
s=s.replace("lands: number, f: number): { frames","lands: number, f: number, behind?: Deep): { frames")
s=s.replace("next: number, f: number): { frames","next: number, f: number, behind?: Deep): { frames")
assert s.count("swingOf(motion, dx, dy, h, d);")==2
s=s.replace("swingOf(motion, dx, dy, h, d);","swingOf(motion, dx, dy, h, d, poseOf(behind));")
s=s.replace("at(next * 0.62, pose(dx * 0.12,","at(next * 0.62, poseOf(behind)(dx * 0.12,")
s=s.replace("""export const thrown = (d: number, h: number, f: number) => pose(""","""export const thrown = (d: number, h: number, f: number, behind?: Deep) => poseOf(behind)(""")
s=s.replace("export function givesWay(d: number, h: number, f: number, stays: boolean)","export function givesWay(d: number, h: number, f: number, stays: boolean, behind?: Deep)")
s=s.replace("const away = thrown(d, h, f), stand","const away = thrown(d, h, f, behind), stand")
open(D+'acts.ts','w').write(s)

# ---- Kin.tsx
sub('Kin.tsx',[
("""  const cut = vast ? h * 0.1 : 0; // the vast stand behind the table, and its edge hides their feet
""","""  const cut = vast ? h * 0.1 : 0; // the vast stand behind the table: what is under its edge is not seen, however they lean
"""),
("""  const body = (
    <Thing""","""  const figure = (
    <span className="kin-body" style={vast ? { height: u(h), top: 0 } : { height: '100%', bottom: 0 }}>
      <span className="kin-paper" data-turned={turned(c.form, half.faces) ? '' : undefined}>
        <span className="kin-cut"><Picture src={paper(c.form)} />
          <i style={{ '--lit': last ? COLOURS[last] : '#ffe2a0', WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` } as CSSProperties} />
          {falls && <span className="kin-torn" style={{ WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` }}><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d={TORN} /></svg></span>}
        </span>
      </span>
    </span>
  );
  const body = (
    <Thing"""),
("""      <span className="kin-body" style={vast ? { height: u(h), top: 0, clipPath: `inset(-20% -20% ${u(cut)} -20%)` } : { height: '100%', bottom: 0 }}>
        <span className="kin-paper" data-turned={turned(c.form, half.faces) ? '' : undefined}>
          <span className="kin-cut"><Picture src={paper(c.form)} />
          <i style={{ '--lit': last ? COLOURS[last] : '#ffe2a0', WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` } as CSSProperties} />
            {falls && <span className="kin-torn" style={{ WebkitMaskImage: `url(${paper(c.form)})`, maskImage: `url(${paper(c.form)})` }}><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden><path d={TORN} /></svg></span>}
          </span>
        </span>
      </span>
""","""      {vast ? <span className="kin-behind" style={{ height: u(h - cut) }}>{figure}</span> : figure}
"""),
])
# ---- Table.tsx
sub('Table.tsx',[
("""      <span className="kin-ring" data-who={who} style={{ ...at(plan, half.front), ...ring(plan.ring.front) }} />
""","""      <span className="kin-ring" data-who={who} data-behind={board.cards[side.front ?? '']?.size === 'vast' ? '' : undefined} style={{ ...at(plan, half.front), ...ring(plan.ring.front) }} />
"""),
])
