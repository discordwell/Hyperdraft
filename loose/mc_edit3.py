p='beats.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
r("""  /** More of the same blow comes after it. */
  goesOn?: true;
}""","""  /** More of the same blow comes after it. */
  goesOn?: true;
  /** What reaches a player: the blow it comes from. */
  from?: Log;
}""")
r("""    if (is === 'hurt' && id === blow.at) blow.met = raw;
""","""    if (is === 'player' && !back && blow.at !== 'you') put(raw, { from: blow.raw as unknown as Log });
    if (is === 'hurt' && id === blow.at) blow.met = raw;
""")
r("""/** A blow has this part""","""/** The lane a blow comes down when it falls on the open base there, and its player stands somewhere else. */
function openBase(board: McBoard, { id = '', lane }: Log, who: Who): number | undefined {
  const n = lane ?? board.lanes.findIndex((l) => l.name === board.cards[id]?.lane);
  const { stands } = board[who];
  return n < 0 || stands === board.lanes[n].name || (stands === 'home' && n === 1) ? undefined : n; // at home they stand before the hills
}

/** A blow has this part""")
r("""  const { also, told, goesOn } = """,  """  const { also, told, goesOn, from } = """)
r("""      const from = board.cards[id]?.lane;
      const n = board.lanes.findIndex((l) => l.name === from);
      if (at === 'torch')""","""      const n = board.lanes.findIndex((l) => l.name === board.cards[id]?.lane);
      if (at === 'torch')""")
r("""      return { kind: 'strike', source: id, lasts: OWN[own ? 0 : 1], n: log.n, back: also?.n, targets: [at === 'you' ? figure(other(by)) : at === 'base' ? meets(board, by, Math.max(0, n)) : at] };
""","""      const met = at === 'you' ? figure(other(by)) : at === 'base' ? meets(board, by, Math.max(0, n)) : at;
      return { kind: 'strike', source: id, lasts: OWN[own ? 0 : 1], n: log.n, back: also?.n, targets: [met], into: at === 'base' && met === figure(other(by)) ? openBase(board, log, other(by)) : undefined };
""")
r("""targets: at === 'torch' ? [] : [met], set:""","""targets: at === 'torch' ? [] : [met], into: at === 'base' && met === figure(other(side)) ? openBase(board, log, other(side)) : undefined, set:""")
r("""    case 'player': return { kind: 'hurt', lasts, targets: [figure(side)], n: log.n, ...""","""    case 'player': return { kind: 'hurt', lasts, targets: [figure(side)], n: log.n, into: from && openBase(board, from, side), ...""")
open(p,'w').write(s)

p='scene/stage.ts'; s=open(p).read()
r("""`back`: what it is struck back with. */
  strike(id: string, targets: string[], n = 1, blow: Blow = 'slash', ms = 380, back = 0) {""","""`back`: what it is struck back with. `spot`: where the blow falls, if not on who is hurt by it. */
  strike(id: string, targets: string[], n = 1, blow: Blow = 'slash', ms = 380, back = 0, spot?: P3) {""")
r("""lasts: hits + HOLD + BACK, to: met?.a.at, from: by.let""","""lasts: hits + HOLD + BACK, to: spot ?? met?.a.at, from: by.let""")
r("""      const away = Math.hypot(met.a.at[0] - by.a.at[0], met.a.at[2] - by.a.at[2]) || 1;
      this.wayOf = [(met.a.at[0] - by.a.at[0]) / away, (met.a.at[2] - by.a.at[2]) / away];""","""      const at = spot ?? met.a.at;
      const away = Math.hypot(at[0] - by.a.at[0], at[2] - by.a.at[2]) || 1;
      this.wayOf = [(at[0] - by.a.at[0]) / away, (at[2] - by.a.at[2]) / away];""")
r("""      const to: P3 = [met.a.at[0], met.a.at[1] + met.a.up + 0.5, met.a.at[2] + 0.1];""","""      const to: P3 = spot ? [at[0], at[1] + 0.25, at[2]] : [at[0], at[1] + met.a.up + 0.5, at[2] + 0.1];""")
r("""      if (blow === 'slam') this.dust(met.a.at, t + hits, 0.8);""","""      if (blow === 'slam' || spot) this.dust(at, t + hits, spot ? 0.4 + force * 0.6 : 0.8);""")
open(p,'w').write(s)

p='World.tsx'; s=open(p).read()
r("""typeof beat.back === 'number' ? beat.back : 0);""","""typeof beat.back === 'number' ? beat.back : 0, typeof beat.into === 'number' ? places.square(beat.targets![0] === board?.you.id ? 'you' : 'foe', beat.into) : undefined);""")
r("""/** What reaches a player is felt: its heart jolts by the size of it, and on your side the edges of the world redden. */
function useFelt(own: RefObject<HTMLDivElement>) {
  const { table } = usePlay<McBoard>();
  const { beat, board } = table;
""","""/** What reaches a player is felt: the number flies up where it falls, on them or on their open base, their heart jolts by the size
 * of it, and on your side the edges of the world redden. */
function useFelt(own: RefObject<HTMLDivElement>, places: Places) {
  const { table, el } = usePlay<McBoard>();
  const { beat, board } = table;
  const told = useRef<McBoard | null>(null);
""")
r("""  useEffect(() => {
    const who = beat?.kind === 'hurt' && board ? SIDES.find((s) => board[s].id === beat.targets?.[0]) : undefined;
    if (!who ||""","""  useEffect(() => {
    const was = told.current;
    told.current = board;
    if (!beat || !was || !board || !own.current) return;
    for (const who of SIDES) {
      const by = board[who].health - was[who].health;
      if (!by) continue;
      const home = own.current.getBoundingClientRect(), stands = el(`thing:${board[who].id}`)?.getBoundingClientRect();
      const [x, y] = typeof beat.into === 'number' ? places.cam.project(places.square(who, beat.into)) : stands ? [stands.left + stands.width / 2 - home.left, stands.top + stands.height * 0.3 - home.top] : [0, 0];
      const says = document.createElement('span');
      Object.assign(says, { className: 't-float', textContent: `${by > 0 ? '+' : '−'}${Math.abs(by)}`, onanimationend: () => says.remove() });
      says.dataset.way = by > 0 ? 'good' : 'bad';
      Object.assign(says.style, { left: `${home.left + x}px`, top: `${home.top + y}px` });
      says.style.setProperty('--much', Math.min(1, Math.abs(by) / 6).toFixed(2));
      own.current.append(says);
    }
    // once for each beat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, board]);
  useEffect(() => {
    const who = beat?.kind === 'hurt' && board ? SIDES.find((s) => board[s].id === beat.targets?.[beat.back === undefined ? 0 : 1] || board[s].id === beat.targets?.[0]) : undefined;
    if (!who ||""")
r("const felt = useFelt(own);","const felt = useFelt(own, places);")
r("""className="mc-life-n" label=""","""className="mc-life-n" floats={false} label=""")
open(p,'w').write(s)
p='minecraft.css'; s=open(p).read()
s=s.replace("""(kit/motion.tsx) */""","""(kit/motion.tsx) */
.t-play:has(.mc):not(:has(.t-announce-card)) .t-line[data-sure]:not([data-quiet]) { display: none; } /* who strikes whom is seen: they go there */""",1)
open(p,'w').write(s)
