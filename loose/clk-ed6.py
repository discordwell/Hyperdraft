def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('Machine.tsx',[
("""/** A part on a robot in play: one that can be moved, chosen or taken off is a thing of its own; the others only tell what they are. */
export function usePart(): MachineProps['part'] {
  const { bind, standing } = usePlay();
  return (id, box, inside) => {
    const now = standing(id);
    return now === null || now === 'no' ? <span {...box} ref={bind(`thing:${id}`)} data-look={id}>{inside}</span> : <Thing {...box} id={id}>{inside}</Thing>;""",
"""/** A part on a robot in play: one that can be moved, chosen or taken off is a thing of its own; the others only tell what they are. `fights`: its robot is out of its place, and the frame does not move the part after it. */
export function usePart(fights: boolean): MachineProps['part'] {
  const { bind, standing } = usePlay(), own = fights ? '' : undefined;
  return (id, box, inside) => {
    const now = standing(id);
    return now === null || now === 'no' ? <span {...box} ref={bind(`thing:${id}`)} data-look={id} data-own-way={own}>{inside}</span> : <Thing {...box} id={id} data-own-way={own}>{inside}</Thing>;"""),
])
edit('Floor.tsx',[
("  const part = usePart();\n","  const part = usePart(!!meets);\n"),
("""      for (const move of on.all) if (move && Number(move.currentTime) > on.lead + 40) move.currentTime = on.lead + 20; // the page was late, and the blow falls by the beat
""","""      for (const move of on.all) if (move && Number(move.currentTime) > on.lead + 40) move.currentTime = on.lead + struck!.clock.hits * 0.8; // the page was late, and the blow falls by the beat
"""),
("moves(el, inFront(Math.round(spot.y)), { duration: ends, delay: wait })","moves(el, inFront(Math.round(spot.y), over), { duration: ends, delay: wait })"),
("const fig = useRef<HTMLSpanElement>(null), u = (hall.phone ? 0.5 : 1) * hall.s, under =","const fig = useRef<HTMLSpanElement>(null), u = (hall.phone ? 0.5 : 1) * hall.s, over = beat?.kind === 'blow' ? OVER_ALL : OVER_FIGURES, under ="),
("moves(el, inFront(Math.round(spot.y)).map((f) => ({ ...f, zIndex: Number(f.zIndex) - 1 })), { duration: clock.ends });","moves(el, inFront(Math.round(spot.y), OVER_FIGURES - 12), { duration: clock.ends });"),
("export function RobotAt({","/** One that goes at a workshop goes before the numbers of all it passes; one that fights another, behind the other's. */\nconst OVER_ALL = 1880, OVER_FIGURES = 990;\n\nexport function RobotAt({"),
])
edit('strike.ts',[
("""export const inFront = (row: number): Keyframe[] => [{ zIndex: 990 }, { zIndex: 989, offset: 0.55 }, { zIndex: 980, offset: 0.9 }, { zIndex: row }];""",
"""export const inFront = (row: number, over: number): Keyframe[] => [{ zIndex: over }, { zIndex: over - 1, offset: 0.55 }, { zIndex: over - 10, offset: 0.9 }, { zIndex: row }];"""),
])
edit('layout.ts',[
("x: core.x - way * ((hall.phone ? 26 : 70) + wide * 0.32)","x: core.x - way * ((hall.phone ? 20 : 46) + wide * 0.32)"),
])
