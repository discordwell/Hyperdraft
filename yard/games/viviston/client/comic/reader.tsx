// The comic, read. On a desk the whole page stands there, large, and one press turns it. On a phone held across the eye
// goes from panel to panel; held upright it shows the page, and a tap goes into a panel. SKIP is always there. A page
// is fetched while the one before it is read, and nothing of it is seen before it is turned to. One that is turned to before
// its paintings are here comes with their small copies, and they are laid over those (`art.ts`; asked for so, 2026-12-26).

import type { MouseEvent, PointerEvent, ReactNode } from "react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { INTRO } from "../../story/comic/intro.ts";
import { type As, save } from "./save.ts";
import { CLEARS, type Open, closeAlbum } from "./album.ts";
import { artOf, copiesCome, filesOf, isReady, laysIn, leavesOut, onComing, ready } from "./art.ts";
import { ALBUM_CSS } from "./css.ts";
import { FACE, drawn } from "./draw.ts";
import { Lay, useLaid } from "./layout.tsx";
import letters from "./letters.woff2";
import { type Heard, SoundSign } from "../mute.tsx";
import { type Look, type Room, looks, lying, meantBy, readsWhole, wordsIn } from "./looks.ts";
import { type Box, PAGE, type Page, type Panel, plain } from "./page.ts";

const face = typeof document === "undefined" ? null : new FontFace(FACE, `url("${letters}")`);
if (face !== null) document.fonts.add(face);
/** So long a page's paintings are waited for as it opens or is turned to; then it comes with what stands for them. */
const SOON = 700;
const after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
/** The letters and the first page, or the small copies of it. */
export const comes = (page: Page | undefined): Promise<unknown> => Promise.all([face?.load(), Promise.race([ready(page), Promise.all([copiesCome(), after(SOON)])])]);
/** The intro, before anybody has pressed for it: its letters and copies, its first page and then its second. */
export const introAhead = async (): Promise<void> => { await Promise.all([face?.load(), copiesCome(), ready(INTRO[0])]); await ready(INTRO[1]); };
/** All that its other pages show, in their order. */
export const introFiles = filesOf(INTRO.slice(2));
if (typeof document !== "undefined" && document.getElementById("hf-album-css") === null) document.head.append(Object.assign(document.createElement("style"), { id: "hf-album-css", textContent: ALBUM_CSS }));

type Mode = "desk" | "across" | "tall";
/** Where one is: the page, and the stop on it; null: all of the page. */
type At = { readonly page: number; readonly stop: number | null };

const WORDS = { skip: "Skip", close: "Close", back: "Back", next: "Next", picture: "Save as a picture", pdf: "Save as a PDF", saves: "Saving", failed: "It could not be saved here", late: "Loading" } as const;
const ALL: Box = [0, 0, PAGE.w, PAGE.h];

const useWindow = (): { readonly w: number; readonly h: number } => {
  const now = (): { w: number; h: number } => ({ w: innerWidth, h: innerHeight }), [size, set] = useState(now);
  useEffect(() => { const on = (): void => set(now()); addEventListener("resize", on); return () => removeEventListener("resize", on); }, []);
  return size;
};

/** How a page comes in, `k` as fast as the player has it. */
function enter(el: HTMLElement, page: Page, back: boolean, k: number): void {
  if (k === 0) return;
  const go = (from: Keyframe, ms: number, easing = "cubic-bezier(.2, .7, .2, 1)"): void => void el.animate([from, {}], { duration: ms * k, easing, composite: "add" });
  const shown = (ms: number): void => void el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms * k, easing: "ease-out" });
  const w = el.offsetWidth, h = el.offsetHeight, grown = (s: number): Keyframe => ({ transform: `translate(${(w * (1 - s)) / 2}px, ${(h * (1 - s)) / 2}px) scale(${s})` });
  if (back) { go({ transform: `translateX(${-w * 0.05}px)` }, 220); shown(160); return; }
  switch (page.comes) {
    case "settles": go(grown(1.035), 700); shown(420); break;
    case "nears": go(grown(0.95), 520); shown(220); break;
    case "cuts": go(grown(1.025), 110, "ease-out"); break;
    case "turns": go({ transform: `translateX(${w * 0.07}px)` }, 260); shown(180); break;
    // One after the other, so that the eye goes along with them; the last keeps him waiting a little.
    case "deals": el.querySelectorAll<SVGGElement>("g[data-panel]").forEach((g, i, all) => void g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130 * k, delay: (100 * i + (i === all.length - 1 ? 260 : 0)) * k, easing: "ease-out", fill: "backwards" })); break;
  }
}

const FAR: Box = [-3000, -3000, 7200, 7600];
const Fill = ({ box: [x, y, w, h], more = 0, fill }: { readonly box: Box; readonly more?: number; readonly fill?: string }): ReactNode => <rect x={x - more} y={y - more} width={w + 2 * more} height={h + 2 * more} {...(fill === undefined ? {} : { fill })} />;
/** Only what is looked at is lit. What was read before is still faintly there, and what was not read yet cannot be seen at all. */
function Dark({ page, look }: { readonly page: Page; readonly look: Look }): ReactNode {
  const lit = page.panels.filter((p) => look.on.includes(p.id)), last = Math.max(...lit.map((p) => page.panels.indexOf(p))), read = page.panels.slice(0, last).filter((p) => !lit.includes(p));
  if (lit.some((p) => p.line === "bare")) return null;
  const all = (of: readonly Panel[]): ReactNode => of.map((p) => <Fill key={p.id} box={p.box} more={p.line === "bare" ? 0 : (p.inset ?? 0) + 3} fill="#000" />);
  return (
    <svg className="hf-album-dark" viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} aria-hidden="true">
      {(["none", "faint"] as const).map((is) => <mask key={is} id={`hf-dark-${is}`} maskUnits="userSpaceOnUse" x={FAR[0]} y={FAR[1]} width={FAR[2]} height={FAR[3]}><Fill box={FAR} fill="#fff" />{all(lit)}{is === "none" && all(read)}</mask>)}
      <g mask="url(#hf-dark-none)"><Fill box={FAR} /></g>
      <g mask="url(#hf-dark-faint)" data-is="read"><Fill box={FAR} /></g>
    </svg>
  );
}

/** What the page shows and says, for whoever has it read out. */
const Aloud = ({ page }: { readonly page: Page }): ReactNode => (
  <ol className="hf-unseen">{page.panels.map((p) => <li key={p.id}>{p.sees}{(p.says ?? []).filter((b) => b.faint !== true).map((b, i) => <span key={i}>{b.who === "" ? ` ${plain(b.text)}` : ` ${b.who}: “${plain(b.text)}”`}</span>)}</li>)}</ol>
);

/** Both ways to keep it, at the foot of the ground beside the page. */
function Saves({ pages, name }: { readonly pages: readonly Page[]; readonly name: string }): ReactNode {
  const [at, set] = useState<As | "failed" | null>(null);
  const keep = (as: As): void => { set(as); void Promise.all(pages.map(ready)).then(() => save(pages, name, as)).then(() => set(null), () => set("failed")); };
  return <span className="hf-album-saves">{(["picture", "pdf"] as const).map((as) => <button key={as} type="button" disabled={at === "picture" || at === "pdf"} onClick={() => keep(as)}>{at === as ? `${WORDS.saves}…` : WORDS[as]}</button>)}{at === "failed" && <i role="status">{WORDS.failed}</i>}</span>;
}
const Way = ({ to }: { readonly to: "back" | "next" }): ReactNode => <svg viewBox="0 0 30 44" aria-hidden="true"><path d={to === "back" ? "M22 5L7 22L22 39" : "M8 5L23 22L8 39"} /></svg>;

/** `heard`: whose sound it is; the comic's own bench has none. */
export function Reader({ open, motion = 1, heard }: { readonly open: Open; readonly motion?: number; readonly heard?: Heard }): ReactNode {
  const { pages: given, why, on: goesOn, leaves = false } = open, laid = useLaid(given), pages = laid.pages;
  const { w, h } = useWindow(), mode: Mode = readsWhole({ w: w - 150, h: h - 24 }) ? "desk" : w / h < 0.82 ? "tall" : "across";
  const room: Room = mode === "desk" ? { x: 75, y: 12, w: w - 150, h: h - 24 } : mode === "across" ? { x: 6, y: 6, w: w - 12, h: h - 12 } : { x: 6, y: 52, w: w - 12, h: h - 116 };
  const [at, setAt] = useState<At>({ page: Math.min(open.at ?? 0, given.length - 1), stop: null }), page = pages[at.page]!, came = useRef<"on" | "back">("on");
  const stops = useMemo(() => (mode === "desk" ? [] : looks(page, room)), [page, mode, room.w, room.h]);
  // A phone that is turned stays at the panel it was at, or shows the page.
  const stop = mode === "desk" ? null : mode === "across" ? Math.min(at.stop ?? 0, stops.length - 1) : at.stop === null ? null : Math.min(at.stop, stops.length - 1);
  const look = stop === null ? null : stops[stop]!, box = look?.box ?? ALL;
  // Where the two buttons begin that lie over the page of a phone held across.
  const signs = useRef<HTMLSpanElement>(null), [corner, reach] = useState<{ readonly x: number; readonly y: number } | null>(null);
  useLayoutEffect(() => { const it = signs.current?.getBoundingClientRect(); reach(mode !== "across" || it === undefined || it.width === 0 ? null : { x: it.left - 3, y: it.bottom + 2 }); }, [mode, w, h, why, leaves]);
  const { s, x, y } = useMemo(() => lying(box, room, look === null ? [] : wordsIn(page, look), corner), [page, look, box, room.x, room.y, room.w, room.h, corner]);

  const el = useRef<HTMLDivElement>(null), section = useRef<HTMLElement>(null), was = useRef<{ readonly page: number; readonly x: number; readonly y: number; readonly s: number; readonly w: number } | null>(null), waits = useRef(0);
  useEffect(() => open.sees?.(given[at.page]!.id), [open, given, at.page]);
  const [again, draws] = useState(0), art = useMemo(() => drawn(page, { art: artOf }), [page, again]);
  useEffect(() => { const out = leavesOut(page), lays = (): void => { if (el.current !== null) laysIn(el.current, motion); if (out && !leavesOut(page)) draws((n) => n + 1); }; lays(); return onComing(lays); }, [art, page, motion]);

  // A balloon that reaches over from the panel beside it would lie in the lit one as a scrap of white. A panel that is set into the lit one keeps its words.
  /** Where the sign that goes back lies on a phone held across: at the middle of the left edge, or where no words are. On a caption of four lines it lay on a letter (2026-12-27). */
  const [turnAt, turns] = useState<number | null>(null);
  useLayoutEffect(() => {
    const set = (id: string | null): boolean => page.panels.find((p) => p.id === id)?.inset !== undefined;
    const lit = look === null ? [] : page.panels.filter((p) => look.on.includes(p.id)).map((p) => p.box);
    const words: Box[] = [];
    el.current?.querySelectorAll<SVGGElement>("g[data-panel] > [data-balloon]").forEach((g) => {
      const { x: a, y: b, width: c, height: d } = g.getBBox(), of = g.parentElement!.getAttribute("data-panel"), mine = look === null || set(of) || look.on.includes(of!);
      g.style.visibility = !mine && lit.some(([x, y, w, h]) => a < x + w && a + c > x && b < y + h && b + d > y) ? "hidden" : ""; if (mine) words.push([a, b, c, d]);
    });
    const free = (top: number): boolean => words.every(([a, b, c, d]) => x + a * s > 56 || x + (a + c) * s < 4 || y + b * s > top + 48 || y + (b + d) * s < top - 4);
    turns(mode !== "across" ? null : ([h / 2 - 22, h - 52, 8, ...Array.from({ length: Math.max(0, Math.floor((h - 60) / 8)) }, (_, i) => 8 + 8 * i)].find(free) ?? null));
  }, [art, page, look, x, y, s, h, mode]);

  /** Goes there as soon as all of that page is here, or can stand softly. */
  const go = useCallback((to: At, how: "on" | "back"): void => {
    const mine = ++waits.current, there = (): void => { if (waits.current === mine) { came.current = how; setAt(to); } };
    if (isReady(given[to.page])) there(); else void comes(given[to.page]).then(there);
  }, [given]);
  const next = (): void => {
    if (leaves) return;
    if (stop !== null && stop + 1 < stops.length) return setAt({ page: at.page, stop: stop + 1 });
    if (at.page + 1 >= given.length) return closeAlbum(true);
    go({ page: at.page + 1, stop: mode === "across" ? 0 : null }, "on");
  };
  const back = (): void => {
    if (leaves) return;
    if (stop !== null && stop > 0) return setAt({ page: at.page, stop: stop - 1 });
    if (mode === "tall" && stop !== null) return setAt({ page: at.page, stop: null });
    if (at.page === 0) return;
    go({ page: at.page - 1, stop: mode === "across" ? looks(pages[at.page - 1]!, room).length - 1 : null }, "back");
  };

  useEffect(() => { void ready(given[at.page + 1]); section.current?.focus({ preventScroll: true }); }, [at.page, given]);
  useLayoutEffect(() => {
    const it = el.current, from = was.current; was.current = { page: at.page, x, y, s, w };
    if (it === null || motion === 0) return;
    if (from === null || from.page !== at.page) return enter(it, page, came.current === "back", motion);
    if (from.w !== w || (from.x === x && from.y === y && from.s === s)) return;
    it.animate([{ transform: `translate(${from.x}px, ${from.y}px) scale(${from.s / s})` }, { transform: `translate(${x}px, ${y}px)` }], { duration: 380 * motion, easing: "cubic-bezier(.35, 0, .15, 1)" });
  }, [at.page, x, y, s, w, motion]);

  // The keys are the comic's as long as it lies there: nothing under it hears them.
  const keys = useRef<(e: KeyboardEvent) => void>(() => undefined);
  keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key === "Tab") return;
    e.stopPropagation();
    const pressed = e.target instanceof Element && e.target.closest(".hf-album button") !== null;
    if (pressed && (e.key === "Enter" || e.key === " ")) return;
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); if (!e.repeat) next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); if (!e.repeat) back(); }
    else if (e.key === "Escape") { e.preventDefault(); closeAlbum(); }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent): void => keys.current(e), root = document.getElementById("root"), had = document.activeElement;
    addEventListener("keydown", on, true); root?.setAttribute("inert", "");
    return () => { removeEventListener("keydown", on, true); root?.removeAttribute("inert"); if (had instanceof HTMLElement) had.focus({ preventScroll: true }); };
  }, []);

  // What it stayed for stands there: a picture of it clears.
  const all = useRef<HTMLDivElement>(null), stayed = useRef(leaves); stayed.current = leaves;
  useLayoutEffect(() => { const it = all.current; return () => {
    if (it === null || !stayed.current || motion === 0) return;
    const copy = it.cloneNode(true) as HTMLElement; copy.inert = true; copy.style.pointerEvents = "none"; copy.querySelector(".hf-album-late")?.remove(); document.body.append(copy);
    const over = (): void => copy.remove(); copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLEARS * motion, easing: "ease-in", fill: "forwards" }).finished.then(over, over);
  }; }, []);

  const down = useRef<{ readonly x: number; readonly y: number } | null>(null), swept = useRef(false);
  const lets = (e: PointerEvent): void => {
    const from = down.current; down.current = null; swept.current = false;
    if (from === null || laid.on) return;
    const meant = meantBy(e.clientX - from.x, e.clientY - from.y, e.pointerType === "touch"); if (meant === null) return;
    if (meant === "tap") press(e); else if (meant === "back") back(); else onward();
    // What click still comes of it is passed over.
    swept.current = true;
  };
  /** At the end only its button goes on: a tap too many had closed the last picture, unread (found by players, 2026-12-26). It shows itself. */
  const onward = (): void => { if (last) { if (motion > 0) all.current?.querySelector(".hf-album-on")?.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], { duration: 260 * motion }); return; } next(); };
  const press = (e: MouseEvent): void => {
    if (laid.on || leaves || swept.current || (e.target instanceof Element && e.target.closest("button") !== null)) return;
    if (mode === "tall" && stop === null) {
      const px = (e.clientX - x) / s, py = (e.clientY - y) / s, hit = [...page.panels].sort((a, b) => Number(b.inset !== undefined) - Number(a.inset !== undefined)).find(({ box: [a, b, c, d] }) => px > a && px < a + c && py > b && py < b + d);
      const to = hit === undefined ? -1 : stops.findIndex((l) => l.on.includes(hit.id));
      // All of a picture that fills the page is seen already: going into it goes closer.
      if (hit !== undefined && to >= 0) return setAt({ page: at.page, stop: hit.line === "bare" ? Math.min(to + 1, stops.length - 1) : to });
    }
    onward();
  };
  const last = at.page + 1 === given.length && (stop === null || stop + 1 === stops.length), first = at.page === 0 && (stop === null || (stop === 0 && mode === "across"));
  return createPortal(
    <div ref={all} className="hf-album" data-mode={mode} data-near={look !== null} data-page={page.id} data-stop={stop ?? ""} {...(leaves ? { "data-leaves": "" } : {})} role="dialog" aria-modal="true" aria-label="Comic" onPointerDown={(e) => { down.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={lets} onPointerCancel={() => { down.current = null; }} onClick={press} onContextMenu={(e) => e.preventDefault()}>
      <section ref={section} tabIndex={-1} aria-label={`Page ${at.page + 1} of ${given.length}`}>
        <Aloud page={page} />
        <div ref={el} key={at.page} className="hf-album-page" style={{ width: PAGE.w * s, height: PAGE.h * s, transform: `translate(${x}px, ${y}px)` }}>
          <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: art }} />
          {look !== null && <Dark page={page} look={look} />}
          {laid.on && <Lay page={page} laid={laid} />}
        </div>
      </section>
      {leaves ? <p className="hf-album-late" role="status">{WORDS.late}</p> : <>
      {!first && <button type="button" className="hf-album-turn" style={mode === "desk" ? { left: x - 68 } : turnAt === null ? {} : { top: turnAt }} aria-label={WORDS.back} onClick={back}><Way to="back" /></button>}
      {mode === "desk" && !last && <button type="button" className="hf-album-turn" style={{ left: x + PAGE.w * s + 8 }} aria-label={WORDS.next} onClick={next}><Way to="next" /></button>}
      {last && <button type="button" className="hf-album-on" onClick={() => closeAlbum(true)}>{goesOn}</button>}
      {!last && mode !== "desk" && <button type="button" className="hf-unseen" onClick={next}>{WORDS.next}</button>}
      <span ref={signs} className="hf-album-corner">{heard !== undefined && <SoundSign {...heard} size={22} className="hf-album-sound" />}<button type="button" className="hf-album-off" onClick={() => closeAlbum()}>{why === "tells" ? WORDS.skip : WORDS.close}</button></span>
      {open.saves !== undefined && (mode === "across" ? last : look === null) && <Saves pages={given} name={open.saves} />}
      {!last && <span className="hf-album-count" aria-hidden="true">{at.page + 1} / {given.length}</span>}
      </>}
    </div>,
    document.body,
  );
}
export { INTRO };
export { arrival } from "../../story/comic/pages/arrival.ts";
