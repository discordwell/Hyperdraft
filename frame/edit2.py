def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:100],s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('kit/acting.ts',[
("""/** What to ask of one who holds a thing with more uses than one can be aimed at. `aimless`: and nothing else is open to it. */
export function waysOf(moves: readonly Move[], hold: Hold, asked: Question): { ways: Move[]; aimless: boolean } | null {""","""/**
 * What to ask of one who holds a thing with uses that cannot be aimed. `aimless`: and nothing else is open to it. A card of
 * the hand with one such use goes to the table for it; a thing that lies there already has it listed, even when it is the only one.
 */
export function waysOf(moves: readonly Move[], hold: Hold, asked: Question, inHand = true): { ways: Move[]; aimless: boolean } | null {"""),
("  if (board && whole.length + (aimless ? off.length : 0) === 1) return null;","  if (inHand && board && whole.length + (aimless ? off.length : 0) === 1) return null;"),
("/** What a thing on the board can be to the hand now. */","""/** A move that only marks a card and can be made the other way again: a click makes it at once. Every other needs a second act. */
export const marksOnly = (m: Move): boolean => /^(toss|mark)$/.test(m.kind);

/** What a thing on the board can be to the hand now. */"""),
])
edit('here.ts',[
("  /** The hand card under the pointer or finger. */","  /** Pointed out as the answer to what is asked, and not given yet: the same again, or the big button, does it. */\n  marked: Move | null;\n  /** The hand card under the pointer or finger. */"),
])
edit('play.tsx',[
(" * ever makes a move from the table's list.\n"," * ever makes a move from the table's list. A press and release alone never makes one: it takes a thing up, puts it back, or\n * points an answer out, and a second act elsewhere does it.\n"),
("const BESIDE = ","/** px a thing must have come from where it was taken up before letting go of it means anything. */\nconst AWAY = { hand: 40, table: 20 };\nconst BESIDE = "),
("import { NONE, TABLE, answer, hasThings, openTo,","import { NONE, TABLE, answer, hasThings, marksOnly, openTo,"),
("  const [aim, setAim] = useState<Spot | null>(null);\n","  const [aim, setAim] = useState<Spot | null>(null);\n  const [mark, setMark] = useState<Spot | null>(null); // the answer pointed out when nothing is held\n  const [inHand, setInHand] = useState(true); // what is held comes from the hand\n  const taken = useRef<{ x: number; y: number } | null>(null); // where it was taken up, until it has been put somewhere\n"),
("    setBy(null);\n    setAim(null);\n","    setBy(null);\n    setAim(null);\n    setMark(null);\n"),
("waysOf(moves, hold, asked) : null), [moves, hold, by, sent, asked]);","waysOf(moves, hold, asked, inHand) : null), [moves, hold, by, sent, asked, inHand]);"),
("""      setHold(got.hold);
      setBy(letGo);
      setAim(null);
""","""      taken.current = null;
      setHold(got.hold);
      setBy(letGo);
      setAim(null);
      setMark(null);
"""),
("const now = { table, moves, questionOf, hold, by, aim,","const now = { table, moves, questionOf, hold, by, aim, mark, inHand,"),
("""  const pick = useCallback((id: string, how: Grip) => {
    const next: Hold = { source: id, picked: [] };
""","""  const pick = useCallback((id: string, how: Grip, at: { x: number; y: number } | null) => {
    const next: Hold = { source: id, picked: [] };
    taken.current = at;
    setInHand(!!els.current.get(thing(id))?.closest('[data-hand]'));
    setMark(null);
"""),
("    setAim(how !== 'drag' && live.current.questionOf(next).spots.has(TABLE) ? TABLE : null);","    setAim(how === 'tap' && live.current.questionOf(next).spots.has(TABLE) ? TABLE : null);"),
("""    const top = document.elementFromPoint(x, y);
    if (!top || !mount?.contains(top)) return null;
""","""    const top = document.elementFromPoint(x, y);
    if (!top || !mount?.contains(top)) return null;
    const { current: from } = taken;
    if (held && from && Math.hypot(x - from.x, y - from.y) < AWAY[live.current.inHand ? 'hand' : 'table']) return null;
    // Back over the hand, or on itself: only what is lit under the point itself counts there.
    const home = held !== null && (within(top.closest('[data-hand]') ?? els.current.get('hand'), x, y) || dataset(top, 'thing') === held.source);
"""),
("    if (near || (held && hasThings(q))) {","    if (home) return null;\n    if (near || (held && hasThings(q))) {"),
("""    if (!q.spots.has(TABLE)) return null;
    if (dataset(top, 'hand') !== null) {
      if (how === 'drag') return null; // over the hand is back in the hand
      const over = dataset(top, 'thing');
      return over === null || over === held?.source ? TABLE : null;
    }
    return TABLE;
""","""    return q.spots.has(TABLE) ? TABLE : null;
"""),
("    const { asked: q, hold: held, by: how } = live.current;","    const { asked: q, hold: held } = live.current;"),
("""      if (other) pick(id, touch ? 'tap' : 'click');
      else drop();""","""      if (other) pick(id, touch ? 'tap' : 'click', { x, y });
      else drop();"""),
("""    const spot = id !== null && id === s.hold?.source ? (s.asked.spots.has(TABLE) ? TABLE : null) : spotAt(x, y, touch);
    if (spot !== null) {
      if (touch && s.aim !== spot) setAim(spot);
      else give(spot);
      return;
    }
    if (s.hold && id === s.hold.source) {
      drop();
      return;
    }
    if (id !== null && s.moves.some((m) => m.source === id && m.why_not === null)) pick(id, touch ? 'tap' : 'click');""","""    const spot = spotAt(x, y, touch);
    if (spot !== null) {
      // What is held is given to what is touched (a finger is shown first). Where nothing is held, the first only points it out.
      const second = s.hold && !touch ? true : (s.hold ? s.aim : s.mark) === spot;
      if (second || (!s.hold && s.asked.spots.get(spot)!.every(marksOnly))) give(spot);
      else {
        setAim(spot);
        if (!s.hold) setMark(spot);
      }
      return;
    }
    const { current: from } = taken;
    if (s.hold && (id === s.hold.source || (from && Math.hypot(x - from.x, y - from.y) < AWAY.hand) || within(els.current.get('hand'), x, y))) {
      if (id !== null && id !== s.hold.source && s.moves.some((m) => m.source === id && m.why_not === null)) pick(id, touch ? 'tap' : 'click', { x, y });
      else drop();
      return;
    }
    if (id !== null && s.moves.some((m) => m.source === id && m.why_not === null)) pick(id, touch ? 'tap' : 'click', { x, y });"""),
("      if (s.hold || s.aim) drop();\n","      if (s.hold || s.aim || s.mark) drop();\n"),
("pick(press.id!, 'drag');","pick(press.id!, 'drag', { x: press.x, y: press.y });"),
("        setAim(spot);\n      }\n    };\n\n    const up","        setAim(spot ?? s.mark);\n      }\n    };\n\n    const up"),
("(s.hold || s.looking || s.ways)) {","(s.hold || s.looking || s.ways || s.mark)) {"),
("        else if (usable(id)) pick(id!, 'tap');","        else if (usable(id)) pick(id!, 'tap', null);"),
("""  const value = useMemo<Play>(() => ({""","""  const marked = useMemo(() => {
    const got = mark === null || hold ? null : answer(moves, NOTHING, mark, nowhere);
    return got?.kind === 'move' ? got.move : null;
  }, [mark, hold, moves, nowhere]);

  const value = useMemo<Play>(() => ({"""),
("ways, beside, raised, looking, notes, pointer, landed,\n    zone,","ways, beside, marked, raised, looking, notes, pointer, landed,\n    zone,"),
("ways, beside, raised, looking, notes, moves,","ways, beside, marked, raised, looking, notes, moves,"),
("/** Which gap of a row","""const within = (el: Element | null | undefined, x: number, y: number): boolean => {
  const r = el?.getBoundingClientRect();
  return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && r.width > 0;
};

/** Which gap of a row"""),
])
edit('kit/Hand.tsx',[
("    <div ref={box} className={`t-hand ${className}`}","    <div ref={ref} className={`t-hand ${className}`}"),
("  const box = useRef<HTMLDivElement>(null);\n","  const box = useRef<HTMLDivElement | null>(null);\n  const { bind } = play;\n  const ref = useCallback((el: HTMLDivElement | null) => {\n    box.current = el;\n    bind('hand')(el);\n  }, [bind]);\n"),
("import { useLayoutEffect, useRef,","import { useCallback, useLayoutEffect, useRef,"),
])
edit('kit/things.tsx',[
("""  /** On a phone the first tap shows what it does and the second does it. Off: press and hold to see. */
  twice?: boolean;""","""  /** On a phone the first tap shows what it does and the second does it. Off: press and hold to see. `card`: it is drawn as
   * a card, which a mouse too may click only to look at. */
  twice?: boolean | 'card';"""),
("  const touched = useRef(false);\n  useEffect(() => () => rest(null), [rest]);\n","  const touched = useRef(false);\n  const [ready, setReady] = useState(false); // clicked once: again does it\n  useEffect(() => () => rest(null), [rest]);\n  useEffect(() => {\n    if (aimed !== move) setReady(false);\n  }, [aimed, move]);\n"),
("""      onClick={() => {
        if (off) play.note(move.why_not!, `move:${move.id}`);
        else if (twice && touched.current && aimed !== move) rest(move);
        else make(move);
      }}
    >
      {children ?? move.label}
""","""      onClick={(e) => {
        if (off) play.note(move.why_not!, `move:${move.id}`);
        else if (twice && !ready && e.detail > 0 && (touched.current || twice === 'card')) {
          rest(move);
          setReady(true);
        } else make(move);
      }}
    >
      {children ?? move.label}
      {ready && twice === 'card' && <b className="t-again">{move.label}</b>}
"""),
("import { useCallback, useEffect, useLayoutEffect, useRef, type","import { useCallback, useEffect, useLayoutEffect, useRef, useState, type"),
("asked, hold, make, drop, sent, note } = usePlay();","asked, hold, marked, make, drop, sent, note } = usePlay();"),
("""          : end ? <MoveButton""","""          : marked && !sent ? <button type="button" className="t-button t-end" onClick={() => make(marked)}>{marked.label}</button>
          : end ? <MoveButton"""),
])
edit('kit/Choice.tsx',[
("<MoveButton key={m.id} move={m} twice autoFocus","<MoveButton key={m.id} move={m} twice={faces ? 'card' : true} autoFocus"),
])
edit('kit/kit.css',[
(".t-choice-number {",".t-again { display: block; margin-top: 6px; padding: 5px 10px; border-radius: 8px; background: var(--t-accent); color: var(--t-accent-ink); font-size: 14px; max-width: calc(var(--t-card-w) * 1.1); }\n.t-choice-number {"),
])
