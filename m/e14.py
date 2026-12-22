def edit(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
s=open('layout.ts').read()
i=s.index("/** The banners of a fight, one for each attacker. */"); j=s.index("/** Blossoms on a crown")
s=s[:i]+"""/** The banners of a fight, one for each attacker, given how many block it: with several it is wider. */
export function banners(l: Layout, blockers: number[]): { x: number; w: number }[] {
  const share = blockers.map((n) => 1 + 0.6 * Math.max(0, n - 1)), all = share.reduce((sum, s) => sum + s, 0) || 1;
  const span = Math.min(l.lane.to - l.lane.from, blockers.length * l.lane.most);
  let x = (l.lane.from + l.lane.to) / 2 - span / 2;
  return share.map((s) => {
    const w = (span * s) / all, at = x + w / 2;
    x += w;
    return { x: at, w: w - (l.phone ? 6 : Math.min(26, w * 0.14)) };
  });
}

"""+s[j:]
open('layout.ts','w').write(s)
edit('Board.tsx',("b = banners(l, lanes.length);","b = banners(l, lanes.map((lane) => lane.blockers.length));"),("const b = banners(l, fight.lanes.length),","const b = banners(l, fight.lanes.map((lane) => lane.blockers.length)),"))
