// The wiki itself, the same in every game: the shelf with its sections, the line that is asked, and beside them the page
// the player was on or a page of the wiki's. A part of it only says where it leads (`data-wk-to`) or what it means
// (`data-wk-say`); here one listener for presses, one for what is pointed at and one for the keys do the rest.
//
// The owner, 2026-12-24: "Every game should have a wiki button and help so figure out a good consistent interface for that:
// every game wiki. […] I like search features. […] The wiki does need sections, like a how-to-play, card lists, event lists,
// that sort of thing. If it provides gameplay hints I think that's actually good."
//
// It knows no game and none of the shell's stores (draw.ts): the clients that are not the shell's draw it too.

import type { CSSProperties, ComponentType, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Reached, SectionId } from "../../../../wiki/src/entries.ts";
import { wayIn } from "../../../../wiki/src/entries.ts";
import type { Form, Size } from "../../layout/screens.ts";
import { sheetAsText } from "../../theme/text.ts";
import type { WhyBody } from "../ask-site.ts";
import { QUESTION } from "../places.ts";
import { ROOM, holeOf, holeWide, railOf, wikiForm } from "../room.ts";
import { Sign as FrameSign } from "../signs.tsx";
import { Head, Pic, To, cls } from "./bits.tsx";
import { FRAME_CSS } from "./css.ts";
import type { Draw } from "./draw.ts";
import { Found, leadsTo, useResults } from "./Found.tsx";
import type { Place, Wiki } from "./made.ts";
import { NOW, placeFrom, sectionOf, shutBy, tabOf } from "./made.ts";
import type { Near, PeekOf } from "./Peek.tsx";
import { Peek, Said } from "./Peek.tsx";
import { QuestionPage, WhyPage } from "./pages/answer.tsx";
import { CardPage, CardsPage, SidePage, Tray, filterOf } from "./pages/cards.tsx";
import { EventPage, EventsPage, StopPage } from "./pages/events.tsx";
import { Ahead, FoePage, FoesPage } from "./pages/foes.tsx";
import { DeckPage, DecksPage, HintsPage } from "./pages/hints.tsx";
import { HowPage, OwnPage } from "./pages/how.tsx";
import { NowPage } from "./pages/now.tsx";
import { RelicPage, RelicsPage } from "./pages/relics.tsx";
import { WordPage, WordsPage } from "./pages/words.tsx";
import type { Frame, LitPage } from "./state.ts";
import { FrameContext, pageOfLit, reading, useFrame, useGrown, useReading } from "./state.ts";
import { Table } from "./Table.tsx";

/** How the wiki is walked and left; the shell's is its store (wiki/store.ts). */
export type Nav = {
  /** Goes on to a place; null: the page the player was on. */
  readonly open: (page: string | null) => void;
  /** Back a place, where there is one before it. */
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
  /** The form of the client's own pages; a phone held upright has one of the wiki's (room.ts `wikiForm`). */
  readonly form: Form;
  readonly box: Size;
  readonly home: string;
  readonly nav: Nav;
  /** Opened by a mouse or a key: the caret stands in the search at once. A finger's keyboard would cover half the page. */
  readonly types: boolean;
  /** Nothing of the game's stands over it that shuts it: it has a way out of its own. */
  readonly shuts: boolean;
  /** The game's speaker, beside that way out: its music goes on while one reads. */
  readonly sound?: ReactNode;
  /** BACK leads from a page to the lit page it was opened from, and from there out; else out from anywhere. */
  readonly backToLit?: true;
  /** Nothing of the client's stands under it: it paints its own ground. */
  readonly ground?: true;
  readonly lost?: Frame["lost"];
  /** The page a run is planned on, in a game that has one. */
  readonly Plan?: ComponentType | undefined;
  readonly why?: { readonly reason: string; readonly state: WhyBody } | null;
  /** Whether something answers a question that is typed whole (wiki/ask.ts). */
  readonly answers: boolean;
  readonly tutorial?: Frame["tutorial"] | undefined;
};

/** How long the pointer rests on a word before its answer opens, and how long an answer waits for the pointer to come to it, ms. */
const WORD_MS = 90, LEAVES_MS = 170;
/** How long the pointer rests on a lit thing before its answer opens, ms: it may only cross that one on its way to another, or to the answer that is open. */
const LIT_MS = 60;
/** How long the pointer stays on a row that was found before its answer stands beside the list: on its way to that answer it crosses others. */
const ROW_MS = 70;

/** What has an answer of its own beside it when it is pointed at; a card, a row and a button say by themselves what they are. */
const WORDS = ".wk-k, .wk-rl a, .wk-allw a, .wk-wd dt a, [data-term]";
const leadOf = (el: Element): string | null => {
  const at = el.closest<HTMLElement>("[data-wk-to], [data-term]");
  return at === null ? null : (at.dataset["wkTo"] ?? `t:${at.dataset["term"]}`);
};

/**
 * Where the place over the shelf leads: out to the page the player was on, and from its list and back to it as it stands.
 * Regression (somebody new, 2026-12-24): BACK from the page of a thing pressed on the lit page shut the wiki, and for the
 * next thing one had to open it again; a client may ask for the lit page first (`backToLit`). Regression (a newcomer,
 * 2026-12-28): the page on that press is the game's, and it led to the lit one; where it does, its word has the question mark
 * that opens the lit page (`asks`).
 */
export function overShelf(at: { readonly stack: WikiRootProps["stack"]; readonly on: Place["on"]; readonly lit: boolean; readonly backToLit: boolean; readonly go: (page: string | null) => void; readonly nav: Pick<Nav, "back" | "close"> }): Over {
  const { stack, go, nav } = at, byLit = at.backToLit && at.lit && stack.includes(null);
  if (at.on === "table") return byLit && stack.length > 1 ? { out: nav.close } : { list: at.lit ? () => go(NOW) : null };
  if (at.on !== "now") return byLit ? { back: () => go(null), asks: true } : { back: nav.close };
  return { back: stack.at(-2) === null ? nav.back : () => go(null), asks: true };
}

/** What an address says of the list of cards is chosen before the list is drawn. */
function chooseBy(w: Wiki, page: string | null): void {
  const at = placeFrom(w, page);
  const chosen = at.on === "section" && at.id === "cards" ? filterOf(at.query) : null;
  if (chosen !== null) reading.set(chosen);
}

export function WikiRoot(props: WikiRootProps) {
  const { w, draw, stack, lit, reached, box, home, nav, lost } = props, form = wikiForm(box, props.form);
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
  /** Whether what the line finds is shown. A question that led to a page stands in the line without it, to be mended and asked again. */
  const [lists, setLists] = useState(false);
  /** The question that led to each place, by how deep it stands on the way back. */
  const questions = useRef<string[]>([]);
  const [chosen, choose] = useState(0);
  const [on, setOn] = useState(-1);
  const [peeks, setPeeks] = useState<readonly PeekOf[]>([]);
  const [said, setSaid] = useState<{ readonly text: string; readonly near: Near } | null>(null);
  const root = useRef<HTMLDivElement>(null), leaf = useRef<HTMLElement>(null), input = useRef<HTMLInputElement>(null);
  const waits = useRef<ReturnType<typeof setTimeout> | null>(null);
  const picks = useRef<{ readonly n: number; readonly at: ReturnType<typeof setTimeout> } | null>(null);
  /**
   * The press that is under way: what was pointed at as it came, whether a finger makes it, and whether it is on a lit thing.
   * The focus such a press gives points at nothing. Regression (2026-12-24, a phone): it opened the answer under the finger,
   * and the press that followed fell on the answer and shut it.
   */
  const pressed = useRef<{ readonly on: number; readonly finger: boolean; readonly lit: boolean }>({ on: -1, finger: false, lit: false });
  /** The lit thing that is to be pointed at once the page it stands on is there again. */
  const sought = useRef<number | null>(null);
  /** Where the mouse was last, and whether it has rested there since a thing or a page was shown: what comes to lie under it then is not pointed at. */
  const mouse = useRef<{ readonly x: number; readonly y: number; readonly rests: boolean } | null>(null);

  const later = (ms: number, does: () => void): void => {
    if (waits.current !== null) clearTimeout(waits.current);
    waits.current = null;
    if (ms === 0) does();
    else waits.current = setTimeout(does, ms);
  };
  /** What the mouse lies on from here on was brought under it, until it moves (`rests`). */
  const restsNow = (): void => void (mouse.current = { x: NaN, y: NaN, ...mouse.current, rests: true });
  const clear = (): void => later(0, () => (setOn(-1), setPeeks([]), setSaid(null)));
  const pick = (n: number | null): void => {
    if (picks.current?.n === n) return;
    if (picks.current !== null) clearTimeout(picks.current.at);
    picks.current = n === null ? null : { n, at: setTimeout(() => choose(n), ROW_MS) };
  };
  /** Goes on to a place; `asked`: the question that led there. */
  const go = (to: string | null, asked = ""): void => {
    clear();
    setLists(false);
    // The place that stands there already: only the question is over.
    if (to !== page) {
      const asks = questions.current.slice(0, stack.length);
      asks[stack.length] = asked;
      questions.current = asks;
    }
    chooseBy(w, to);
    nav.open(to);
  };
  /**
   * Leads to a thing: to where it stands on the page the player was on, lit, else to its page in the wiki.
   * The owner's Mac, 2026-12-24: "SEE IT, which leads to the thing on the page".
   */
  const see = (tos: readonly string[], page: string): void => {
    const now = lit.stands(), i = tos.map((to) => lit.things.findIndex((t, n) => (t.to === to || pageOfLit(t) === to) && now[n] != null)).find((n) => n >= 0) ?? -1;
    if (i < 0) return go(page, line);
    restsNow();
    clear();
    setLists(false);
    if (table) return pointAt(i);
    sought.current = i;
    go(null);
  };
  const pointAt = (i: number): void => {
    const el = root.current?.querySelector<HTMLElement>(`[data-wk-lit="${i}"]`);
    pressed.current = { on: -1, finger: false, lit: false };
    if (el == null) return;
    el.focus({ preventScroll: true });
    point(i);
  };
  const tutorial = props.tutorial;
  // Where the frame shuts itself, and on a phone held upright, no column of the game's signs stands over it.
  const right = props.shuts === true || form === "tall" ? 0 : (draw.right?.[form] ?? 0), wide = box.w - railOf(form) - 2 * ROOM[form].gut - right;
  const frame = useMemo(
    (): Frame => ({ w, draw, place, page, go, close: nav.close, form, box, leaf: wide, hard, reached, reasons: lit.reasons ?? [], home, ...(lost === undefined ? {} : { lost }), ...(tutorial === undefined ? {} : { tutorial }) }),
    [w, draw, place, page, nav, form, box.w, box.h, wide, hard, reached, lit.reasons, home, lost, tutorial],
  );
  useEffect(() => () => (clear(), pick(null)), []);
  useEffect(() => {
    // Regression (new players, 2026-12-27): a word was pressed, the page it led to had a name where the mouse lay, and that name's answer covered the page before a line of it was read.
    restsNow();
    clear();
    const i = sought.current;
    sought.current = null;
    if (i !== null && table) pointAt(i);
  }, [page, box.w, box.h]);
  // The page under it may have changed: what is pointed at there stays, by its number, while that is the same thing still.
  const things = useRef(lit.things);
  useEffect(() => {
    const was = things.current;
    things.current = lit.things;
    const page = (of: LitPage["things"]): string | null => (of[on] === undefined ? null : pageOfLit(of[on]));
    if (on >= 0 && page(was) !== page(lit.things)) clear();
  }, [lit.things]);
  // Opened again, the wiki is as hard as the run is.
  useEffect(() => () => reading.set({ hard: null }), []);

  // ---- where one was on a page, and who has the keys ----
  const scrolls = useRef<number[]>([]);
  const deep = useRef(stack.length);
  useLayoutEffect(() => {
    const back = stack.length < deep.current, el = leaf.current;
    deep.current = stack.length;
    // The question that led here stands in the line, on the way back too. (lasttrain's lead, 2026-12-24: "I would keep it standing, so one can mend it".)
    setLine(questions.current[stack.length - 1] ?? "");
    setLists(false);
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
  const found = useResults(lists ? line : "", frame, props.lit);
  useEffect(() => (pick(null), choose(0)), [line]);
  /** Asks what is typed: the lists come with it, and what was pointed at goes. */
  const ask = (q: string): void => {
    clear();
    setLine(q);
    setLists(true);
  };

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
  /**
   * Whether the mouse rests where it was as a thing was shown. A browser says "over" of whatever the page has brought under it,
   * too. Regression (the lead of the card games, 2026-12-24): SEE IT lit the thing, and a moment later what had come to lie
   * under the mouse that had not moved took its place.
   */
  const rests = (e: PointerEvent): boolean => {
    const was = mouse.current;
    // Shown by a key before the mouse was ever seen here: its first move of its own says where it is.
    const still = was?.rests === true && (Number.isNaN(was.x) ? e.type !== "pointermove" || (e.movementX === 0 && e.movementY === 0) : Math.hypot(e.clientX - was.x, e.clientY - was.y) < 2);
    if (!still) mouse.current = { x: e.clientX, y: e.clientY, rests: false };
    return still;
  };
  const onPointerOver = (e: PointerEvent): void => {
    if (e.pointerType === "touch" || rests(e)) return;
    const at = e.target as Element;
    const says = at.closest<HTMLElement>("[data-wk-say]");
    if (says !== null) setSaid({ text: says.dataset["wkSay"]!, near: nearOf(says) });
    else if (said !== null) setSaid(null);
    const inPeek = at.closest<HTMLElement>("[data-wk-peek]");
    /** The answers that stay whatever comes of this: the one the pointer is in, and those it came from. */
    const level = inPeek === null ? 0 : Number(inPeek.dataset["wkPeek"]) + 1;
    const thing = at.closest<HTMLElement>("[data-wk-lit]");
    if (thing !== null) {
      const i = Number(thing.dataset["wkLit"]);
      // Regression (a player by hand, 2026-12-28): the first answer came at once, of the foe crossed on the way to the one meant, and lay over that one.
      return i === on ? later(0, () => {}) : later(LIT_MS, () => point(i));
    }
    const word = at.closest<HTMLElement>(WORDS), to = word === null ? null : leadOf(word);
    if (word !== null && to !== null && to !== page && w.at.has(to)) {
      if (peeks[level]?.to === to) return later(0, () => {});
      return later(WORD_MS, () => setPeeks((was) => [...was.slice(0, level), { to, near: nearOf(word), thing: null }]));
    }
    leaves(level);
  };
  const onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType === "touch") return;
    // The first move after a rest points at what lies there by then.
    if (mouse.current?.rests === true) return onPointerOver(e);
    rests(e);
    if (e.movementX === 0 && e.movementY === 0) return;
    const row = (e.target as Element).closest<HTMLElement>("[data-wk-n]"), n = row === null ? chosen : Number(row.dataset["wkN"]);
    pick(n === chosen ? null : n);
  };

  // ---- what is pressed ----
  const onPointerDown = (e: PointerEvent): void => void (pressed.current = { on, finger: e.pointerType !== "mouse", lit: (e.target as Element).closest("[data-wk-lit]") !== null });
  const onClick = (e: MouseEvent): void => {
    const at = e.target as Element, { finger, on: was } = pressed.current;
    pressed.current = { ...pressed.current, lit: false };
    const thing = at.closest<HTMLElement>("[data-wk-lit]");
    if (thing !== null) {
      const i = Number(thing.dataset["wkLit"]);
      setLists(false);
      // A finger points with its first press and goes on with its second; keys have pointed by coming there.
      return finger && e.detail > 0 && was !== i ? point(i) : go(lit.things[i] === undefined ? null : pageOfLit(lit.things[i]));
    }
    const asks = at.closest<HTMLElement>("[data-wk-ask]");
    if (asks !== null) {
      ask(asks.dataset["wkAsk"]!);
      if (!finger) input.current?.focus({ preventScroll: true });
      return;
    }
    const seen = at.closest<HTMLElement>("[data-wk-see]");
    if (seen !== null) return see(seen.dataset["wkSee"]!.split(" "), seen.dataset["wkElse"]!);
    const says = at.closest<HTMLElement>("[data-wk-say]");
    if (says !== null) return setSaid({ text: says.dataset["wkSay"]!, near: nearOf(says) });
    setSaid(null);
    // By finger the words of a small card are the card's.
    const card = finger ? at.closest<HTMLElement>('.wk-cardbox[role="link"]') : null;
    const leads = card ?? at.closest<HTMLElement>("[data-wk-to], [data-term]"), to = leads === null ? null : leadOf(leads);
    if (leads !== null && to !== null) {
      // A link asked for in a window of its own is the browser's.
      if (leads.tagName === "A" && (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0)) return;
      e.preventDefault();
      if (!w.at.has(wayIn(to).to) && !to.startsWith("/")) return;
      if (leads.dataset["wkOpens"] !== undefined) reading.open(wayIn(to).to);
      return go(to, at.closest("[data-wk-found]") === null ? "" : line);
    }
    if (at.closest("[data-wk-peek], [data-wk-found], button, input, select, label") !== null) return;
    // Beside what was found: only that goes.
    if (lists) return setLists(false);
    // On the page the player was on, a press on the dark: it takes back what a finger has pointed at, else the wiki shuts.
    if (table && at.closest(".wk-table") !== null) return finger && on >= 0 ? clear() : nav.close();
    clear();
  };

  // ---- the keys ----
  const onKey = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const at = e.target instanceof Element ? e.target : null;
    pressed.current = { ...pressed.current, lit: false };
    // Out of the wiki in one press, from wherever one is in it. (lasttrain's lead, 2026-12-24: "out in one press from anywhere, please, back with the arrow or BACK".)
    if (e.key === "Escape") {
      e.preventDefault();
      return nav.close();
    }
    if (nav.looking()) return e.key.length === 1 ? e.preventDefault() : undefined;
    const typed = at === input.current;
    // The key that opened it shuts it, where it begins no question: W does begin one ("what does…").
    if (e.key === "?" && line === "" && (typed || at?.closest("select, input, textarea") == null)) {
      e.preventDefault();
      return nav.close();
    }
    if (!typed && at?.closest("select, input, textarea") != null) return;
    // Back a page, where nothing is typed that it could take a letter from.
    if (e.key === "Backspace" && !lists && !e.repeat && (!typed || line === "")) {
      e.preventDefault();
      return stack.length > 1 ? nav.back() : undefined;
    }
    if (typed && !lists && line !== "" && (e.key === "Enter" || e.key === "ArrowDown")) {
      e.preventDefault();
      return setLists(true);
    }
    if (found !== null) {
      const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0, last = found.order.length - 1;
      if (step !== 0) {
        e.preventDefault();
        return choose(Math.max(0, Math.min(last, chosen + step)));
      }
      const r = found.order[Math.min(chosen, last)];
      if (e.key === "Enter" && typed && r !== undefined) {
        e.preventDefault();
        return go(leadsTo(r), line);
      }
    }
    if (table && !lists && /^Arrow/.test(e.key)) {
      const all = [...(root.current?.querySelectorAll<HTMLElement>("[data-wk-lit]") ?? [])];
      if (all.length === 0) return;
      e.preventDefault();
      const here = all.findIndex((el) => Number(el.dataset["wkLit"]) === on), way = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      return all[here < 0 ? (way > 0 ? 0 : all.length - 1) : (here + way + all.length) % all.length]!.focus({ preventScroll: true });
    }
    if ((e.key === "Enter" || e.key === " ") && at instanceof HTMLElement && at.getAttribute("role") === "link") {
      e.preventDefault();
      return at.click();
    }
    // Whoever begins to type asks, and asks anew: what stood in the line gives way.
    if (!typed && e.key.length === 1 && e.key !== " ") {
      input.current?.focus({ preventScroll: true });
      if (!lists) input.current?.select();
    }
  };
  const keys = useRef(onKey), backs = useRef(nav.back);
  keys.current = onKey;
  backs.current = nav.back;
  useEffect(() => {
    const take = (e: KeyboardEvent): void => keys.current(e);
    // A mouse's own way back is the wiki's while it is open: the browser's would leave the game.
    const button = (e: globalThis.MouseEvent): void => {
      if (e.button !== 3) return;
      e.preventDefault();
      if (e.type === "mouseup") backs.current();
    };
    window.addEventListener("keydown", take);
    window.addEventListener("mousedown", button);
    window.addEventListener("mouseup", button);
    return () => {
      window.removeEventListener("keydown", take);
      window.removeEventListener("mousedown", button);
      window.removeEventListener("mouseup", button);
    };
  }, []);
  const onFocus = (e: { readonly target: EventTarget }): void => {
    const says = (e.target as Element).closest<HTMLElement>("[data-wk-say]");
    if (says !== null && !pressed.current.finger) setSaid({ text: says.dataset["wkSay"]!, near: nearOf(says) });
  };

  const over = overShelf({ stack, on: place.on, lit: lit.things.length > 0, backToLit: props.backToLit === true, go, nav });
  const tray = held.length > 0 && !table && place.on !== "side";
  const asks = props.answers ? (q: string) => <AskWhole q={q} /> : undefined;
  // What is pointed at changes at every move of the pointer, and nothing of the page with it.
  const { why, Plan } = props;
  const reads = useMemo(() => <PageAt key={page} place={place} lit={lit} why={why ?? null} Plan={Plan} />, [page, place, lit, why, Plan]);
  const sheet = useMemo(() => sheetAsText(FRAME_CSS + (props.css ?? ""), AS_SHELF), [props.css]);
  return (
    <FrameContext.Provider value={frame}>
      <style>{sheet}</style>
      <div
        ref={root}
        className={cls("wk wk-root", props.ground === true && "wk-grounded", tray && "wk-tray-on")}
        data-region="wiki"
        data-form={form}
        data-at-once=""
        style={right === 0 ? undefined : ({ "--w-right": `${right}px` } as CSSProperties)}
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
        {form === "tall" ? <Foot on={sectionOf(w, place)} over={over} /> : <Shelf form={form} on={sectionOf(w, place)} over={over} />}
        <div className="wk-line">
          <label className="wk-ask">
            {stack.length > 1 ? (
              <button type="button" className="wk-prev" data-wk-prev="" aria-label="Back a page" onClick={nav.back}>
                <FrameSign name="back" size={form !== "desk" ? 20 : 25} />
              </button>
            ) : (
              <FrameSign name="find" size={form !== "desk" ? 20 : 25} />
            )}
            <input ref={input} className="wk-q" type="text" value={line} aria-label="Search the wiki" autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go" onChange={(e) => ask(e.currentTarget.value)} onFocus={() => line !== "" && setLists(true)} />
            {line === "" && <Ghost />}
            {line !== "" && (
              <button type="button" className="wk-qx" aria-label="Clear" onClick={() => (ask(""), input.current?.focus({ preventScroll: true }))}>
                <FrameSign name="x" size={17} />
              </button>
            )}
          </label>
          {props.shuts && (
            <>
              {props.sound}
              <button type="button" className="wk-shut" data-wk-shut="" aria-label="Close the wiki" onClick={nav.close}>
                <FrameSign name="x" size={20} />
              </button>
            </>
          )}
        </div>
        {table ? (
          <Table lit={lit} on={on} onPoint={(i) => i !== on && !pressed.current.lit && point(i)} />
        ) : (
          <main ref={leaf} className="wk-leaf" {...(place.on === "entry" ? { "data-wiki-page": place.to } : {})} tabIndex={-1} onScroll={(e) => ((scrolls.current[stack.length - 1] = e.currentTarget.scrollTop), restsNow(), peeks.length > 0 ? clear() : later(0, () => {}))}>
            {reads}
          </main>
        )}
        {lists && line.trim() !== "" && <Found found={found} chosen={chosen} lit={lit} line={line} {...(asks === undefined ? {} : { more: asks })} />}
        {tray && <Tray />}
        {peeks.map((of, i) => (
          <Peek key={`${i}:${of.to}:${of.near.x}`} of={of} level={i} lit={lit} />
        ))}
        {said !== null && <Said text={said.text} near={said.near} />}
      </div>
    </FrameContext.Provider>
  );
}

/** The page of a place. */
function PageAt(props: { readonly place: Place; readonly lit: LitPage; readonly why: WikiRootProps["why"]; readonly Plan: ComponentType | undefined }): ReactNode {
  const { w, reached } = useFrame(), { opened } = useReading();
  const { place, Plan } = props;
  switch (place.on) {
    case "table": return null;
    case "now": return <NowPage lit={props.lit} />;
    case "side": return <SidePage cards={place.cards} />;
    case "question": return <QuestionPage q={place.q} lit={props.lit} />;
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
        case "words": return <WordsPage asked={place.query.get("sign") === null ? null : `/words?sign=${place.query.get("sign")}`} />;
        case "hints": return <HintsPage asked={place.query.get("hint") === null ? null : `/hints?hint=${place.query.get("hint")}`} />;
        case "plan": return Plan === undefined ? <Nothing /> : <Plan />;
      }
    case "entry": {
      const { to, ask, way } = place, x = w.at.get(to), id = to.slice(2);
      const why = shutBy(x?.it, reached, opened, to);
      if (why !== null) return <Ahead to={to} why={why} act={x?.it.waits?.act} secret={x?.it.waits?.unsaid === true || x?.it.waits?.secret === true} />;
      switch (x?.kind) {
        case "c": return <CardPage id={id} ask={ask} />;
        case "e": return <FoePage id={id} ask={ask} lit={props.lit} />;
        case "r": return <RelicPage id={id} ask={ask} />;
        case "t": return <WordPage id={id} ask={ask} />;
        case "v": return <EventPage id={id} ask={ask} way={way} />;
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
  <a className="wk-row wk-whole" href="#/how" data-wk-to={`${QUESTION}${props.q.trim()}`}>
    <span>
      <b>Ask it as it stands</b>
      <i>“{props.q.trim()}”</i>
    </span>
  </a>
);

/** The letters of a tab under its picture, and the way back over the shelf with its word, in the frame's px. `px`: how large its letters are at the most, `bare` where they stand alone, and `edge` how far from the shelf's edges they keep. */
const TAB = { desk: { word: 34, back: 38, most: 62, px: 17, bare: 19, edge: 7 }, phone: { word: 17, back: 24, most: 30, px: 13, bare: 15, edge: 4 } } as const;
/** How high a picture is over its word along the foot. */
const FOOT_PIC = 30;
/** A picture smaller than this says nothing: the tab is its word, which may stand in two lines. */
const LEAST_PIC = 24;
/** How high a line of that is, of its letters' size. */
const TAB_LINE = 1.05;

/** Whose letters the shelf sizes itself, as large as it is wide for (`useTabWords`); along the foot of an upright phone they grow with the text. */
const AS_SHELF = /^(?![^]*="tall")[^]*\.wk-tab b\b/;

/**
 * The words of the tabs in one size, the largest in which the longest of them stands clear of the shelf's edges: `px`, or what
 * the game's dress says, as much more as the player has the text (`grown`), and `most` where the rows are low.
 * Regression (a stranger on a phone, 2026-12-24): with the text at Largest these alone stayed at 13 px.
 */
function useTabWords({ px, edge, most, grown }: { readonly px: number; readonly edge: number; readonly most: number; readonly grown: (px: number) => number }, anew: readonly unknown[]) {
  const tabs = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = tabs.current;
    if (el === null) return;
    let live = true;
    const words = [...el.querySelectorAll<HTMLElement>(".wk-tab b")];
    const tenth = (size: number): string => `${Math.floor(10 * size) / 10}px`;
    const sheet = (size: number): void => el.style.setProperty("--w-tab", tenth(size));
    const each = (size: number | null): void => words.forEach((b) => (b.style.fontSize = size === null ? "" : tenth(size)));
    // A name in two lines is as wide as it may be, and one word too long for that stands out of it.
    const widest = (): number => Math.max(1, ...words.map((b) => Math.max(b.offsetWidth, b.scrollWidth)));
    const fit = (): void => {
      if (!live || words.length === 0) return;
      each(null);
      sheet(px);
      const own = Number.parseFloat(getComputedStyle(words[0]!).fontSize) || px, larger = Math.min(grown(own), Math.max(own, most)), more = larger > own;
      // A size the game's dress says stands as it is, or larger.
      const least = own === px ? 0 : own, draw = more ? each : sheet, room = el.clientWidth - 2 * edge;
      if (more) each(larger);
      // Letters a tenth smaller are not always a tenth narrower: a browser may round each to whole px.
      for (let size = larger, tries = 0; tries < 6 && size > least && widest() > room; tries++) draw((size = Math.max(least, Math.min(size - 0.2, (size * room) / widest()))));
    };
    fit();
    // The game's letters may come after the page.
    void document.fonts?.ready.then(fit);
    return () => void (live = false);
  }, [px, edge, most, grown(px), ...anew]);
  return tabs;
}

/** A row that slides where it has no room: the chosen tab comes into sight, and the row says at which of its ends there is more of it. */
function useSlides(on: SectionId | null, anew: readonly unknown[]) {
  const row = useRef<HTMLDivElement>(null);
  const look = (): void => {
    const el = row.current;
    if (el === null) return;
    el.toggleAttribute("data-wk-before", el.scrollLeft > 2);
    el.toggleAttribute("data-wk-after", el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  };
  useLayoutEffect(() => {
    let live = true;
    const show = (): void => {
      const el = row.current, tab = el?.querySelector<HTMLElement>(".wk-on");
      if (!live || el === null) return;
      if (tab != null) el.scrollLeft = tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2;
      look();
    };
    show();
    void document.fonts?.ready.then(show);
    return () => void (live = false);
  }, [on, ...anew]);
  return { row, look };
}

function Tab(props: { readonly s: SectionId; readonly on: boolean; /** How high its picture is; null: it has its word alone. */ readonly pic: number | null }) {
  const { w } = useFrame();
  const { s, pic } = props, own = w.e.sections[s]?.pic ?? null;
  // A card stands for the cards as the first of a pile; any other picture as it is.
  const cards = own?.startsWith("c:") === true && (s === "cards" || s === "decks");
  return (
    <To to={`/${s}`} className={cls("wk-tab", cards && "wk-tab-cards", props.on && "wk-on")}>
      {pic !== null && (cards ? <Pic pic={own} w={Math.round(pic * 0.72)} h={Math.round(pic * 0.86)} fit="cover" /> : <Pic pic={own} w={Math.round(pic * 1.3)} h={pic} />)}
      <b>{tabOf(w, s)}</b>
    </To>
  );
}

/** What the place over the shelf does: on the lit page it leads to its list, where there is anything on it, and elsewhere back. */
type Over = { readonly list: (() => void) | null } | { readonly back: () => void; /** To the lit page, and not out of the wiki. */ readonly asks?: true } | { /** Out of the wiki, from the lit page one has come back to. */ readonly out: () => void };

/** What stands over the shelf on the lit page: the way to its list, for whoever would rather read than point; or, once one has come back to it from a page, the way out. */
const Beside = (props: { readonly over: Exclude<Over, { readonly back: () => void }>; readonly pic: (name: "list" | "back") => ReactNode }) => {
  const { over, pic } = props, out = "out" in over, does = out ? over.out : over.list;
  return does === null ? null : (
    <button type="button" className="wk-back wk-aslist" {...(out ? { "data-wk-home": "" } : { "data-wk-aslist": "" })} onClick={does}>
      {pic(out ? "back" : "list")}
      <span className="wk-lab">{out ? "Back" : "As a list"}</span>
    </button>
  );
};

/** The shelf of a phone held upright: a row along the foot, the page the player was on small at its beginning. */
function Foot(props: { readonly on: SectionId | null; readonly over: Over }) {
  const { w, form, box } = useFrame(), { over } = props;
  const { row, look } = useSlides(props.on, [w, box.w, "back" in over]);
  return (
    <nav className="wk-rail" aria-label="Sections of the wiki">
      {"back" in over ? (
        <button type="button" className="wk-back" data-wk-home="" aria-label="Back" onClick={over.back}>
          <span className="wk-hole" style={{ width: holeWide(box, form), height: holeOf(box, form) }} />
          {over.asks && <i className="wk-asks">?</i>}
        </button>
      ) : (
        <Beside over={over} pic={(name) => <FrameSign name={name} size={FOOT_PIC} />} />
      )}
      <div className="wk-tabs" ref={row} onScroll={look}>
        {w.sections.map((s) => (
          <Tab key={s} s={s} on={s === props.on} pic={FOOT_PIC} />
        ))}
      </div>
    </nav>
  );
}

/** The shelf: over it the page the player was on, small, whose press leads back to it (the page itself stands there, wiki/StepBack.tsx), or on that page the way to its list, and under it a tab for each section. */
function Shelf(props: { readonly form: Form; readonly on: SectionId | null; readonly over: Over }) {
  const { w, box } = useFrame(), { form, over } = props, grown = useGrown();
  const hole = holeOf(box, form), t = TAB[form], back = grown(t.back);
  // How high each tab is, and what is left of that for a picture over its word.
  const high = (box.h - ROOM[form].back.y - hole - back) / Math.max(1, w.sections.length);
  const pic = Math.min(t.most, Math.floor(high - grown(t.word))), drawn = pic >= LEAST_PIC;
  const tabs = useTabWords({ px: drawn ? t.px : t.bare, edge: t.edge, most: drawn ? Infinity : (high - 4) / (2 * TAB_LINE), grown }, [w]);
  return (
    <nav className="wk-rail" aria-label="Sections of the wiki">
      {"back" in over ? (
        <button type="button" className="wk-back" data-wk-home="" onClick={over.back}>
          <span className="wk-hole" style={{ height: hole }} />
          <span className="wk-lab">
            {over.asks && <i className="wk-asks">?</i>}
            Back
          </span>
        </button>
      ) : "list" in over && over.list === null ? (
        <span className="wk-back" style={{ height: hole + back }} />
      ) : (
        <Beside
          over={over}
          pic={(name) => (
            <span className="wk-hole" style={{ height: hole }}>
              <FrameSign name={name} size={Math.round(hole * 0.7)} />
            </span>
          )}
        />
      )}
      <div className="wk-tabs" {...(drawn ? {} : { "data-wk-bare": "" })} ref={tabs}>
        {w.sections.map((s) => (
          <Tab key={s} s={s} on={s === props.on} pic={drawn ? pic : null} />
        ))}
      </div>
    </nav>
  );
}

/** What the line asks while nothing is typed. The owner's Mac, 2026-12-24: "The line at the top says "What do you want to know?"". */
const ASKS = "What do you want to know?";
const Ghost = () => (
  <span className="wk-ghost" aria-hidden="true">
    {ASKS}
  </span>
);
