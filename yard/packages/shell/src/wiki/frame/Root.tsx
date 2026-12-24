// The wiki itself, the same in every game: the shelf with its sections, the line that is asked, and beside them the page
// the player was on or a page of the wiki's. A part of it only says where it leads (`data-to`) or what it means
// (`data-say`); here one listener for presses, one for what is pointed at and one for the keys do the rest.
//
// The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
// every game wiki. […] I like search features. […] The wiki does need sections, like a how-to-play, card lists, event lists,
// that sort of thing. If it provides gameplay hints I think that's actually good."
//
// It knows no game and none of the shell's stores (draw.ts): the clients that are not the shell's draw it too.

import type { ComponentType, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Reached, SectionId } from "../../../../wiki/src/entries.ts";
import type { Form, Size } from "../../layout/screens.ts";
import type { WhyBody } from "../ask.ts";
import { QUESTION } from "../places.ts";
import { ROOM, holeOf } from "../room.ts";
import { Sign as FrameSign } from "../signs.tsx";
import { Head, Pic, To, cls } from "./bits.tsx";
import { FRAME_CSS } from "./css.ts";
import type { Draw } from "./draw.ts";
import type { Results } from "./Found.tsx";
import { Found, leadsTo, useResults } from "./Found.tsx";
import type { Place, Wiki } from "./made.ts";
import { placeFrom, sectionOf, shutBy, tabOf } from "./made.ts";
import type { Near, PeekOf } from "./Peek.tsx";
import { Peek, Said } from "./Peek.tsx";
import { QuestionPage, WhyPage } from "./pages/answer.tsx";
import { CardPage, CardsPage, SidePage, Tray, filterOf } from "./pages/cards.tsx";
import { EventPage, EventsPage, StopPage } from "./pages/events.tsx";
import { Ahead, FoePage, FoesPage } from "./pages/foes.tsx";
import { DeckPage, DecksPage, HintsPage } from "./pages/hints.tsx";
import { HowPage, OwnPage } from "./pages/how.tsx";
import { RelicPage, RelicsPage } from "./pages/relics.tsx";
import { WordPage, WordsPage } from "./pages/words.tsx";
import type { Frame, LitPage } from "./state.ts";
import { FrameContext, reading, useFrame, useReading } from "./state.ts";
import { Table } from "./Table.tsx";

/** How the wiki is walked and left; the shell's is its store (wiki/store.ts). */
export type Nav = {
  /** Goes on to a place; null: the page the player was on. */
  readonly open: (page: string | null) => void;
  /** Back a place; from the first, the wiki shuts. */
  readonly back: () => void;
  readonly close: () => void;
  /** Told when what is typed next is meant for the search: the key that opened the wiki is up again. */
  readonly onTypes: (told: () => void) => () => void;
  /** Whether the key that opened the wiki is still down: its repeats are no letters. */
  readonly looking: () => boolean;
};

export type WikiRootProps = {
  readonly w: Wiki;
  readonly draw: Draw;
  /** The game's dress: the frame's own properties set anew on `.wk`, and what its parts need. */
  readonly css?: string | undefined;
  /** The places it has been to, the last the one drawn; null: the page the player was on. */
  readonly stack: readonly (string | null)[];
  readonly lit: LitPage;
  /** How hard the run is. */
  readonly hard: boolean;
  readonly reached: Reached;
  readonly form: Form;
  readonly box: Size;
  readonly home: string;
  readonly nav: Nav;
  /** Opened by a mouse or a key: the caret stands in the search at once. A finger's keyboard would cover half the page. */
  readonly types: boolean;
  /** Nothing of the game's stands over it that shuts it: it has a way out of its own. */
  readonly shuts: boolean;
  readonly lost?: Frame["lost"];
  /** The page a run is planned on, in a game that has one. */
  readonly Plan?: ComponentType | undefined;
  readonly why?: { readonly reason: string; readonly state: WhyBody } | null;
  /** Whether something answers a question that is typed whole (wiki/ask.ts). */
  readonly answers: boolean;
};

/** How long the pointer rests on a word before its answer opens, and how long an answer waits for the pointer to come to it, ms. */
const WORD_MS = 90, LEAVES_MS = 170;
/** From one lit thing to the next with an answer open: the pointer may only be on its way to that answer. */
const NEXT_MS = 60;
/** What an example of a question stands in the search, ms. */
const EXAMPLE_MS = 3200;

/** What has an answer of its own beside it when it is pointed at; a card, a row and a button say by themselves what they are. */
const WORDS = ".wk-k, .wk-rl a, .wk-allw a, .wk-wd dt a, [data-term]";
const leadOf = (el: Element): string | null => {
  const at = el.closest<HTMLElement>("[data-to], [data-term]");
  return at === null ? null : (at.dataset["to"] ?? `t:${at.dataset["term"]}`);
};

/** What an address says of the list of cards is chosen before the list is drawn. */
function chooseBy(w: Wiki, page: string | null): void {
  const at = placeFrom(w, page);
  const chosen = at.on === "section" && at.id === "cards" ? filterOf(at.query) : null;
  if (chosen !== null) reading.set(chosen);
}

export function WikiRoot(props: WikiRootProps) {
  const { w, draw, stack, lit, reached, form, box, home, nav, lost } = props;
  useState(() => chooseBy(w, stack.at(-1) ?? null));
  const { hard: asked, held } = useReading();
  const hard = asked ?? props.hard;
  const page = stack.at(-1) ?? null;
  const place = useMemo((): Place => {
    const at = placeFrom(w, page);
    // A section this game has nothing in: its first.
    return at.on === "section" && !w.sections.includes(at.id) ? { on: "section", id: w.sections[0] ?? "cards", query: at.query } : at;
  }, [w, page]);
  const table = place.on === "table";

  const [line, setLine] = useState("");
  const [chosen, choose] = useState(0);
  const [on, setOn] = useState(-1);
  const [peeks, setPeeks] = useState<readonly PeekOf[]>([]);
  const [said, setSaid] = useState<{ readonly text: string; readonly near: Near } | null>(null);
  const root = useRef<HTMLDivElement>(null), leaf = useRef<HTMLElement>(null), input = useRef<HTMLInputElement>(null);
  const waits = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The thing that was pointed at as the press came, before the press itself gave it the focus. */
  const pressed = useRef<{ readonly on: number; readonly finger: boolean }>({ on: -1, finger: false });

  const later = (ms: number, does: () => void): void => {
    if (waits.current !== null) clearTimeout(waits.current);
    waits.current = null;
    if (ms === 0) does();
    else waits.current = setTimeout(does, ms);
  };
  const clear = (): void => later(0, () => (setOn(-1), setPeeks([]), setSaid(null)));
  const go = (to: string | null): void => {
    clear();
    setLine("");
    chooseBy(w, to);
    nav.open(to);
  };
  const frame = useMemo(
    (): Frame => ({ w, draw, place, page, go, close: nav.close, form, box, hard, reached, home, ...(lost === undefined ? {} : { lost }) }),
    [w, draw, place, page, nav, form, box.w, box.h, hard, reached, home, lost],
  );
  useEffect(() => clear, []);
  useEffect(() => clear(), [page, box.w, box.h, lit]);
  // Opened again, the wiki is as hard as the run is.
  useEffect(() => () => reading.set({ hard: null }), []);

  // ---- where one was on a page, and who has the keys ----
  const scrolls = useRef<number[]>([]);
  const deep = useRef(stack.length);
  useLayoutEffect(() => {
    const back = stack.length < deep.current, el = leaf.current;
    deep.current = stack.length;
    if (el === null) {
      if (props.types && !nav.looking()) input.current?.focus({ preventScroll: true });
      return;
    }
    el.scrollTop = back ? (scrolls.current[stack.length - 1] ?? 0) : 0;
    // The arrows and the space bar move the page that is read.
    el.focus({ preventScroll: true });
  }, [page, stack.length]);
  const onTable = useRef(table);
  onTable.current = table;
  useEffect(() => (props.types ? nav.onTypes(() => onTable.current && input.current?.focus({ preventScroll: true })) : undefined), [nav, props.types]);

  // ---- what is asked ----
  const found = useResultsIn(frame, line);
  useEffect(() => choose(0), [line]);

  // ---- what is pointed at ----
  const nearOf = (el: Element): Near => {
    const r = el.getBoundingClientRect(), at = root.current!.getBoundingClientRect(), k = at.width / (root.current!.offsetWidth || 1);
    return { x: (r.left - at.left) / k, y: (r.top - at.top) / k, w: r.width / k, h: r.height / k };
  };
  const point = (i: number): void => {
    const thing = lit.things[i], b = lit.stands()[i] ?? null, { x, y, k } = lit.at;
    if (thing === undefined || b === null) return;
    later(0, () => {
      setOn(i);
      setSaid(null);
      setPeeks([{ to: thing.to, near: { x: x + b.x * k, y: y + b.y * k, w: b.w * k, h: b.h * k }, thing }]);
    });
  };
  const leaves = (level: number): void =>
    later(LEAVES_MS, () => {
      setPeeks((was) => (was.length > level ? was.slice(0, level) : was));
      if (level === 0) setOn(-1);
    });
  const onPointerOver = (e: PointerEvent): void => {
    if (e.pointerType === "touch") return;
    const at = e.target as Element;
    const says = at.closest<HTMLElement>("[data-say]");
    if (says !== null) setSaid({ text: says.dataset["say"]!, near: nearOf(says) });
    else if (said !== null) setSaid(null);
    const inPeek = at.closest<HTMLElement>("[data-wk-peek]");
    /** The answers that stay whatever comes of this: the one the pointer is in, and those it came from. */
    const level = inPeek === null ? 0 : Number(inPeek.dataset["wkPeek"]) + 1;
    const thing = at.closest<HTMLElement>("[data-lit]");
    if (thing !== null) {
      const i = Number(thing.dataset["lit"]);
      return i === on ? later(0, () => {}) : later(peeks.length > 0 ? NEXT_MS : 0, () => point(i));
    }
    const word = at.closest<HTMLElement>(WORDS), to = word === null ? null : leadOf(word);
    if (word !== null && to !== null && to !== page && w.at.has(to)) {
      if (peeks[level]?.to === to) return later(0, () => {});
      return later(WORD_MS, () => setPeeks((was) => [...was.slice(0, level), { to, near: nearOf(word), thing: null }]));
    }
    leaves(level);
  };
  const onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType === "touch" || (e.movementX === 0 && e.movementY === 0)) return;
    const row = (e.target as Element).closest<HTMLElement>("[data-n]");
    if (row !== null && Number(row.dataset["n"]) !== chosen) choose(Number(row.dataset["n"]));
  };

  // ---- what is pressed ----
  const onPointerDown = (e: PointerEvent): void => void (pressed.current = { on, finger: e.pointerType !== "mouse" });
  const onClick = (e: MouseEvent): void => {
    const at = e.target as Element, { finger } = pressed.current;
    const thing = at.closest<HTMLElement>("[data-lit]");
    if (thing !== null) {
      const i = Number(thing.dataset["lit"]);
      // A finger points with its first press and goes on with its second; keys have pointed by coming there.
      return finger && e.detail > 0 && pressed.current.on !== i ? point(i) : go(lit.things[i]?.to ?? null);
    }
    const says = at.closest<HTMLElement>("[data-say]");
    if (says !== null) return setSaid({ text: says.dataset["say"]!, near: nearOf(says) });
    setSaid(null);
    // By finger the words of a small card are the card's.
    const card = finger ? at.closest<HTMLElement>('.wk-cardbox[role="link"]') : null;
    const leads = card ?? at.closest<HTMLElement>("[data-to], [data-term]"), to = leads === null ? null : leadOf(leads);
    if (leads !== null && to !== null) {
      // A link asked for in a window of its own is the browser's.
      if (leads.tagName === "A" && (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0)) return;
      e.preventDefault();
      if (!w.at.has(to) && !to.startsWith("/")) return;
      if (leads.dataset["opens"] !== undefined) reading.open(to);
      return go(to);
    }
    if (at.closest("[data-wk-peek], button, input, select, label") !== null) return;
    // On the page the player was on, a press on the dark: it takes back what a finger has pointed at, else the wiki shuts.
    if (table && at.closest(".wk-table") !== null) return finger && on >= 0 ? clear() : nav.close();
    clear();
  };

  // ---- the keys ----
  const onKey = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const at = e.target instanceof Element ? e.target : null;
    if (e.key === "Escape") {
      e.preventDefault();
      return line === "" ? nav.back() : setLine("");
    }
    if (nav.looking()) return e.key.length === 1 ? e.preventDefault() : undefined;
    const typed = at === input.current;
    if (!typed && at?.closest("select, input, textarea") != null) return;
    if (found !== null) {
      const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0, last = found.order.length - 1;
      if (step !== 0) {
        e.preventDefault();
        return choose(Math.max(0, Math.min(last, chosen + step)));
      }
      const r = found.order[Math.min(chosen, last)];
      if (e.key === "Enter" && typed && r !== undefined) {
        e.preventDefault();
        return go(leadsTo(r));
      }
    }
    if (table && line === "" && /^Arrow/.test(e.key)) {
      const all = [...(root.current?.querySelectorAll<HTMLElement>("[data-lit]") ?? [])];
      if (all.length === 0) return;
      e.preventDefault();
      const here = all.findIndex((el) => Number(el.dataset["lit"]) === on), way = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      return all[here < 0 ? (way > 0 ? 0 : all.length - 1) : (here + way + all.length) % all.length]!.focus({ preventScroll: true });
    }
    if ((e.key === "Enter" || e.key === " ") && at instanceof HTMLElement && at.getAttribute("role") === "link") {
      e.preventDefault();
      return at.click();
    }
    // Whoever begins to type asks.
    if (!typed && e.key.length === 1 && e.key !== " ") input.current?.focus({ preventScroll: true });
  };
  const keys = useRef(onKey);
  keys.current = onKey;
  useEffect(() => {
    const take = (e: KeyboardEvent): void => keys.current(e);
    window.addEventListener("keydown", take);
    return () => window.removeEventListener("keydown", take);
  }, []);
  const onFocus = (e: { readonly target: EventTarget }): void => {
    const says = (e.target as Element).closest<HTMLElement>("[data-say]");
    if (says !== null && !pressed.current.finger) setSaid({ text: says.dataset["say"]!, near: nearOf(says) });
  };

  const tray = held.length > 0 && !table && place.on !== "side";
  const asks = props.answers ? (q: string) => <AskWhole q={q} /> : undefined;
  // What is pointed at changes at every move of the pointer, and nothing of the page with it.
  const { why, Plan } = props;
  const reads = useMemo(() => <PageAt key={page} place={place} lit={lit} why={why ?? null} Plan={Plan} />, [page, place, lit, why, Plan]);
  return (
    <FrameContext.Provider value={frame}>
      <style>{FRAME_CSS + (props.css ?? "")}</style>
      <div
        ref={root}
        className={cls("wk wk-root", tray && "wk-tray-on")}
        data-region="wiki"
        data-form={form}
        data-at-once=""
        role="dialog"
        aria-modal="true"
        aria-label="Wiki"
        onClick={onClick}
        onPointerDownCapture={onPointerDown}
        onPointerOver={onPointerOver}
        onPointerMove={onPointerMove}
        onPointerLeave={(e) => (e.pointerType === "touch" ? undefined : (setSaid(null), leaves(0)))}
        onFocus={onFocus}
      >
        <Shelf on={sectionOf(w, place)} home={!table} />
        <div className="wk-line">
          <label className="wk-ask">
            <FrameSign name="find" size={form === "phone" ? 20 : 25} />
            <input ref={input} className="wk-q" type="text" value={line} aria-label="Search the wiki" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" onChange={(e) => setLine(e.currentTarget.value)} />
            {line === "" && <Ghost table={table && lit.things.length > 0} />}
            {line !== "" && (
              <button type="button" className="wk-qx" aria-label="Clear" onClick={() => (setLine(""), input.current?.focus({ preventScroll: true }))}>
                <FrameSign name="x" size={17} />
              </button>
            )}
          </label>
          {props.shuts && (
            <button type="button" className="wk-shut" data-wk-shut="" aria-label="Close the wiki" onClick={nav.close}>
              <FrameSign name="x" size={20} />
            </button>
          )}
        </div>
        {table ? (
          <Table lit={lit} on={on} onPoint={(i) => i !== on && point(i)} />
        ) : (
          <main ref={leaf} className="wk-leaf" tabIndex={-1} onScroll={(e) => ((scrolls.current[stack.length - 1] = e.currentTarget.scrollTop), peeks.length > 0 && clear())}>
            {reads}
          </main>
        )}
        {line.trim() !== "" && <Found found={found} chosen={chosen} lit={lit} line={line} onChoose={choose} {...(asks === undefined ? {} : { more: asks })} />}
        {tray && <Tray />}
        {peeks.map((of, i) => (
          <Peek key={`${i}:${of.to}:${of.near.x}`} of={of} level={i} lit={lit} />
        ))}
        {said !== null && <Said text={said.text} near={said.near} />}
      </div>
    </FrameContext.Provider>
  );
}

/** What the line finds, asked for where the frame's context is not yet given. */
function useResultsIn(frame: Frame, line: string): Results | null {
  return useResults(line, frame);
}

/** The page of a place. */
function PageAt(props: { readonly place: Place; readonly lit: LitPage; readonly why: WikiRootProps["why"]; readonly Plan: ComponentType | undefined }): ReactNode {
  const { w, reached } = useFrame(), { opened } = useReading();
  const { place, Plan } = props;
  switch (place.on) {
    case "table": return null;
    case "side": return <SidePage cards={place.cards} />;
    case "question": return <QuestionPage q={place.q} />;
    case "why": return props.why == null ? <Nothing /> : <WhyPage reason={props.why.reason} state={props.why.state} />;
    case "nothing": return <Nothing />;
    case "section":
      switch (place.id) {
        case "how": return <HowPage />;
        case "cards": return <CardsPage />;
        case "decks": return <DecksPage />;
        case "foes": return <FoesPage />;
        case "relics": return <RelicsPage />;
        case "events": return <EventsPage />;
        case "words": return <WordsPage />;
        case "hints": return <HintsPage />;
        case "plan": return Plan === undefined ? <Nothing /> : <Plan />;
      }
    // eslint-disable-next-line no-fallthrough
    case "entry": {
      const { to, ask } = place, x = w.at.get(to), id = to.slice(2);
      const why = shutBy(x?.it, reached, opened, to);
      if (why !== null) return <Ahead to={to} why={why} act={x?.it.waits?.act} secret={x?.it.waits?.unsaid === true || x?.it.waits?.secret === true} />;
      switch (x?.kind) {
        case "c": return <CardPage id={id} ask={ask} />;
        case "e": return <FoePage id={id} ask={ask} lit={props.lit} />;
        case "r": return <RelicPage id={id} ask={ask} />;
        case "t": return <WordPage id={id} ask={ask} />;
        case "v": return <EventPage id={id} ask={ask} />;
        case "s": return <StopPage id={id} ask={ask} />;
        case "d": return <DeckPage id={id} ask={ask} />;
        case "u": return <OwnPage id={id} ask={ask} />;
        case undefined: return <Nothing />;
      }
    }
  }
}

const Nothing = () => (
  <div className="wk-prose">
    <Head name="Nothing here" />
    <p className="wk-big">The wiki has no page at this address. Type what you are looking for.</p>
  </div>
);

/** The question as it was typed, asked whole. */
const AskWhole = (props: { readonly q: string }) => (
  <a className="wk-row wk-whole" href="#/how" data-to={`${QUESTION}${props.q.trim()}`}>
    <span>
      <b>Ask it as it stands</b>
      <i>“{props.q.trim()}”</i>
    </span>
  </a>
);

/** The letters of a tab under its picture, and the way back over the shelf with its word, in the frame's px. */
const TAB = { desk: { word: 34, back: 38, most: 62 }, phone: { word: 17, back: 19, most: 30 } } as const;
/** A picture smaller than this says nothing: the tab is its word. */
const LEAST_PIC = 18;

/** The shelf: over it the page the player was on, small, whose press leads back to it (the page itself stands there, wiki/StepBack.tsx), and under it a tab for each section. */
function Shelf(props: { readonly on: SectionId | null; readonly home: boolean }) {
  const { w, form, box, close } = useFrame();
  const hole = holeOf(box, form), t = TAB[form];
  const pic = Math.min(t.most, Math.floor((box.h - ROOM[form].back.y - hole - t.back) / Math.max(1, w.sections.length) - t.word));
  return (
    <nav className="wk-rail" aria-label="Sections of the wiki">
      <button type="button" className="wk-back" data-wk-home="" onClick={close} style={props.home ? {} : { visibility: "hidden" }}>
        <span className="wk-hole" style={{ height: hole }} />
        <span className="wk-lab">Back</span>
      </button>
      <div className="wk-tabs">
        {w.sections.map((s) => {
          const own = w.e.sections[s]?.pic ?? null, cards = s === "cards" || s === "decks";
          return (
            <To key={s} to={`/${s}`} className={cls("wk-tab", cards && "wk-tab-cards", s === props.on && "wk-on")}>
              {pic >= LEAST_PIC && (cards ? <Pic pic={own} w={Math.round(pic * 0.72)} h={Math.round(pic * 0.86)} fit="cover" /> : <Pic pic={own} w={Math.round(pic * 1.3)} h={pic} />)}
              <b>{tabOf(w, s)}</b>
            </To>
          );
        })}
      </div>
    </nav>
  );
}

/** What stands in the search while nothing is typed: how to ask, and after it one question after another that has an answer. */
function Ghost(props: { readonly table: boolean }) {
  const { w, form } = useFrame();
  const all = [...(props.table ? [form === "phone" ? "Tap anything, or ask here" : "Point at anything, or ask here"] : []), ...(w.e.say.examples ?? [])];
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (all.length < 2 || document.documentElement.hasAttribute("data-frozen")) return;
    const t = setInterval(() => setAt((n) => n + 1), EXAMPLE_MS);
    return () => clearInterval(t);
  }, [all.length]);
  const says = all[at % Math.max(1, all.length)] ?? "Search";
  return (
    <span className="wk-ghost" aria-hidden="true">
      <span key={says}>{says}</span>
    </span>
  );
}
