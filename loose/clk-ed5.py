def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('beat.ts',[
("export interface SetsOut { wait: number; lead: number }","export interface SetsOut { wait: number; lead: number; /** How long its own beat will have. */ takes: number }"),
("out.set(id, { wait, lead: begins - wait });","out.set(id, { wait, lead: begins - wait, takes });"),
])
edit('Floor.tsx',[
("import type { SetsOut } from './beat';\n",""),
("import { styleOf } from './beat';","import { clockOf, styleOf, type SetsOut } from './beat';"),
])
edit('Board.tsx',[
("import { isBlow, timesOf, type Blow, type Clock as Times } from './beat';","import { isBlow, setsOut, styleOf, timesOf, type Blow, type Clock as Times } from './beat';"),
("import { hallFor, homeward, placesOf, sending, settingOut, sizeOf, yardOf, type Hall, type Spot } from './layout';","import { grownSpot, hallFor, homeward, meets, placesOf, sending, settingOut, sizeOf, yardOf, type Hall, type Meets, type Spot } from './layout';"),
("import { Smash } from './Smash';","import { Smash } from './Smash';\nimport { isShot } from './strike';"),
("""  // Who strikes in this beat, and from there to whom.
  const strikesAt = (id: string) => {
    const from = places.get(id), at = struck?.beat.targets?.[0];
    if (!struck?.blow || struck.beat.source !== id || !from || !at) return null;
    const spot = places.get(at), side = at === board.you.core ? 'you' : 'foe';
    const to = spot ? { x: spot.x, y: spot.y, wide: sizeOf(board.cards[at], spot).w } : { ...cores[side], wide: hall.phone ? 100 : 236 };
    return { x: to.x - from.x, y: to.y - from.y, wide: to.wide };
  };
""",""),
("""  const last = useRef({ board, places });
""","""  // Who strikes in this beat and who stands in the way, at the contact; and those of a crowd who are on their way meanwhile. As it stood when the beat began.
  const { met, sets: setting } = useMemo(() => {
    const out = new Map<string, Meets>(), b = struck?.blow ? struck.beat : null, at = b?.targets?.[0], sets_ = b && at ? setsOut(b, table.beatMs, Math.max(0.6, Math.min(1, (table.pace || 1300) / 1300))) : null;
    if (b?.source && at) for (const id of [b.source, ...(sets_?.keys() ?? [])]) for (const [who, one] of meets(hall, board, places, cores, id, at, isShot(styleOf(board, id)))) out.set(who, one);
    return { met: out, sets: sets_ };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [struck, hall]);
  const last = useRef({ board, places });
"""),
("struck={struck} goes={strikesAt(id)} home={home?.get(id)} />","struck={struck} meets={met.get(id)} sets={setting?.get(id)} home={home?.get(id)} />"),
("torn={struck ? tornFrom(id, last.current) : null}","torn={struck ? tornFrom(id, last.current, met) : null}"),
("function tornFrom(id: string, { board, places }: { board: Clankers; places: Map<string, Spot> }): Torn | null {","function tornFrom(id: string, { board, places }: { board: Clankers; places: Map<string, Spot> }, met: ReadonlyMap<string, Meets>): Torn | null {"),
("""spot = robotId && places.get(robotId);
    if (!robotId || !spot) continue;
""","""home = robotId && places.get(robotId);
    if (!robotId || !home) continue;
    const spot = grownSpot(home, met.get(robotId)); // in a fight, from where it fights
"""),
("<Smash board={board} hall={hall} places={places} cores={cores} struck={struck} />","<Smash board={board} hall={hall} places={places} cores={cores} struck={struck} met={met} />"),
])
edit('Smash.tsx',[
("import { across, sizeOf, type Hall, type Spot } from './layout';","import { across, grownFor, grownSpot, sizeOf, type Hall, type Meets, type Spot } from './layout';"),
("export function Smash({ board, hall, places, cores, struck }: { board: Clankers; hall: Hall; places: Map<string, Spot>; cores: CoreSpot; struck: Struck | null }) {","export function Smash({ board, hall, places, cores, struck, met }: { board: Clankers; hall: Hall; places: Map<string, Spot>; cores: CoreSpot; struck: Struck | null; /** Where those who strike and are struck are at the contact. */ met: ReadonlyMap<string, Meets> }) {"),
("    const spotOf = (id: string | null | undefined) => (id ? stood.get(id) : undefined);\n","""    // Who fights is where the two meet, and as large as there; who only throws something is large where it stands.
    const spotOf = (id: string | null | undefined) => {
      const spot = id ? stood.get(id) : undefined;
      return spot && grownSpot(spot, met.get(id!) ?? (id === b.thrown ? { x: spot.x, y: spot.y, grown: grownFor(hall, was.cards[id!], spot) } : undefined));
    };
"""),
("const spot = stood.get(id), robot = was.cards[id] as Robot | undefined, side = sideOf(was, id), cut = robot && cutOf(robot);","const spot = spotOf(id), robot = was.cards[id] as Robot | undefined, side = sideOf(was, id), cut = robot && cutOf(robot);"),
])
