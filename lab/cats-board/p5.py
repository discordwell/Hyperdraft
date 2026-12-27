import os,re
B=os.path.expanduser('~/wt/cats/')
def edit(f,pairs):
    t=open(B+f).read()
    for a,b in pairs:
        assert t.count(a)>=1,(f,a[:80]); t=t.replace(a,b)
    open(B+f,'w').write(t)
G='frontend/src/table/games/cats/'
edit(G+'bake.ts',[
('''const soon: Order[] = []; // somebody looks at the place where it goes
const later: Order[] = []; // what will be wanted
''','''/** What is painted first: what the eye goes to, the rest of what is on the screen, and what will be wanted. */
export const FIRST = 0, SHOWN = 1, LATER = 2;
const queues: Order[][] = [[], [], []];
'''),
('''  while (soon.length || later.length) {''','''  for (let queue; (queue = queues.find((q) => q.length)); ) {'''),
('''(soon.shift() ?? later.shift())!''','''queue.shift()!'''),
('''/** The picture, or null when it could not be painted. `idly`: nobody waits for it, so it comes after what is waited for. */
export function bake(job: Job, idly = false): Promise<Baked | null> {''','''/** The picture, or null when it could not be painted. */
export function bake(job: Job, rank: number = SHOWN): Promise<Baked | null> {'''),
('''    const at = idly ? -1 : later.findIndex((o) => o.key === key);
    if (at >= 0) soon.push(...later.splice(at, 1));
    return there;''','''    for (const lower of queues.slice(rank + 1)) {
      const at = lower.findIndex((o) => o.key === key);
      if (at >= 0) queues[rank].push(...lower.splice(at, 1));
    }
    return there;'''),
('''(idly ? later : soon).push({ key, job, done });''','''queues[rank].push({ key, job, done });'''),
('''export function useBaked<J extends Job>(job: J): Hung<J> | null {''','''export function useBaked<J extends Job>(job: J, rank?: number): Hung<J> | null {'''),
('''void bake(job).then((out) => live && out''','''void bake(job, rank).then((out) => live && out'''),
])
edit(G+'Drawn.tsx',[
("import { useBaked, type Job } from './bake';","import { FIRST, useBaked, type Job } from './bake';"),
("export function Painted({ job, className, style }: { job: Job; className?: string; style?: CSSProperties }) {\n  return <Sheet of={useBaked(job)?.out.body}","export function Painted({ job, rank, className, style }: { job: Job; rank?: number; className?: string; style?: CSSProperties }) {\n  return <Sheet of={useBaked(job, rank)?.out.body}"),
("useBaked(catJob(k, pose, u, mood)), baked","useBaked(catJob(k, pose, u, mood), live === 2 ? FIRST : undefined), baked"),
])
edit(G+'Board.tsx',[
("import { bake } from './bake';","import { FIRST, LATER, bake } from './bake';"),
("<Painted job={{ what: 'room', at, px }}","<Painted rank={FIRST} job={{ what: 'room', at, px }}"),
("<Painted job={{ what: 'lap', at, px }}","<Painted rank={FIRST} job={{ what: 'lap', at, px }}"),
(", true);",", LATER);"),
("data-phase={board.phase}","data-phase={board.phase} data-staked={board.phase === 'answer' && board.trick?.place ? '' : undefined}"),
])
edit(G+'layout.ts',[("ears: { x: X(633), y: 302, w: 660, u: 0.52 }","ears: { x: X(633), y: 298, w: 700, u: 0.56 }")])
edit(G+'cats.css',[
('''.cats-place::after { display: none; }
''','''.cats-place::after { content: ''; position: absolute; inset: 1%; border-radius: 46%; border: calc(4px * var(--k)) dashed #fffbe6; opacity: 0; transition: opacity .18s; box-shadow: none !important; pointer-events: none; filter: drop-shadow(0 1px 2px rgb(60 20 60 / .55)); }
.cats[data-phone] .cats-place::after { border-width: 2.5px; }
.cats-place[data-lit]::after { opacity: .55; }
.cats-place:is([data-stake], [data-over], [data-aimed], [data-struck])::after { opacity: 1; }
'''),
('''.cats-place[data-stake]::before { opacity: .5; }
''','''.cats-place[data-stake]::before { opacity: .55; }
.cats[data-staked] .cats-place:not([data-stake])::before { opacity: .5; background: radial-gradient(closest-side, rgb(35 15 60 / .75), rgb(35 15 60 / .45) 60%, transparent); }
'''),
])
p=os.path.expanduser('~/lab/cats-board/look.mjs'); t=open(p).read()
t=t.replace("const { page, shot, problems, close } = await open","const { page, context, shot, problems, close } = await open")
t=t.replace("const film = async","""const slow = Number(o.slow ?? 8), cdp = await context.newCDPSession(page);
const slower = async () => { await page.evaluate((k) => { const was = window.setTimeout; window.setTimeout = (f, ms, ...a) => was(f, ms > 60 ? ms * k : ms, ...a); }, slow); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / slow }); };
const film = async""")
t=t.replace("if (o.go) { await page.mouse.up();","if (o.go) { await slower(); await page.mouse.up();").replace("if (o.go) { await page.touchscreen.tap(t.x, t.y);","if (o.go) { await slower(); await page.touchscreen.tap(t.x, t.y);")
open(p,'w').write(t)
