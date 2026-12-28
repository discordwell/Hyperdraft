// What every page of the book is put together from: a sentence whose words lead somewhere, what a hover says, a part as
// it lies on a page, a share as a bar, and charts drawn while nobody waits for them.

import type { CSSProperties, ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { StopKind, Way } from "../../rules/types.ts";
import type { Entry } from "../../wiki/pages.ts";
import { FIGHT_RULES, crewOf, entryAt, hardCrewOf, holdsBack, pieces } from "../../wiki/pages.ts";
import { besideLast, book, nameOf, tongue } from "../../wiki/source.ts";
import type { Water } from "../../wiki/waters.ts";
import { sample } from "../../wiki/waters.ts";
import { EMPTY } from "../../look/holds.ts";
import { ArmPic as InInk, isDrawn } from "../../look/arm-pic.tsx";
import { newBody } from "../../look/dress.ts";
import { shownOf } from "../../look/parts.ts";
import { wanted } from "../../look/wanted.ts";
import type { Hers } from "../../wiki/hers.ts";
import { QUESTIONS } from "../../wiki/questions.ts";
import { BOOK, FAR_SAY, HERS_SAY, PARTS_SAY, SHIPS_SAY, TIP_SAY, percent } from "../../wiki/words.ts";
import { Craft, Piece } from "../craft.tsx";
import { painted, partPicture } from "../art.ts";
import { Grain, Grip, Hide, Kin, TALL, picOf } from "../card.tsx";
import { faceOf, lineOf } from "../face.ts";
import { madeBy } from "../whose.ts";
import { Signed } from "../signed.tsx";
import type { MarkName } from "../marks.tsx";
import { Face, Figure, Hand, Hands, Mark, STOP_MARK, StopBadge } from "../marks.tsx";

/** The bare id behind a page's. */
export const bare = (page: string): string => page.slice(2);

// ---------------------------------------------------------------------------
// Hovers, nested: a word in what a hover says can be hovered too.

type Tip = { readonly to: string; readonly x: number; readonly top: number; readonly bottom: number };
type Hold = { readonly go: (page: string) => void; readonly show: (depth: number, to: string, at: Element) => void; readonly keep: (depth: number) => void };
const Held = createContext<Hold>({ go: () => undefined, show: () => undefined, keep: () => undefined });
const Depth = createContext(0);
/** What she has in the run it is opened in; null outside a run. */
export const HersNow = createContext<Hers | null>(null);
/** Whether the book knows what parts were called before: beside the game only. */
export const FormerNow = createContext(false);
/** How many of a part she has now, and the signs of the ways they have grown; or, with a way, how many are at that way once one of them has grown further; nothing when she has none. */
export function OnNow({ id, way }: { readonly id: string; readonly way?: Way | null }) {
  const has = useContext(HersNow)?.parts.get(id);
  if (has === undefined || (way !== undefined && (has.null === has.all || has[`${way}`] === 0))) return null;
  return <span className="hb-now">{way === undefined ? <>{HERS_SAY.on(has.all)}{(["own", "metal"] as const).map((w) => has[w] > 0 && <Mark key={w} name={w} size={14} />)}</> : HERS_SAY.at(has[`${way}`], way === null ? 0 : has.both)}</span>;
}
/** The same of somebody who is aboard, or of an arm she has. */
export function AboardNow({ id }: { readonly id: string }) {
  const hers = useContext(HersNow);
  return hers?.people.has(id) ? <span className="hb-now">{HERS_SAY.aboard}</span> : hers?.arms.has(id) ? <span className="hb-now">{HERS_SAY.arm}</span> : null;
}
export const useGo = (): ((page: string) => void) => useContext(Held).go;

/** Milliseconds a pointer rests on a word before it speaks, and is away before it falls silent. */
const REST = 130, AWAY = 220;

/** Anything that leads to a page: pressed it opens it, pointed at it says what it is. */
export function To({ to, className = "", children, quiet = false, style }: { readonly to: string; readonly className?: string; readonly children: ReactNode; /** It says all there is already. */ readonly quiet?: boolean; readonly style?: CSSProperties }) {
  const held = useContext(Held), depth = useContext(Depth);
  const [on, off] = [(at: Element) => !quiet && held.show(depth, to, at), () => !quiet && held.keep(depth)];
  return (
    <button type="button" className={className} data-to={to} style={style} onClick={() => held.go(to)}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") on(e.currentTarget); }} onPointerLeave={off}
      onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) on(e.currentTarget); }} onBlur={off}>{children}</button>
  );
}

/** A sentence. Each word that has a page leads there, the first time it is said. */
export function Say({ text, own, inFight = false }: { readonly text: string; readonly own?: string; /** It is about a fight, where "hold" and "place" are words of the game. */ readonly inFight?: boolean }) {
  const of = useMemo(() => {
    const said = new Set<string>();
    return pieces(text, own, inFight).map((p) => { const to = p.to !== null && !said.has(p.to) ? p.to : null; if (to !== null) said.add(to); return { text: p.text, to }; });
  }, [text, own, inFight]);
  /** The stop or comma after a linked word stays on its line. */
  const mark = (i: number): string => (i > 0 && of[i - 1]?.to !== null ? (/^[.,;:!?)"]+/.exec(of[i]?.text ?? "")?.[0] ?? "") : "");
  return <>{of.map((p, i) => (p.to === null ? p.text.slice(mark(i).length) : <span key={i} className="hb-keep"><To to={p.to} className="hb-word">{p.text}</To>{i + 1 < of.length && of[i + 1]?.to === null ? mark(i + 1) : ""}</span>))}</>;
}

function TipOf({ tip, i, keep }: { readonly tip: Tip; readonly i: number; readonly keep: (depth: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<CSSProperties>({ visibility: "hidden", left: 0, top: 0 });
  const e = entryAt(tip.to);
  useLayoutEffect(() => {
    const box = ref.current?.getBoundingClientRect();
    if (box === undefined) return;
    const left = Math.max(8, Math.min(innerWidth - box.width - 8, tip.x - box.width / 2));
    const over = tip.top - box.height - 6;
    setAt({ left, top: over > 6 ? over : Math.min(innerHeight - box.height - 6, tip.bottom + 6) });
  }, [tip]);
  if (e === undefined) return null;
  const id = bare(e.id);
  return (
    <div ref={ref} className="hb-tip" data-shelf={e.shelf} style={at} role="tooltip" onPointerEnter={() => keep(i + 1)} onPointerLeave={() => keep(0)}>
      <Depth.Provider value={i + 1}>
        <span className="hb-tip-pic"><Picture e={e} size={64} /></span>
        <div>
          <b>{e.title}{e.kind === "part" ? <><Weighs id={id} /><OnNow id={id} /></> : <AboardNow id={id} />}</b>
          {e.kind === "arm" && <p><Say text={TIP_SAY.arm} own={e.id} inFight /></p>}
          <p><Say text={e.short === "" ? TIP_SAY[e.kind as keyof typeof TIP_SAY] ?? "" : e.kind === "person" ? lineOf(id) : e.short} own={e.id} inFight={FIGHTING.has(e.kind) || WORD_IDS.has(id)} /></p>
          {e.kind === "part" && tongue.more(id) && (["own", "metal"] as const).map((way) => <p key={way} className="hb-tip-way"><Mark name={way} size={15} /><Weighs id={id} way={way} size={14} /><Changed id={id} way={way} /></p>)}
        </div>
      </Depth.Provider>
    </div>
  );
}

/** Entries whose words are the fight's. */
const FIGHTING: ReadonlySet<string> = new Set(["part", "person", "arm", "foe"]);
const WORD_IDS: ReadonlySet<string> = new Set(FIGHT_RULES.map((r) => r.id));
/** Its grip, and a hand for each place when it takes more than one; what growing changed of them is marked like changed words. */
export const Weighs = ({ id, way = null, size = 17 }: { readonly id: string; readonly way?: Way | null; readonly size?: number }) => {
  const f = tongue.card(id, way), hands = f.places > 1 || f.placesChanged;
  return <span className="hb-weighs" title={PARTS_SAY.weighs(f.grip, f.places)}><span data-changed={f.gripChanged || undefined}>{f.grip}</span>{hands && <span data-changed={f.placesChanged || undefined}><Hands n={f.places} size={size} /></span>}</span>;
};

/** Holds the hovers of all that stands in it. */
export function Hovers({ go, children }: { readonly go: (page: string) => void; readonly children: ReactNode }) {
  const [tips, setTips] = useState<readonly Tip[]>([]);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const later = useCallback((ms: number, f: () => void) => { clearTimeout(wait.current); wait.current = setTimeout(f, ms); }, []);
  const keep = useCallback((depth: number) => later(AWAY, () => setTips((t) => t.slice(0, depth))), [later]);
  const hold = useMemo<Hold>(() => ({
    go: (page) => { clearTimeout(wait.current); setTips([]); go(page); },
    show: (depth, to, at) => later(REST, () => {
      const box = at.getBoundingClientRect();
      setTips((t) => [...t.slice(0, depth), { to, x: box.left + box.width / 2, top: box.top, bottom: box.bottom }]);
    }),
    keep,
  }), [go, keep, later]);
  useEffect(() => {
    const away = (): void => { clearTimeout(wait.current); setTips((t) => (t.length === 0 ? t : [])); };
    addEventListener("scroll", away, true);
    return () => { clearTimeout(wait.current); removeEventListener("scroll", away, true); };
  }, []);
  return <Held.Provider value={hold}>{children}{tips.map((t, i) => <TipOf key={`${i} ${t.to}`} tip={t} i={i} keep={keep} />)}</Held.Provider>;
}

// ---------------------------------------------------------------------------
// Pictures.

/** The part in her hand, as every page of this look shows it; null while there is no such picture of it. */
const inHand = (id: string): ReturnType<typeof shownOf> => (wanted ? shownOf(id, faceOf({ id, way: null }).family) : null);
/** In a small place of about these shares it is as broad as that, and the middle of the thing in the middle. */
const SMALL = 0.85;
/** A part's own picture, small. */
export function PartArt({ id, way = null, style }: { readonly id: string; readonly way?: Way | null; readonly style?: CSSProperties }) {
  const own = inHand(id);
  // A hand with nothing in it is seen whole.
  if (own?.hand.ink === true) return <span className="hb-art" style={style}><img src={own.src} alt="" style={{ objectFit: "cover", objectPosition: "50% 0%", rotate: "180deg" }} /></span>;
  if (own?.src === EMPTY.src) return <span className="hb-art" style={style}><img src={own.src} alt="" style={{ objectFit: "contain" }} /></span>;
  if (own !== null) { const { w, h, pinch } = own.hand, seen = Math.min(h, SMALL * w); return <span className="hb-art" style={style}><img src={own.src} alt="" style={{ objectPosition: `50% ${h === seen ? 50 : Math.round(100 * Math.min(1, Math.max(0, (pinch.y - seen / 2) / (h - seen))))}%` }} /></span>; }
  const pic = partPicture({ id, way }), people = madeBy(id);
  return <span className="hb-art" data-bare={pic?.shows === false || undefined} data-old={pic !== null || undefined} style={style}>{pic === null ? (people === null ? <Mark name="her" /> : <Piece people={people} />) : <img src={pic.url} alt="" />}</span>;
}
const Drawn = ({ slot, children }: { readonly slot: string; readonly children: ReactNode }) => { const url = painted(slot); return url === null ? <>{children}</> : <img src={url} alt="" />; };
export const PersonArt = ({ id, size }: { readonly id: string; readonly size: number }) => <span className="hb-face" style={{ width: size, height: size }}>{size < 80 ? <Face id={id} size={size} /> : <Figure id={id} w={size} h={size} />}</span>;

/** The sign of a kind of stop, as on the chart; what is no stop is hers. */
export const StopSign = ({ kind, size }: { readonly kind: string; readonly size: number }) => (kind in STOP_MARK ? <StopBadge kind={kind as StopKind} size={size} /> : <Mark name="her" size={size} />);

export const ArmPic = ({ id, size = 64 }: { readonly id: string; readonly size?: number }) => (newBody && isDrawn(id) ? <InInk kind={id} w={size} h={size} /> : <Drawn slot={`arm/${id}`}><Hand size={64} /></Drawn>);

/** The stops that are drawn as a ship. */
const kindOfShip = (id: string): boolean => ["quiet", "port", "hard", "lifeboat", "graveyard", "fight", "boss", "gate"].includes(id);
export function Picture({ e, size }: { readonly e: Entry; readonly size: number }) {
  const id = bare(e.id);
  switch (e.kind) {
    case "part": return <PartArt id={id} style={{ width: size, height: size }} />;
    case "person": return <PersonArt id={id} size={size} />;
    case "arm": return <span className="hb-art" style={{ width: size, height: size }}><ArmPic id={id} size={size} /></span>;
    case "foe": return holdsBack(id) === "all" ? <Mark name="gate" size={size * 0.7} /> : <Craft id={id} w={size} />;
    case "signal": return <Mark name="signal" size={size * 0.6} />;
    case "stop": return <StopSign kind={id} size={size * /* a ship is twice as long as it is high, and lay over the first letters beside it (a player, 2026-12-28) */ (kindOfShip(id) ? 0.52 : 0.8)} />;
    case "rule": return <RuleMark id={id} size={size * 0.6} />;
  }
}

const RULE_MARKS: Readonly<Record<string, MarkName>> = { blood: "blood", rack: "home", part: "hand", arm: "hand", further: "own", graft: "hand", eat: "blood", light: "lamp", day: "day", "open-water": "gate", aboard: "lifeboat", home: "home", between: "go", undo: "undo", difficulty: "lock", wreck: "graveyard", wound: "blood", bleed: "blood", open: "blood", plate: "metal", pays: "graveyard", siege: "lamp" };
export function RuleMark({ id, size }: { readonly id: string; readonly size: number }) {
  if (["hand", "grab", "held", "let-go", "come", "act", "finger", "place", "grip", "squeeze", "spent", "pass", "caught"].includes(id)) return <Hands n={1} size={size} />;
  if (id === "container" || id === "strip" || id === "rack") return <span className="hb-boxes" style={{ width: size * 1.1 }}>{[1, 4, 2].slice(0, id === "rack" ? 3 : 1).map((i) => <BoxShape key={i} i={i} open={id === "rack" && i === 2} />)}</span>;
  if (id === "rarity") return <Grain rarity="rare" />;
  const mark = RULE_MARKS[id];
  return mark === undefined ? null : <Mark name={mark} size={size} />;
}
const BoxShape = ({ i, open }: { readonly i: number; readonly open: boolean }) => <svg viewBox="0 0 34 20" aria-hidden="true"><rect x={1} y={1} width={32} height={18} rx={1} fill={open ? "none" : ["#a5503f", "#3d6c80", "#c0a24e", "#5b7a5c", "#8d9296"][i]} stroke="currentColor" strokeWidth={1.4} strokeDasharray={open ? "3 3" : undefined} />{!open && <path d="M6 4V16M11 4V16M16 4V16M21 4V16M27 2V18" stroke="#0005" strokeWidth={1.4} />}</svg>;

// ---------------------------------------------------------------------------
// A part as it lies on a page: the card of the game.

/** What a part says further along, what growing changed marked. */
export function Changed({ id, way }: { readonly id: string; readonly way: Way | null }) {
  return <span>{tongue.card(id, way).spans.map((s, i) => (s.changed ? <em key={i}>{s.text}</em> : <span key={i}>{s.text}</span>))}</span>;
}
/** The same with its words linked: a page has room for it. */
export const ChangedSay = ({ id, way }: { readonly id: string; readonly way: Way | null }) => <span>{tongue.card(id, way).spans.map((s, i) => { const words = <Say key={i} text={s.text} own={`c:${id}`} inFight />; return s.changed ? <em key={i}>{words}</em> : words; })}</span>;

export function Leaf({ id, way = null, w, linked = false, foot }: { readonly id: string; readonly way?: Way | null; readonly w: number; readonly linked?: boolean; readonly foot?: ReactNode }) {
  const view = faceOf({ id, way });
  const h = Math.round(w * TALL), size = Math.max(12, w * (view.text.length > 120 ? 0.053 : 0.057));
  // The words take what they need and the picture has the rest: measured before the card is seen, and again when the letters have come.
  const at = useRef<HTMLSpanElement>(null), [words, setWords] = useState(h * 0.4);
  useLayoutEffect(() => {
    let live = true;
    const measure = (): void => { const last = at.current?.lastElementChild; if (live && last instanceof HTMLElement) setWords(last.offsetTop + last.offsetHeight); };
    measure();
    void document.fonts.ready.then(measure);
    return () => { live = false; };
  }, [id, way, w, h, foot === undefined]);
  // As on a card (`PartCard`): a twentieth stays free below the words, and the last line hangs down a little.
  const pic = Math.max(0.2, Math.min(0.62, 0.95 - (words + size * 0.25) / h));
  const said = <><b className="hf-card-name"><Signed>{view.name}</Signed>{view.way !== null && <i>{view.way}</i>}</b><Kin face={view} />{linked ? <ChangedSay id={id} way={way} /> : <Changed id={id} way={way} />}{foot !== undefined && <small>{foot}</small>}</>, sign = way !== null && <span className="hf-way" data-way={way}><Mark name={way} size={w * 0.13} /></span>;
  // In the new look it is no card: the part in her hand, and under it what it does, however long that is (asked for so, 2026-12-23).
  if (wanted) { const own = inHand(id), src = own?.src ?? partPicture({ id, way })?.url; return (
    <span className="hf-card hb-leaf" data-family={view.family} data-card={id} data-way={way ?? undefined} data-rarity={view.rarity} style={{ width: w, fontSize: `max(var(--least), ${Math.max(12.5, w * 0.057)}px)` }}>
      <span className="hb-hand" data-old={own === null || undefined} style={{ height: w * 0.94 }}>{src !== undefined && <img src={src} alt="" style={own?.hand.ink === true ? /* it hangs as it does from her in a fight (asked for so, 2026-12-26) */ { rotate: "180deg" } : undefined} />}</span>
      <Grip face={view} size={w * 0.2} />{sign}<span className="hf-words">{said}</span>
    </span>
  ); }
  const drawn = picOf({ id, way }, w, h * pic);
  return (
    <span className="hf-card hb-leaf" data-family={view.family} data-card={id} data-way={way ?? undefined} data-rarity={view.rarity} data-ground={drawn.ground} style={{ width: w, height: h, fontSize: size }}>
      <Hide family={view.family} id={id} w={w} h={h} pic={drawn.ground ? { ...drawn, h: h * (pic + 0.03) } : drawn} />
      <Grip face={view} size={w * 0.2} />
      {sign}
      <span ref={at} className="hf-words" style={{ top: h * pic }}>{said}</span>
    </span>
  );
}

/** What the words leave open: the rule in full, then the smaller questions, a line each. */
export const Answers = ({ line, more, own }: { readonly line?: string | undefined; readonly more?: readonly string[] | undefined; readonly own: string }) => <>{line !== undefined && <p><Say text={line} own={own} inFight /></p>}{(more ?? []).map((m) => <p key={m} className="hb-ruled"><Say text={m} own={own} inFight /></p>)}</>;

/**
 * What players ask of a page (`wiki/questions.ts`), each with its answer: under its heading, or as the lines alone.
 * `shut`: each question is a line that opens, where all answers together would push away what the page is for (asked for so, 2026-12-24).
 */
export function Asked({ of, inFight = false, bare: plain = false, shut = false }: { readonly of: string; readonly inFight?: boolean; readonly bare?: boolean; readonly shut?: boolean }) {
  const asked = QUESTIONS[of] ?? [];
  if (asked.length === 0) return null;
  if (shut) return <div className="hb-asked-shut">{asked.map((q) => <details key={q.id}><summary>{q.q}</summary><p><Say text={q.a} own={of} inFight={inFight} /></p></details>)}</div>;
  const lines = <dl>{asked.map((q) => <div key={q.id}><dt>{q.q}</dt><dd><Say text={q.a} own={of} inFight={inFight} /></dd></div>)}</dl>;
  return plain ? lines : <section className="hb-asked"><h2>{BOOK.asked}</h2>{lines}</section>;
}

// ---------------------------------------------------------------------------
// Numbers.

/** A chance: its bar, and the number beside it. `of`: the length of a whole bar. */
export const Chance = ({ p, of = 1, say }: { readonly p: number; readonly of?: number; readonly say?: string }) => <span className="hb-chance" role="img" aria-label={say ?? percent(p)}><i><i style={{ width: `${Math.min(100, (100 * p) / of)}%` }} /></i><b>{say ?? percent(p)}</b></span>;

/** How far from the way in a kind of thing stands: of all of them, the share at each day. */
export function Far({ days, label }: { readonly days: readonly number[]; readonly label: string }) {
  const most = Math.max(0.001, ...days), last = Math.max(9, days.length - 1);
  return (
    <figure className="hb-far">
      <figcaption>{label}</figcaption>
      <span>{Array.from({ length: last }, (_, i) => { const p = days[i + 1] ?? 0; return <span key={i} title={FAR_SAY(i + 1, percent(p))}><i style={{ height: `${(100 * p) / most}%` }} data-none={p === 0} /><small>{i + 1}</small></span>; })}</span>
    </figure>
  );
}

/** Who stands in a group: its outlines, side by side, and their names. Where more than four of a kind stand they are half as large: the twelve of the Muster were a column of a thousand pixels (asked for so, 2026-12-24). */
export function Crew({ group, w = 92 }: { readonly group: string; readonly w?: number }) {
  const hard = hardCrewOf(group), row = (crew: ReturnType<typeof crewOf>) => <span className="hb-crew">{crew.filter(({ foe }) => !besideLast(foe)).map(({ foe, n }) => <To key={foe} to={`e:${foe}`} className="hb-crew-one"><span className="hb-crew-ships">{Array.from({ length: n }, (_, i) => <Craft key={i} id={foe} w={n > 4 ? w / 2 : w} />)}</span><b>{nameOf(foe)}{n > 1 ? ` ×${n}` : ""}</b></To>)}</span>;
  return hard === null ? row(crewOf(group)) : <span className="hb-crews">{row(crewOf(group))}<small>{SHIPS_SAY.on.hard}</small>{row(hard)}</span>;
}

// ---------------------------------------------------------------------------
// Charts, drawn a few at a time so that the page stays quick, and kept.

export const CHARTS = 80;
const drawn = new Map<number, Water[]>();
const hears = new Set<() => void>();
let busy = false;
function draw(): void {
  if (busy) return;
  const act = [...drawn.keys()].find((a) => (drawn.get(a) as Water[]).length < CHARTS);
  if (act === undefined || hears.size === 0) return;
  busy = true;
  setTimeout(() => {
    const had = drawn.get(act) as Water[], until = performance.now() + 24;
    const more: Water[] = [];
    while (had.length + more.length < CHARTS && performance.now() < until) more.push(sample(book, act, had.length + more.length));
    drawn.set(act, [...had, ...more]);
    busy = false;
    for (const h of [...hears]) h();
    draw();
  }, 16);
}
/** Charts of these acts, more of them as they are drawn. */
export function useWaters(acts: readonly number[]): readonly (readonly Water[])[] {
  const [, turn] = useState(0);
  const key = acts.join();
  useEffect(() => {
    const hear = (): void => turn((n) => n + 1);
    hears.add(hear);
    for (const a of key.split(",").filter((x) => x !== "").map(Number)) if (!drawn.has(a)) drawn.set(a, []);
    draw();
    return () => void hears.delete(hear);
  }, [key]);
  return acts.map((a) => drawn.get(a) ?? []);
}
