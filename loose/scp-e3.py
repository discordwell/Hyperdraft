import re
p='scp.css'; s=open(p).read()
def sub(a,b,n=1):
    global s
    assert a in s, a[:90]
    s=s.replace(a,b,n)
sub(".scp-leaves { position: absolute; inset: 0; z-index: 2; }", ".scp-leaves { position: absolute; inset: 0; z-index: 2; perspective: calc(1500 * var(--u)); perspective-origin: 50% 45%; }")
sub("height: 100%; overflow: clip; transition: translate .5s cubic-bezier(.7, 0, .25, 1); }", "height: 100%; overflow: clip; background: linear-gradient(90deg, #3a4644, #5d6e69 42%, #44514d); transition: translate .5s cubic-bezier(.7, 0, .25, 1); }")
sub(".scp-leaf-l { left: 0; box-shadow", ".scp-leaf-l { --side: 1; left: 0; transform-origin: 0 50%; box-shadow")
sub(".scp-leaf-r { left: 50%; }", ".scp-leaf-r { --side: -1; left: 50%; transform-origin: 100% 50%; }")
# slam: fast, meets after SLAM_MS, a hair back
sub(".scp-leaves[data-slam] .scp-leaf { transition: translate .26s cubic-bezier(.6, 0, 1, .5); }\n.scp-doorway:has([data-slam]) { animation: scp-shake .3s .26s; }",
""".scp-leaves[data-slam] .scp-leaf { transition: translate .19s cubic-bezier(.6, 0, 1, .6); animation: scp-meets .26s .19s; } /* `SLAM_MS` */
.scp-sparks { position: absolute; inset: 0; pointer-events: none; }
.scp-sparks::before { content: ''; position: absolute; inset: -4% 0; left: 50%; width: calc(70 * var(--u)); translate: -50% 0; background: radial-gradient(closest-side, rgb(255 240 205 / .9), rgb(255 190 110 / .35) 45%, transparent); animation: scp-spent .34s .19s both; }
.scp-sparks i { position: absolute; left: 50%; top: calc(var(--y) * 1%); width: calc(15 * var(--u)); height: calc(3.4 * var(--u)); border-radius: 50%; background: #fff0c0; opacity: 0; animation: scp-spark .36s calc(.19s + var(--i) * 6ms) cubic-bezier(.1, .7, .4, 1); }
@keyframes scp-meets { 0% { transform: none; } 22% { transform: translateX(calc(var(--side) * -2.2%)); } 60% { transform: none; } 78% { transform: translateX(calc(var(--side) * -.6%)); } }
@keyframes scp-spent { 0% { opacity: 0; } 12%, 30% { opacity: 1; } 100% { opacity: 0; } }
@keyframes scp-spark { 0% { opacity: 1; transform: rotate(var(--a)) translateX(0); } 60% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--a)) translateX(calc(170 * var(--u))) scaleX(.3); } }""")
a=s.index("/* ---- each of them gets past a door"); b=s.index("@keyframes scp-blow-in")
blk=s[a:b]
blk=blk.replace(".scp-scene[data-act] .scp-leaf { transition: translate .4s .62s cubic-bezier(.6, 0, .25, 1), rotate .4s .62s; }\n",
"""/* the lock gives, a hair of light, then the halves go (`--gives`, `--k`: `tempo.ts`) */
.scp-scene[data-act] .scp-leaves[data-open] .scp-leaf { translate: none; transition: none; animation: scp-parts calc(.6s * var(--k)) var(--gives) both; }
""")
blk=re.sub(r":is\(\[data-act=venn\], \[data-act=kane\]\) \.scp-leaves\[data-open\] \.scp-leaf-l .*\n:is.*\n",
""".scp-scene:is([data-act=venn], [data-act=kane], [data-act=helix]) .scp-leaves[data-open] .scp-leaf { animation-name: scp-bursts; }
""",blk)
blk=blk.replace(".scp-scene[data-act=helix] .scp-leaf { transition: translate .16s .42s cubic-bezier(0, .7, .3, 1); }\n.scp-scene[data-act=helix] .scp-doorway { animation: scp-shake .3s .42s; }\n","")
# scale every literal time by --k
def times(m):
    t=m.group(0); return f"calc({t} * var(--k))"
out=[]
for line in blk.split("\n"):
    if "animation" in line and "--gives" not in line and "scp-bursts" not in line:
        # only the times outside calc()
        def body(m):
            v=m.group(2)
            v=re.sub(r"calc\((\.\d+s) \+ var\(--i\) \* (\.\d+s)\)", r"calc((\1 + var(--i) * \2) * var(--k))", v)
            v=re.sub(r"(?<![\w(.*+ -])(?<!\()(\d*\.\d+s)(?= )", lambda t: t.group(0), v)
            v=re.sub(r"(^|(?<= ))(\d*\.\d+s)(?= )(?! \+)", lambda t: f"calc({t.group(2)} * var(--k))", v)
            return m.group(1)+v
        line=re.sub(r"(animation: )([^;}]*)", body, line)
    out.append(line)
blk="\n".join(out)
blk=blk.replace("scp-draw calc((.18s + var(--i) * .035s) * var(--k))","scp-draw calc((.18s + var(--i) * .035s) * var(--k))")
print(blk)
blk+="""/* what comes out of the doorway when the door gives way: light through the seam, then iron and dust, away from the blow */
.scp-burst { position: absolute; z-index: 1; pointer-events: none; }
.scp-burst > * { position: absolute; opacity: 0; }
.scp-seam { left: 50%; top: 0; bottom: 0; width: calc(16 * var(--u)); translate: -50% 0; background: linear-gradient(90deg, transparent, #ffc4b4 30%, #fff8ee 50%, #ffc4b4 70%, transparent); animation: scp-seam calc(.6s * var(--k)) var(--gives) both; }
.scp-glare { inset: -34% -60%; background: radial-gradient(closest-side, rgb(255 244 232 / .95), rgb(255 150 140 / .5) 34%, rgb(255 80 110 / .16) 64%, transparent); animation: scp-glare calc(.62s * var(--k)) var(--gives) both; }
.scp-iron { left: 50%; top: calc(var(--y) * 1%); width: calc(var(--w) * var(--u)); aspect-ratio: 1.5; margin-left: calc(var(--w) * var(--u) / -2); background: linear-gradient(120deg, #a9b7b0, #55635e 45%, #242c2a); animation: scp-iron calc(.72s * var(--k)) calc(var(--gives) + 50ms * var(--k)) both; }
.scp-dust { left: calc(var(--x) * 1%); top: calc(var(--y) * 1%); width: calc(var(--w) * var(--u)); aspect-ratio: 1.3; margin: calc(var(--w) * var(--u) / -2.6) 0 0 calc(var(--w) * var(--u) / -2); background: radial-gradient(closest-side, rgb(226 214 198 / .62), rgb(190 178 166 / .3) 50%, transparent); animation: scp-dust calc(1s * var(--k)) calc(var(--gives) + (40ms + var(--i) * 26ms) * var(--k)) both; }
@keyframes scp-parts { 0% { transform: none; animation-timing-function: cubic-bezier(0, .7, .4, 1); } 12%, 28% { transform: translateX(calc(var(--side) * -4%)); animation-timing-function: cubic-bezier(.6, 0, .25, 1); } 100% { transform: translateX(calc(var(--side) * -86%)); } }
@keyframes scp-bursts { 0% { transform: none; } 4%, 14% { transform: rotateY(calc(var(--side) * 10deg)); animation-timing-function: cubic-bezier(.3, .1, .7, .9); } 42% { transform: rotateY(calc(var(--side) * 84deg)); } 60% { transform: rotateY(calc(var(--side) * 68deg)); } 78% { transform: rotateY(calc(var(--side) * 80deg)); } 100% { transform: rotateY(calc(var(--side) * 76deg)); } }
@keyframes scp-seam { 0% { opacity: 0; transform: scale(.2, .9); } 5% { opacity: 1; transform: none; } 30% { opacity: 1; } 60%, 100% { opacity: 0; transform: scaleX(9); } }
@keyframes scp-glare { 0% { opacity: 0; transform: scale(.5); } 6%, 16% { opacity: 1; transform: scale(.8); } 100% { opacity: 0; transform: scale(1.25); } }
@keyframes scp-iron { 0% { opacity: 1; transform: none; animation-timing-function: cubic-bezier(.1, .7, .5, 1); } 45% { opacity: 1; transform: translate(calc(var(--dx) * var(--u)), calc(var(--dy) * var(--u))) rotate(calc(var(--r) * .6deg)); animation-timing-function: cubic-bezier(.5, 0, .9, .6); } 90% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(var(--dx) * 1.5 * var(--u)), calc((var(--dy) + 420) * var(--u))) rotate(calc(var(--r) * 1deg)); } }
@keyframes scp-dust { 0% { opacity: 0; transform: scale(.25); animation-timing-function: cubic-bezier(.1, .7, .4, 1); } 22% { opacity: 1; } 100% { opacity: 0; transform: translateY(-14%) scale(1.5); } }
"""
s=s[:a]+blk+s[b:]
# payments in chalk
s=s.replace(".scp-ours small { margin-left:", """.scp-ours > span, .scp-guards > .scp-money { position: relative; }
.scp-lost { position: absolute; left: 62%; bottom: 74%; color: #ffb35c; font-size: .52em; line-height: 1; white-space: nowrap; text-shadow: 0 1px 4px rgb(0 0 0 / .6); pointer-events: none; animation: scp-lost 1.3s both; }
.scp-lost[data-more] { color: #a6f0c0; }
@keyframes scp-lost { 0% { opacity: 0; transform: translateY(60%) scale(.6); } 9% { opacity: 1; transform: translateY(-8%) scale(1.18); } 18%, 68% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-36%); } }
.scp-ours small { margin-left:""",1)
# they come in on foot
s=s.replace(".scp-figure[data-main] { left:", """.scp-figure { animation: scp-enters .46s calc(var(--i) * 50ms) backwards; }
@keyframes scp-enters { 0% { opacity: 0; transform: translate(calc(-190 * var(--u)), 0); } 25% { transform: translate(calc(-128 * var(--u)), calc(-9 * var(--u))); } 50% { opacity: 1; transform: translate(calc(-66 * var(--u)), 0); } 75% { transform: translate(calc(-22 * var(--u)), calc(-7 * var(--u))); } }
.scp-figure[data-main] { left:""",1)
open(p,'w').write(s)

p='Blow.tsx'; s=open(p).read()
s=s.replace("import type { CSSProperties, ReactNode } from 'react';","import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';\nimport { say } from '../../audio';\nimport { still } from '../../kit/motion';\nimport { givesTo, shake } from './tempo';")
i=s.index("export function Blow(")
s=s[:i]+"""/** What is heard of it: the voices of `sound.ts`, each at its moment in ms. */
const HEARD: Record<string, [voice: string, ms: number][]> = {
  sato: [['dial', 0], ['latch', 600]],
  venn: [['pry', 130], ['breaks', 510]],
  kane: [['pry', 130], ['breaks', 510]],
  helix: [['breaks', 430], ['falls-in', 560]],
  cross: [['shots', 190], ['latch', 600]],
  noname: [['snuff', 230], ['latch', 600]],
  lucid: [['hush', 60], ['latch', 600]],
  defector: [['pass', 240], ['latch', 600]],
  redline: [['rite', 40]],
  king: [['shots', 200], ['body', 610], ['latch', 600]],
};
export function Blow({ act, k }: { act: string; k: number }) {
  return <svg className="scp-blow" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden>{DRAWN[act] ?? DRAWN.helix}</svg>;
}

/** Pieces of the lock and the frame: how high on the seam, how large, which way and how far they turn. */
const IRON: [y: number, w: number, dx: number, dy: number, r: number][] = [
  [46, 58, -210, -70, -260], [52, 44, 240, -110, 310], [40, 34, -330, -20, 420], [58, 50, 330, 20, -330], [49, 26, 120, -210, 520], [44, 24, -110, -240, -480], [66, 36, -260, 60, 280], [70, 30, 200, 80, -400],
];
const SHAPES = ['polygon(0 20%, 60% 0, 100% 45%, 40% 100%)', 'polygon(10% 0, 100% 30%, 70% 100%, 0 70%)', 'polygon(0 0, 100% 60%, 20% 100%)'];
const DUST: [x: number, y: number, w: number][] = [[50, 96, 420], [14, 92, 300], [88, 90, 320], [40, 40, 300], [66, 58, 260]];

/** What comes out of the doorway when the door gives way, and what is heard: all of it on the moment the picture has it (`givesTo`). */
export function Burst({ act, k, style }: { act: string; k: number; style: CSSProperties }) {
  const own = useRef<HTMLDivElement>(null), [ms, weight] = givesTo(act);
  useEffect(() => {
    const quiet = still();
    for (const [voice, at] of HEARD[act] ?? [['latch', 600]]) say(voice, { after: quiet ? 0 : (at * k) / 1000 });
    shake(own.current, weight, ms * k);
  }, []);
  return (
    <div ref={own} className="scp-burst" style={style} aria-hidden>
      {act !== 'redline' && <i className="scp-seam" />}
      {weight >= 1 && <i className="scp-glare" />}
      {weight >= 1 && DUST.map(([x, y, w], i) => <i key={i} className="scp-dust" style={{ '--x': x, '--y': y, '--w': w, '--i': i } as CSSProperties} />)}
      {weight >= 1 && IRON.slice(0, weight > 1.3 ? 8 : 6).map(([y, w, dx, dy, r], i) => <i key={i} className="scp-iron" style={{ '--y': y, '--w': w, '--dx': dx * weight, '--dy': dy, '--r': r, clipPath: SHAPES[i % 3] } as CSSProperties} />)}
    </div>
  );
}
"""
s=s.replace("export function Blow({ act, k }: { act: string; k: number }) {","export function Blow({ act }: { act: string }) {")
open(p,'w').write(s)

p='Corridor.tsx'; s=open(p).read()
s=s.replace("import { Blow } from './Blow';","import { Blow, Burst } from './Blow';")
s=s.replace("{act && <Blow act={act} way={beat!.kind as 'break' | 'way'} door={door?.door} strength={door?.strength ?? 4} k={k} />}\n        </div>","{act && <Blow act={act} />}\n        </div>\n        {act && <Burst key={`${run.place} ${run.at} ${act}`} act={act} k={k} style={box(doorway(s))} />}")
open(p,'w').write(s)
