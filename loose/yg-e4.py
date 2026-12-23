def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('strike.ts',[("""of its beat; `lasts` is the beat's own. The one
 *  that ends the match takes its time. */
export function clockOf(beatMs: number, lasts = 1, last = false)""","""of its beat. The one that ends the
 *  match (`last`) takes its time. */
export function clockOf(beatMs: number, { lasts = 1, last }: { lasts?: number; last?: boolean })""")])
sub('Fight.tsx',[("{ what?: string; lasts?: number } | null, hits","{ what?: string; lasts?: number; last?: boolean } | null, hits"),("clockOf(table.beatMs, beat?.lasts).meets","clockOf(table.beatMs, beat ?? {}).meets")])
sub('Blow.tsx',[("last = board[other].life <= (beat!.to_target ?? 0) || board[side].life <= (beat!.to_attacker ?? 0), { whole, meets } = clockOf(table.beatMs, beat!.lasts, last)","{ whole, meets } = clockOf(table.beatMs, beat!)"),
("const hard = last ? 1","const hard = beat!.last ? 1"),("to_target?: number; lasts?: number } | null","to_target?: number; lasts?: number; last?: boolean } | null")])
t=open('beat.ts').read()
i=t.index("      const lasts = b.what === 'attack'"); j=t.index("\n",i)
t=t[:i]+"""      const last = b.what === 'clash' && all.slice(at).some((o) => o.what === 'hurt' && board[o.who ?? 'you'].life <= o.n!);
      const lasts = b.what === 'attack' ? (step.by === 'you' && next === 'clash' ? OWN : 1) : (next === 'destroy' ? STRIKES : 1) * (last ? LAST : 1);"""+t[j:]
a=t.index("/** Whether a life is gone with"); b=t.index("export function beat(sent"); t=t[:a]+t[b:]
k=t.index("      }, { lasts });"); t=t.replace("      }, { lasts });","      }, { lasts, ...(last ? { last } : {}) });")
open('beat.ts','w').write(t)
