import sys
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:90],s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('play.tsx',[
("  const [sent, setSent] = useState(false);\n","  const [made, setMade] = useState<Move | null>(null); // on its way to the server\n  const sent = made !== null;\n"),
("    setRested(null);\n    setSent(false);\n","    setRested(null);\n    setMade(null);\n"),
("    setSent(true);\n","    setMade(move);\n"),
("      } else setTimeout(() => setSent((was) => (was ? false : was)), 0);","      } else setTimeout(() => setMade(null), 0);"),
("  const [preview, setPreview] = useState<Preview | null>(null);\n","  const [preview, setPreview] = useState<(Preview & { from: Board }) | null>(null);\n  const [put, setPut] = useState<{ hold: Hold; board: Board } | null>(null); // the board once what is held stands where it was put\n"),
("          move: aimed, board: seen.board, sure: seen.sure,\n","          move: aimed, from: board, board: seen.board, sure: seen.sure,\n"),
("  const seen = preview && aimed && preview.move === aimed && !sent ? preview : null;\n","""  // It stays while the move is on its way, so that nothing goes back for a moment before it happens.
  const seen = preview && preview.from === board && preview.move === (made ?? aimed) ? preview : null;

  // While one thing is being aimed at another, nothing on the table moves: a preview brings no ghosts. Only what is held
  // stands where it was put, from the moment it was put there.
  const aiming = !rested && (made ? made.targets.length > 0 : hasThings(asked));
  const first = hold?.source && hold.picked.some((p) => p.startsWith('place:')) && hasThings(asked) ? openTo(moves, hold, nowhere)[0] : undefined;
  useEffect(() => {
    if (!first || !hold) return;
    let live = true;
    void ask(first).then((then) => live && then.ok && setPut({ hold, board: then.board }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, hold]);
  const zone = useCallback((path: string) => {
    if (!aiming) return zoneOf(board, seen?.board ?? null, path);
    return zoneOf(board, put && put.hold === hold ? put.board : null, path).filter((c) => !c.ghost || c.id === hold?.source);
  }, [aiming, board, seen, put, hold]);
"""),
("    zone: (path) => zoneOf(board, seen?.board ?? null, path),\n","    zone,\n"),
("  }), [game, table, board, hold, by, sent, asked, aim, aimed, seen, ways,","  }), [game, table, board, zone, hold, by, sent, asked, aim, aimed, seen, ways,"),
("import { NONE, TABLE, answer, place, question,","import { NONE, TABLE, answer, hasThings, openTo, place, question,"),
("import type { Move } from './types';","import type { Board, Move } from './types';"),
("import { Here, type Grip","import { Here, POINTER, type Grip"),
("  /** The lit spot under a point; with `near`, the closest one within a fingertip. */","""  /** The lit spot under a point; with `near`, the closest one within a fingertip. What is held and aimed at things finds
   * the nearest thing anyway: the gap between two units is no way to miss. */"""),
("""    if (near) {
      let best: [number, Spot] | null = null;
      for (const spot of q.spots.keys()) {
""","""    if (near || (held && hasThings(q))) {
      let best: [number, Spot] | null = null;
      for (const spot of q.spots.keys()) {
        if (!near && !spot.startsWith('thing:')) continue;
"""),
("""m.why_not === null)) pick(id, touch ? 'tap' : 'click');
    else {""","""m.why_not === null)) pick(id, touch ? 'tap' : 'click');
    else if (s.hold && hasThings(s.asked)) note(BESIDE, POINTER);
    else {"""),
("""asked
        } else drop();""","""asked
        } else if (was?.hand && hasThings(s.asked) && overBoard(e)) {
          setBy('click'); // a card taken out of the hand goes on being aimed
          note(BESIDE, POINTER);
        } else drop();"""),
("""s.asked.whole.length && mount.contains(document.elementFromPoint(e.clientX, e.clientY)) && !dataset(document.elementFromPoint(e.clientX, e.clientY), 'hand')) {""","""s.asked.whole.length && overBoard(e)) {"""),
("""    const down = (e: PointerEvent) => {
""","""    const overBoard = (e: PointerEvent) => {
      const under = document.elementFromPoint(e.clientX, e.clientY);
      return mount.contains(under) && dataset(under, 'hand') === null;
    };

    const down = (e: PointerEvent) => {
"""),
("""const SLACK = 7; // px a finger or mouse may wander in a tap
""","""const SLACK = 7; // px a finger or mouse may wander in a tap
const BESIDE = 'Choose what it goes for, or put it back';
"""),
("""  useReading({ parts""","""  // What was put on the table has made room for itself: what lies under the pointer now is what is aimed at.
  useLayoutEffect(() => {
    const s = live.current;
    if (put && s.hold === put.hold && !s.sent && !pointer.current.touch) setAim(spotAt(pointer.current.x, pointer.current.y, false));
  }, [put, spotAt]);

  useReading({ parts"""),
])
edit('kit/acting.ts',[
("export type Answer =","""/** Whether the next answer is a thing on the board, not a place for it. */
export const hasThings = (q: Question): boolean => [...q.spots.keys()].some((s) => s.startsWith('thing:'));

export type Answer ="""),
("""  const things = [...spots.keys()].some((s) => s.startsWith('thing:'));
  if (whole""","""  const things = hasThings({ spots, whole });
  if (whole"""),
])
edit('here.ts',[
("""  /** The element it stands at, by key; none: over the board. */""","""  /** The element it stands at, by key, or `POINTER`; none: over the board. */"""),
("""export interface Note {""","""/** Where a note stands that is about what the pointer just did. */
export const POINTER = 'pointer';

export interface Note {"""),
("  /** A ref for the element that stands for a key: \"thing:<id>\", \"place:<name>\", \"stat:<path>\", \"zone:<path>\". */","  /** A ref for the element that stands for a key: \"thing:<id>\", \"ghost:<id>\", \"place:<name>\", \"theirs:<name>\" (a place as\n   * the other side's moves call it), \"stat:<path>\", \"zone:<path>\". */"),
])
edit('kit/Over.tsx',[
("import { usePlay } from '../here';","import { POINTER, usePlay } from '../here';\nimport type { Step } from '../types';"),
("  const from = hold?.picked.length ? [...hold.picked].reverse().map(el).find((e) => e !== null) ?? null : null;","  const from = hold?.picked.length ? el(`ghost:${source}`) ?? [...hold.picked].reverse().map(el).find((e) => e !== null) ?? null : null;"),
("""    const at = notes.at ? el(notes.at)?.getBoundingClientRect() : undefined;""","""    const p = pointer.current;
    const at = notes.at === POINTER ? new DOMRect(p.x, p.y - 12, 0, 0) : notes.at ? el(notes.at)?.getBoundingClientRect() : undefined;"""),
("  const { notes, el } = usePlay();","  const { notes, el, pointer } = usePlay();"),
("  }, [notes, el]);","  }, [notes, el, pointer]);"),
("[`place:${coming.placement}`]","[placeOf(coming)]"),
("""const middle = ""","""/** Where a step puts its thing: a place has one name in your moves and one in the other side's. */
const placeOf = (step: Step) => `${step.by === 'foe' ? 'theirs' : 'place'}:${step.placement}`;
const middle = """),
])
edit('kit/things.tsx',[
("      ref={ghost ? undefined : play.bind(thing(id))}","      ref={play.bind(ghost ? `ghost:${id}` : thing(id))}"),
("""  /** The move's `placement`. */
  name: string;
""","""  /** What your moves call it: their `placement`. A place that only the other side uses has none. */
  name?: string;
  /** What the other side's moves call it, for it to be lit when they use it. Your hearth has the `name` "hearth", theirs
   * has it as `theirs`; a pile that both put things on has both. Without it nothing is lit. */
  theirs?: string;
"""),
("""export function Place({ name, children, label, exact, className = '', ...rest }: PlaceProps) {
  const play = usePlay();
  const spot = `place:${name}`;
  const open = play.open(spot);
""","""export function Place({ name, theirs, children, label, exact, className = '', ...rest }: PlaceProps) {
  const { bind, open: isOpen, aim, table: { coming } } = usePlay();
  const spot = `place:${name}`;
  const open = name !== undefined && isOpen(spot);
  const ref = useCallback((el: HTMLElement | null) => {
    if (name !== undefined) bind(`place:${name}`)(el);
    if (theirs !== undefined) bind(`theirs:${theirs}`)(el);
  }, [bind, name, theirs]);
  const used = !!coming && coming.placement !== null && coming.placement === (coming.by === 'foe' ? theirs : name);
"""),
("""      ref={play.bind(spot)}
      className={`t-place""","""      ref={ref}
      className={`t-place"""),
("data-aimed={open && play.aim === spot ? '' : undefined}","data-aimed={open && aim === spot ? '' : undefined}"),
("data-struck={play.table.coming?.placement === name ? '' : undefined}","data-struck={used ? '' : undefined}"),
("import { useEffect, useLayoutEffect, useRef, type","import { useCallback, useEffect, useLayoutEffect, useRef, type"),
])
