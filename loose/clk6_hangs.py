def edit(p,subs):
    s=open(p).read()
    for a,b in subs:
        assert s.count(a)==1,(p,s.count(a),a[:80]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('types.ts',[("""/** It was built this turn and still hangs on the crane's chains: it goes nowhere before your next one. */
export const hangs = (robot: Robot): boolean => !!robot.built_this_turn && !robot.ready && !robot.may_attack && !robot.sent;
""","")])
edit('Machine.tsx',[("""export function Chains({ spots }: { spots: { x: number; top: number; bottom: number }[] }): ReactNode {
  return spots.map(({ x, top, bottom }, i) => <i key={i} className="clk-chain" style={{ left: x, top, height: Math.max(0, bottom - top) }} />);
}

""","")])
edit('clankers.css',[(".clk-chains { position: absolute; inset: 0; z-index: 7; pointer-events: none; }\n",""),("[data-tired], [data-hangs], [data-ghost]","[data-tired], [data-ghost]"),
(".clk-if { position: absolute; bottom: 1.7em; left: 0; z-index: 2; translate: -50% 0; line-height: 1; }",".clk-if { position: absolute; bottom: 2.72em; right: -2.8em; z-index: 2; line-height: 1; } /* over the ring it speaks of, and as far out */\n.clk-core[data-side=foe] .clk-if { right: auto; left: -2.8em; }\n.clk-core .clk-will[data-gone].t-then { scale: 1.08; } /* whole, at the edge of the hall */")])
edit('Floor.tsx',[("import { Chains, Cutout,","import { Cutout,"),("import { bulkOf, hangs as hangsNow, isDead","import { bulkOf, isDead"),
("""  // Hung up in the crane's chains, it is taken by them. (What it feels when something lands is in Smash.tsx.)
  const hung = !!robot && hangsNow(robot), stood = useRef(false), came = table.step?.source === id;
  useLayoutEffect(() => {
    const was = stood.current;
    stood.current = true;
    if (!was && came && hung && !ghost && !still()) fig.current?.animate?.([{ translate: '0 0' }, { translate: `0 ${9 * u}px` }, { translate: `0 ${-5 * u}px` }, { translate: `0 ${2 * u}px` }, { translate: '0 0' }], { duration: 620, delay: 200, easing: 'ease-in-out' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
""",""),
("robot && !ghost && !hung && far >","robot && !ghost && far >"),("!!robot.held_by) && !hung && !robot.sent","!!robot.held_by) && !robot.sent"),
("""  const hangs = hung;
  const lift = hangs ? h * 0.1 : 0;
""",""),(" data-hangs={hangs ? '' : undefined}",""),("top: px(spot.y - lift) - box.h","top: px(spot.y) - box.h"),
("""      {hangs && !ghost && <span className="clk-chains"><Chains spots={[-0.2, 0.2].map((d) => ({ x: box.w * (0.5 + d), top: px(hall.girder) - (px(spot.y - lift) - box.h), bottom: box.h * 0.22 }))} /></span>}
""",""),("top: box.h + px(lift) - px(phone ? 3 : 6)","top: box.h - px(phone ? 3 : 6)"),("off={hangs || tired}","off={tired}")])
edit('Smash.tsx',[("import { bulkOf, hangs, isDead","import { bulkOf, isDead"),
("""    // Whatever stands on its own feet now and did not before has come down on them.""","""    // Whoever is new has come down on his feet."""),
("""        const now = board.cards[one] as Robot, there = places.get(one), old = was[who].robots.includes(one);
        if (!there || (old && (hangs(now) || !hangs(was.cards[one] as Robot)))) return;
""","""        const now = board.cards[one] as Robot, there = places.get(one);
        if (!there || was[who].robots.includes(one)) return;
"""),("""          if (hangs(now)) return void say('chain', { after: after_, gain: -2, pan: pan(there.x), theirs });
""",""),("""        if (old) lands(LET_DOWN);
        else if (step.source""","""        if (step.source"""),
("""/** Seconds until one that is let off its chains stands on its feet. */
const LET_DOWN = 0.17;
""","")])
