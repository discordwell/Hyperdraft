// The page of a kept run (the owner, 2026-12-24): the way it took on the map and beside it each stop, what was offered there
// and what was taken, each fight with its turns and the health it cost, and the deck and the relics it ended with. Signs and
// numbers stand on it, and each says what it is where one points at it. It draws the story as it lies beside the run
// (story.ts), whatever build that was told in; a run whose story nobody can tell any more shows what its last line says.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Fragment, useEffect, useLayoutEffect, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { useStore } from "../app/context.tsx";
import type { Later } from "../app/later.ts";
import { useLater } from "../app/later.ts";
import { SURE_MS } from "../app/starts.ts";
import type { Store } from "../app/store.ts";
import type { CardFace, GameShape, GlyphSet, KeptOwn, KeptOwnProps } from "../game.ts";
import type { MapFacts } from "../page.ts";
import { askingOf } from "../lookback/asking.ts";
import type { FightKept } from "../lookback/kept.ts";
import { ASK, ASKS, FAILED, LOOKING, Looking } from "../lookback/WhyLost.tsx";
import { DIFFICULTIES, levelName, pastRunWords, whenOf } from "../session/past.ts";
import { PHONE } from "../theme/css.ts";
import { TipButton } from "../ui/Button.tsx";
import { CardsBeside } from "../ui/CardsBeside.tsx";
import { useHeldKey } from "../ui/click.ts";
import { Card } from "../ui/card/Card.tsx";
import { FoePicture } from "../ui/Foe.tsx";
import { Glyph, MostGlyph } from "../ui/Glyph.tsx";
import { ThingHeld } from "../ui/Offer.tsx";
import { smallCard, tallOf } from "../ui/Offered.tsx";
import { OPEN, RunMark } from "../ui/Past.tsx";
import { RunMap } from "../ui/RunMap.tsx";
import { ScrollMore } from "../ui/ScrollMore.tsx";
import { struck } from "../ui/struck-out.tsx";
import type { TipWords } from "../ui/Tip.tsx";
import { TAKES_CLICKS, useThing, useTip } from "../ui/Tip.tsx";
import { Coming } from "./Layer.tsx";
import { fileName, saveFile } from "./file.ts";
import type { KeptRun } from "./shelf.ts";
import { keptDrawer } from "./shelf.ts";
import type { CardKey, FightTold, Got, KeptStory, OfferTold, PartTold, StopTold, TurnTold } from "./story.ts";
import { logOf, tellKept, useFar, useTold } from "./telling.ts";
import { gave } from "./story.ts";
import { added } from "./tale.ts";
import { sameBuild } from "./tell.ts";
import { DELETE_WORDS, KEEP_WORDS, TOLD_WORDS } from "./words.ts";

type Room = { readonly w: number; readonly h: number };
type Page = Store<GameShape>;

const useShell = (): Page => useStore() as unknown as Page;

const RESULT = { won: "Won", lost: "Lost", abandoned: "Given up", unfinished: "Not finished" } as const;
/** How a kept run ended and on which difficulty, and when, as its page and its mark name it. */
export function runWords(run: KeptRun, level = 0): { readonly how: string; readonly when: string | null } {
  const on = DIFFICULTIES.find((d) => d === run.difficulty);
  return { how: `${RESULT[run.result]}${on === undefined ? "" : ` on ${levelName(on, level)}`}`, when: whenOf(run.endedAt ?? run.startedAt) };
}

const CLOSE = { title: "Close", line: "Back to the page under this one." } as const;

export function KeptRunPage(props: { readonly runId: string; readonly room: Room; readonly phone: boolean }) {
  const store = useShell(), { shelf } = store;
  const runs = useSyncExternalStore(shelf.subscribe, shelf.runs, shelf.runs);
  const run = runs.find((r) => r.runId === props.runId) ?? null;
  // Another tab may have deleted it. One he deletes here has the page go on to the next first (`Head`), which is drawn a moment after this one is.
  useEffect(() => void (run === null && store.getSnapshot().shell.drawer === keptDrawer(props.runId) && store.openDrawer(null)), [run === null, store]);
  return run === null ? null : <Run key={`${run.runId} ${run.endedAt}`} {...props} run={run} runs={runs} />;
}

function Run({ run, runs, room, phone }: { readonly run: KeptRun; readonly runs: readonly KeptRun[]; readonly room: Room; readonly phone: boolean }) {
  const store = useShell();
  const told = useTold(store, run.runId, run.endedAt), story = told?.story ?? null, far = useFar(run.runId);
  // The act it ended in has its map also where none of its steps could be told.
  const acts = story === null ? [] : [...new Set([...story.stops, ...(story.whole ? [] : story.acts)].map((s) => s.act))].sort((a, b) => a - b);
  const [picked, pick] = useState<number | "deck" | null>(null);
  // A lost run opens on the act it was lost in, any other where it began.
  const act = picked ?? (run.result === "lost" ? acts.at(-1) : acts[0]) ?? "deck";
  const head = phone ? PHONE.tap + 4 : 46, body: Room = { w: room.w, h: room.h - head };
  const tabs = story !== null && <Tabs acts={acts} at={act} pick={pick} phone={phone} />;
  const note = told === undefined ? null : told === null ? TOLD_WORDS.noLines : told.from === "summed" ? TOLD_WORDS.old : told.story.whole ? null : told.story.late === undefined ? TOLD_WORDS.part : TOLD_WORDS.late;
  // Of a run of which nothing else is known his row of last runs still says how far it got, and what beat it.
  const mark = store.past.last.find((r) => r.run === run.runId);
  const own = store.game.kept?.own, reads = <div role="status" style={{ margin: "auto" }}><Looking>{far === null ? TOLD_WORDS.coming : `${TOLD_WORDS.coming}: ${far}%`}</Looking></div>;
  return (
    <>
      <Head run={run} runs={runs} phone={phone} h={head} />
      {told === undefined ? (
        reads
      ) : own !== undefined && story?.own !== undefined ? (
        <OwnPage of={own} story={story.own} won={run.result === "won"} room={body} phone={phone} note={note} />
      ) : story === null || (acts.length === 0 && story.end === null) ? (
        <p data-kept-note="" style={{ margin: "auto", maxWidth: "34em", textAlign: "center", textWrap: "balance" }}>
          {note}
          {mark !== undefined && ` ${pastRunWords(mark).line}`}
        </p>
      ) : act === "deck" ? (
        <Deck story={story} room={body} phone={phone} tabs={tabs} />
      ) : (
        <Act story={story} act={act} room={body} phone={phone} tabs={tabs} note={note} foot={act === acts.at(-1) && run.result === "lost" ? <WhyKept run={run} story={story} lost={told!.lost} phone={phone} /> : null} ends={run.result === "lost"} />
      )}
    </>
  );
}

/** The run as the game draws it, once that part of its script is here. */
function OwnPage({ of, ...props }: KeptOwnProps & { readonly of: Later<KeptOwn> }) {
  const { it, lost } = useLater(of);
  useEffect(() => void of.want(), [of]);
  return it === null ? <Coming lost={lost} again={() => void of.want()} phone={props.phone} /> : <it.Page {...props} />;
}

function Head({ run, runs, phone, h }: { readonly run: KeptRun; readonly runs: readonly KeptRun[]; readonly phone: boolean; readonly h: number }) {
  const store = useShell(), { how, when } = runWords(run, store.levelOf(run.tuning ?? null));
  const [asked, ask] = useState<number | null>(null);
  // The run whose file was saved just now.
  const [saved, setSaved] = useState<string | null>(null);
  useEffect(() => { if (saved === null) return; const t = setTimeout(() => setSaved(null), 2400); return () => clearTimeout(t); }, [saved]);
  const text = store.shelf.text(run.runId);
  const control: CSSProperties = { flex: "none", fontSize: "var(--fs-md)", whiteSpace: "nowrap", ...(phone ? { minHeight: PHONE.tap, padding: "0 10px" } : {}) };
  const held = useHeldKey();
  // It is asked about in its own place, and answered as the giving up of a run is (app/starts.ts `pressOn`).
  const remove = (e: MouseEvent): void => {
    const key = held(e);
    if (key === "Enter") return;
    if (asked === null) return ask(e.timeStamp);
    if (key !== null || e.timeStamp - asked < SURE_MS) return;
    const i = runs.indexOf(run), next = runs[i + 1] ?? runs[i - 1];
    store.openKept(next?.runId ?? null);
    store.shelf.remove(run.runId);
  };
  const strip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => void strip.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center" }), []);
  return (
    <header style={{ flex: "none", height: h, display: "flex", alignItems: "center", gap: phone ? 8 : 16 }}>
      {/* One block of words, not a row of boxes: a game's sheet may write a heading's first letter large (`::first-letter`). */}
      <h2 style={{ flex: "none", fontSize: phone ? "var(--fs-md)" : "var(--fs-xl)", whiteSpace: "nowrap" }}>
        {how}
        {when !== null && <small style={{ marginLeft: 10, fontFamily: "var(--font-body)", fontSize: phone ? "var(--fs-sm)" : "var(--fs-md)", letterSpacing: "normal", textTransform: "none", opacity: 0.8 }}>{when}</small>}
      </h2>
      <div ref={strip} role="group" aria-label="The runs you kept, the oldest first" data-region="kept-runs" style={{ flex: "1 1 0", minWidth: 0, display: "flex", overflowX: "auto", scrollbarWidth: "none" }}>
        {runs.length > 1 &&
          runs.map((r) => {
            const w = runWords(r, store.levelOf(r.tuning ?? null));
            return <RunMark key={r.runId} won={r.result === "won"} words={{ title: w.when ?? w.how, line: w.when === null ? "" : `${w.how}.` }} side={phone ? PHONE.tap : 28} at={r === run} onClick={() => store.openKept(r.runId)} />;
          })}
      </div>
      {text !== null && (
        <TipButton words={KEEP_WORDS.file} data-control="kept-file" data-saved={saved === run.runId ? "" : undefined} style={control} onClick={() => { saveFile(fileName(store.game.id, run), text); setSaved(run.runId); }}>
          {/* It says that it did it: the browser may not (three players pressed it and saw nothing, 2026-12-26). Both words have their room. */}
          <span role="status" style={{ display: "grid" }}>
            {[phone ? "SAVE" : "SAVE AS A FILE", "SAVED"].map((word, i) => (
              <span key={word} aria-hidden={(saved === run.runId) !== (i === 1) || undefined} style={{ gridArea: "1 / 1", visibility: (saved === run.runId) === (i === 1) ? "visible" : "hidden" }}>
                {word}
              </span>
            ))}
          </span>
        </TipButton>
      )}
      <TipButton words={asked === null ? DELETE_WORDS.ask : DELETE_WORDS.sure} data-control="kept-delete" data-asking={asked === null ? undefined : ""} style={control} onClick={remove} onBlur={() => ask(null)}>
        {/* Both words have their room, so the button that asks stands where the press was. */}
        <span style={{ display: "grid" }}>
          {["DELETE", "SURE?"].map((word, i) => (
            <span key={word} aria-hidden={(asked === null) !== (i === 0) || undefined} style={{ gridArea: "1 / 1", visibility: (asked === null) === (i === 0) ? "visible" : "hidden" }}>
              {word}
            </span>
          ))}
        </span>
      </TipButton>
      <TipButton words={CLOSE} data-control="drawer-close" aria-label={CLOSE.title} style={control} onClick={() => store.openDrawer(null)}>
        ✕
      </TipButton>
    </header>
  );
}

function Tabs({ acts, at, pick, phone }: { readonly acts: readonly number[]; readonly at: number | "deck"; readonly pick: (to: number | "deck") => void; readonly phone: boolean }) {
  const tab = (to: number | "deck", word: string) => (
    <button key={to} type="button" role="tab" aria-selected={at === to} data-selected={at === to ? "true" : undefined} data-control={`kept-${to === "deck" ? to : `act-${to}`}`} onClick={() => pick(to)} style={{ fontSize: "var(--fs-md)", padding: "0 12px", minHeight: phone ? PHONE.tap : 32, ...(at === to ? OPEN : {}) }}>
      {word}
    </button>
  );
  return (
    <div role="tablist" style={{ flex: "none", display: "flex", gap: 6 }}>
      {acts.map((a) => tab(a, `ACT ${a}`))}
      {tab("deck", "DECK")}
    </div>
  );
}

/** A map to look back at: no way goes on from it, so no stop of it is planned or walked past that was never reached. */
function Way({ map, w, h, phone }: Room & { readonly map: MapFacts; readonly phone: boolean }) {
  const { stopGlyphs, kept } = useStore().game;
  return <RunMap map={map} open={{}} w={w} h={h} glyphs={stopGlyphs?.() ?? {}} walked legend={!phone} direction={kept?.map === "back" ? "back" : phone ? "across" : (kept?.map ?? "up")} />;
}

const GAP = 14;
/** How far from a stop a press on the map still goes to it. */
const NEAR = 40;

/** The stop of those named in `ids` that a press on the map is nearest to. */
function pressedStop(e: MouseEvent, ids: ReadonlySet<string>): string | null {
  const far = (el: Element): number => ((r) => Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2))(el.getBoundingClientRect());
  const near = [...e.currentTarget.querySelectorAll("[data-stop]")].map((el) => ({ id: el.getAttribute("data-stop")!, far: far(el) })).filter((s) => ids.has(s.id) && s.far <= NEAR);
  return near.sort((a, b) => a.far - b.far)[0]?.id ?? null;
}

function Act(props: { readonly story: KeptStory; readonly act: number; readonly room: Room; readonly phone: boolean; readonly tabs: ReactNode; readonly note: string | null; readonly foot: ReactNode; readonly ends: boolean }) {
  const { story, act, room, phone, tabs, note } = props;
  const list = useRef<HTMLDivElement>(null);
  const map = story.acts.find((a) => a.act === act)?.map ?? null, stops = story.stops.filter((s) => s.act === act);
  const w = map === null ? 0 : Math.round(room.w * (phone ? 0.46 : 0.44)), under = phone ? PHONE.tap + 6 : 42;
  // A lost run is read from its end, which is its end too once the strip under the list has taken its room.
  useLayoutEffect(() => {
    const el = list.current, last = props.ends && act === story.stops.at(-1)?.act;
    if (el === null) return;
    el.scrollTop = last ? el.scrollHeight : 0;
    went.current = null;
    reading();
    if (!last) return;
    const stays = new ResizeObserver(() => void (el.scrollTop = el.scrollHeight)), over = (): void => stays.disconnect();
    stays.observe(el);
    for (const by of ["wheel", "pointerdown", "keydown"]) el.addEventListener(by, over, { once: true, passive: true });
    return over;
  }, [act]);
  const goTo = (e: MouseEvent): void => {
    const id = pressedStop(e, new Set(stops.flatMap((s) => (s.at === null ? [] : [s.at]))));
    if (id === null) return;
    list.current?.querySelector(`[data-kept-stop="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "start" });
    went.current = id;
    read(id);
  };
  // The map marks the stop the list tells of: the one pressed while it stands there whole or at the top, else the one at the list's top.
  // Regression (a player on a phone, 2026-12-28): the ring stood on the act's last stop, and the list told of the first.
  const went = useRef<string | null>(null), [reads, read] = useState<string | null>(null);
  const reading = (): void => {
    const el = list.current;
    if (el === null) return;
    const { top, bottom } = el.getBoundingClientRect(), told = [...el.querySelectorAll<HTMLElement>("[data-kept-stop]")].map((s) => ({ id: s.dataset["keptStop"]!, r: s.getBoundingClientRect() })).filter((s) => s.id !== "");
    const there = told.find((s) => s.id === went.current);
    if (there !== undefined && there.r.top >= top - 4 && there.r.top < bottom - 40) return read(there.id);
    went.current = null;
    read((el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2 ? told.at(-1) : (told.filter((s) => s.r.top <= top + 40).at(-1) ?? told[0]))?.id ?? null);
  };
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", gap: GAP }}>
      {map !== null && (
        <div className="col" style={{ flex: "none", width: w, gap: 6 }}>
          {tabs}
          {/* A finger's tap goes there too, and held it says what the stop is: a tap opened its words alone (a player on a phone, 2026-12-28). */}
          <div onClick={goTo} {...{ [TAKES_CLICKS]: "" }}>
            <Way map={reads === null ? map : { ...map, at: reads }} w={w} h={room.h - under} phone={phone} />
          </div>
        </div>
      )}
      <div className="col" style={{ flex: "1 1 0", minWidth: 0, minHeight: 0, gap: 0 }}>
        {map === null && tabs}
        <div ref={list} data-region="kept-stops" tabIndex={0} onScroll={reading} style={{ flex: "0 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", outline: "none", display: "flex", flexDirection: "column", gap: phone ? 10 : 14, padding: "2px 2px 8px" }}>
          {/* What is not told of a run lies before the act it was picked up in, or after all that is told. */}
          {story.late !== undefined && act <= story.late && <Note says={note} />}
          {stops.map((s, i) => (
            <Stop key={i} first={i === 0} stop={s} story={story} map={map} phone={phone} />
          ))}
          {story.late === undefined && <Note says={note} />}
          {props.foot}
        </div>
        <ScrollMore list={list} name="the stops" bare />
      </div>
    </div>
  );
}

const Note = ({ says }: { readonly says: string | null }) =>
  says !== null && (
    <p data-kept-note="" className="small" style={{ margin: 0, textWrap: "balance" }}>
      {says}
    </p>
  );

function Stop({ stop, story, map, phone, first }: { readonly first: boolean; readonly stop: StopTold; readonly story: KeptStory; readonly map: MapFacts | null; readonly phone: boolean }) {
  const { game } = useStore();
  const glyph = stop.kind === null ? null : (game.stopGlyphs?.()[stop.kind] ?? stop.kind), kind = stop.kind === null ? null : (map?.kinds[stop.kind] ?? null);
  const fight = stop.parts.find((p): p is FightTold => p.t === "fight");
  // A fight's name is its own; where the stop has one too, it is the stop's that stands over it. What came before the first step on the map has no place on it.
  const name = stop.name ?? fight?.name ?? kind ?? (map !== null && stop.at === null ? "Start" : null);
  const tip = useTip({ title: kind ?? name ?? "", line: "" });
  return (
    <section data-kept-stop={stop.at ?? ""} style={{ display: "flex", gap: phone ? 8 : 12, ...(first ? {} : { paddingTop: phone ? 8 : 12, borderTop: "var(--stroke-hair) solid currentColor" }) }}>
      <span {...tip} role="img" aria-label={kind ?? name ?? undefined} style={{ flex: "none", width: 26, height: 26, display: "grid", placeItems: "center" }}>
        {glyph !== null && game.glyphs[glyph] !== undefined && <Glyph name={glyph} size={22} />}
      </span>
      <div className="col" style={{ flex: "1 1 0", minWidth: 0, gap: phone ? 6 : 8 }}>
        {name !== null && <h3 style={{ fontSize: phone ? "var(--fs-md)" : "var(--fs-lg)", lineHeight: "26px" }}>{struck(name)}</h3>}
        {stop.parts.map((p, i) => (
          <Part key={i} part={p} story={story} phone={phone} />
        ))}
      </div>
    </section>
  );
}

function Part(props: { readonly part: PartTold; readonly story: KeptStory; readonly phone: boolean }) {
  const { part, story, phone } = props;
  if (part.t === "fight") return <Fight fight={part} story={story} phone={phone} />;
  if (part.t === "offer") return <Offer offer={part} story={story} phone={phone} />;
  return (
    <div style={ROW}>
      {part.name !== "" && <Deed name={part.name} of={part.of} />}
      <Gains got={part.got} story={story} phone={phone} did={part.name} />
    </div>
  );
}

const ROW: CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px" };
const CHIP: CSSProperties = { display: "inline-flex", alignItems: "center", gap: 4, minHeight: 26, fontWeight: 700, whiteSpace: "nowrap" };
const signed = (n: number): string => (n === 0 ? "0" : n < 0 ? `\u2212${-n}` : `+${n}`);

/** What was done at a stop; pointed at, what else could have been. */
function Deed({ name, of }: { readonly name: string; readonly of: readonly string[] }) {
  const tip = useTip({ title: name, line: of.length === 0 ? "" : `You could also have chosen: ${of.join(", ")}.` });
  return <span {...tip}>{struck(name)}</span>;
}

/** What health or gold is called in this game, by the name of its sign: a ship's is her hull. */
const wordOf = (glyphs: GlyphSet, of: "health" | "gold"): string => glyphs[of]?.title ?? (of === "health" ? "Health" : "Gold");
/** The same inside a sentence. Letters alone (HP) stay as they are. */
const within = (word: string): string => (word === word.toUpperCase() ? word : word.charAt(0).toLowerCase() + word.slice(1));

/** What a turn of a fight says when it is pointed at. */
export function turnLine({ did, cost }: Pick<TurnTold, "did" | "cost">, glyphs: GlyphSet): string {
  const health = within(wordOf(glyphs, "health"));
  const came = cost === 0 ? "" : cost > 0 ? ` It cost you ${cost} ${health}.` : ` You got ${-cost} ${health}.`;
  return `${did.length === 0 ? "You played nothing" : did.map((d) => (d.n > 1 ? `${d.name} ×${d.n}` : d.name)).join(", ")}.${came}`;
}

/** What a fight cost, and in how many turns. */
export function fightLine({ cost, from, took }: Pick<FightTold, "cost" | "from" | "took">, glyphs: GlyphSet): string {
  const health = within(wordOf(glyphs, "health"));
  const came = cost > 0 ? `The fight cost you ${cost} of ${from ?? "your"} ${health}` : cost < 0 ? `You came out with ${-cost} more ${health}` : "The fight cost you nothing";
  return `${came}${took === 0 ? "" : ` in ${turnsOf(took)}`}.`;
}
const turnsOf = (n: number): string => `${n} ${n === 1 ? "turn" : "turns"}`;

/**
 * Health or money that came or went, or the most health one can have: the game's sign and the number, or the word where the game has no sign for it.
 * Regression (somebody new to such pages, 2026-12-25): the most had the sign of health itself, so "−25" beside a boss's prize read as 25 lost.
 */
function Change({ of, n, line }: { readonly of: "health" | "most" | "gold"; readonly n: number; readonly line?: string | undefined }) {
  const { glyphs } = useStore().game, name = of === "most" ? "health" : of, sign = glyphs[name], word = of === "most" ? `Max ${within(wordOf(glyphs, name))}` : wordOf(glyphs, name);
  const tip = useTip({ title: word, line: line ?? (n < 0 ? `You lost ${-n}.` : `You got ${n}.`) });
  return (
    <span {...tip} data-kept-change={of} role="img" aria-label={`${word} ${signed(n)}`} style={CHIP}>
      {sign === undefined ? <small>{word}</small> : of === "most" ? <MostGlyph name={name} size={20} /> : <Glyph name={name} size={18} />}
      {signed(n)}
    </span>
  );
}

function Foe({ foe, name, n, px }: { readonly foe: string | null; readonly name: string; readonly n: number; readonly px: number }) {
  const tip = useThing(foe === null ? null : `e:${foe}`, { title: name, line: n > 1 ? `${n} of them.` : "" });
  return (
    <span {...tip} role="img" aria-label={n > 1 ? `${n} ${name}` : name} style={{ display: "inline-flex", alignItems: "flex-end", gap: 2 }}>
      {foe === null ? struck(name) : <FoePicture foe={foe} px={px} />}
      {n > 1 && <b>×{n}</b>}
    </span>
  );
}

function Turn({ turn, phone }: { readonly turn: FightTold["turns"][number]; readonly phone: boolean }) {
  const { words, glyphs } = useStore().game, called = `${words.turn ?? "turn"} ${turn.n}`;
  const tip = useTip({ title: `${called[0]!.toUpperCase()}${called.slice(1)}`, line: turnLine(turn, glyphs) });
  return (
    <span {...tip} data-kept-turn={turn.n} style={{ boxSizing: "border-box", minWidth: phone ? 40 : 34, minHeight: phone ? 40 : 34, padding: "2px 5px", display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.1, border: "var(--stroke-hair) solid currentColor", borderRadius: "calc(var(--radius) / 2)" }}>
      <small style={{ opacity: 0.75 }}>{turn.n}</small>
      {/* Regression (a player, 2026-12-27): of a turn that cost nothing only its number stood there, over nothing. */}
      <b style={turn.cost === 0 ? { opacity: 0.6 } : undefined}>{turn.cost === 0 ? "0" : signed(-turn.cost)}</b>
    </span>
  );
}

function Fight({ fight, story, phone }: { readonly fight: FightTold; readonly story: KeptStory; readonly phone: boolean }) {
  const { glyphs, words } = useStore().game, line = fightLine(fight, glyphs);
  return (
    <div data-kept-fight={fight.result ?? ""} className="col" style={{ gap: 6 }}>
      <div style={ROW}>
        {fight.foes.map((f) => (
          <Foe key={`${f.foe}:${f.name}`} {...f} px={phone ? 44 : 60} />
        ))}
        <Change of="health" n={-fight.cost} line={line} />
        {fight.turns.length === 0 && fight.took > 0 && <span>{turnsOf(fight.took)}</span>}
        {fight.got !== undefined && fight.result !== "lost" && <Gains got={fight.got} story={story} phone={phone} ended />}
        {fight.result === "lost" && <b style={{ padding: "0 8px", background: "var(--hot)", color: "var(--on-hot)", borderRadius: "calc(var(--radius) / 2)" }}>LOST</b>}
      </div>
      {fight.turns.length > 0 && (
        <div style={{ ...ROW, gap: 4 }}>
          <small style={{ opacity: 0.8 }}>{wordOf(glyphs, "health")} by {words.turn ?? "turn"}</small>
          {fight.turns.map((t) => (
            <Turn key={t.n} turn={t} phone={phone} />
          ))}
        </div>
      )}
    </div>
  );
}

/** A card of a stop, by its picture, its cost and its name: pointed at, it says the rest. */
function Face({ face, phone, taken }: { readonly face: CardFace | undefined; readonly phone: boolean; readonly taken?: boolean }) {
  const { w, h } = smallCard(phone, tallOf(useStore().skin));
  if (face === undefined) return null;
  return (
    <span data-kept-card={taken === true ? "taken" : taken === false ? "left" : ""} style={{ position: "relative", display: "inline-flex", borderRadius: "var(--radius)", ...(taken === true ? { outline: "3px solid var(--focus)", outlineOffset: 1 } : {}), ...(taken === false ? { opacity: 0.5 } : {}) }}>
      <Card face={face} w={w} h={h} brief tips={false} />
    </span>
  );
}

/** `left`: of those offered, one that was not taken; the one that was has the frame a card taken has (two players, 2026-12-27: they read four of a start as theirs). */
const Relic = ({ id, story, size, left }: { readonly id: string; readonly story: KeptStory; readonly size: number; readonly left?: boolean }) => (
  <span data-kept-relic={id} style={left === true ? { opacity: 0.5 } : left === false ? { display: "inline-flex", borderRadius: "50%", outline: "3px solid var(--focus)", outlineOffset: 1 } : undefined}>
    <ThingHeld thing={{ picture: `relic/${id}`, name: story.relics[id]?.name ?? id, text: story.relics[id]?.text ?? "" }} size={size} />
  </span>
);

/** What a step gave and took, but what `shown` says already. `ended`: of a fight, whose health came as it ended. `did`: the step in words, which say of a card they name what became of it ("Upgraded Plate"). */
function Gains({ got, story, phone, shown, ended, did = "" }: { readonly got: Got; readonly story: KeptStory; readonly phone: boolean; readonly shown?: Pick<OfferTold, "cards" | "relics">; readonly ended?: boolean; readonly did?: string }) {
  const size = phone ? 36 : 40;
  const said = (cards: readonly CardKey[] | undefined): boolean => cards?.some((c) => did.includes((story.faces[c]?.title ?? "\0").replace(/\++$/, ""))) === true;
  // What went out is as dim as what was left lying: "Out" between two cards did not say which of them it was (a phone player, 2026-12-28).
  const row = (word: string, cards: readonly CardKey[] | undefined, relics?: readonly string[], gone?: true) =>
    ((cards?.length ?? 0) > 0 || (relics?.length ?? 0) > 0) && (
      <span style={{ ...ROW, gap: 6 }}>
        {word !== "" && <small style={{ opacity: 0.8 }}>{word}</small>}
        {cards?.map((c, i) => <Face key={i} face={story.faces[c]} phone={phone} {...(gone ? { taken: false } : {})} />)}
        {relics?.map((r) => <Relic key={r} id={r} story={story} size={size} {...(gone ? { left: true } : {})} />)}
      </span>
    );
  return (
    <>
      {got.gold !== undefined && <Change of="gold" n={got.gold} />}
      {got.hp !== undefined && <Change of="health" n={got.hp} line={ended === true ? `You ${got.hp < 0 ? "lost" : "got"} ${Math.abs(got.hp)} as the fight ended.` : undefined} />}
      {got.most !== undefined && <Change of="most" n={got.most} line={`The most you can have ${got.most < 0 ? "fell" : "rose"} by ${Math.abs(got.most)}.`} />}
      {row("", got.cards?.filter((c) => shown?.cards.includes(c) !== true), got.relics?.filter((r) => shown?.relics.includes(r) !== true))}
      {/* As it is from here on, with its number on it where the game gives one (a player, 2026-12-27: "Better" beside it told him nothing). */}
      {row(said(got.better) ? "" : "Now", got.better)}
      {row(said(got.gone) ? "" : "Out", got.gone, got.lost, true)}
    </>
  );
}

/** The card of a key, whatever its tier. */
const cardOf = (key: CardKey): string => key.replace(/\+\d+$/, "");

function Offer({ offer, story, phone }: { readonly offer: OfferTold; readonly story: KeptStory; readonly phone: boolean }) {
  const took = [...(offer.got.cards ?? [])], out = (i: number): CardKey | null => (i < 0 ? null : took.splice(i, 1)[0]!);
  // Of two alike on offer, as many are ringed as were taken. One that came better than it lay there is the same card, and stands as it came.
  const same = offer.cards.map((c) => out(took.indexOf(c))), taken = same.map((t, i) => t ?? out(took.findIndex((k) => cardOf(k) === cardOf(offer.cards[i]!))));
  // What a visit to a shop cost in all is no price of the one card given away there (a player, 2026-12-28: "−225 Out" beside it).
  const { gold, ...things } = offer.got, paid = offer.shop && gold !== undefined, shown = { cards: taken.flatMap((t) => t ?? []), relics: offer.relics };
  // Each thing that was bought has its own price under it; a deal for what did not lie there stands by itself, with its own.
  const deals = [...(offer.each ?? [])], priceOf = (is: (d: Got) => boolean): number | undefined => {
    const i = deals.findIndex((d) => d.gold !== undefined && is(d)), d = deals[i];
    if (d === undefined) return undefined;
    const { gold: price, ...rest } = d;
    deals[i] = rest;
    return price;
  };
  const priced = (price: number | undefined, thing: ReactNode): ReactNode => (price === undefined ? thing : <span data-kept-price="" className="col" style={{ alignItems: "center", gap: 2 }}>{thing}<Change of="gold" n={price} line={price < 0 ? `You paid ${-price} for it.` : undefined} /></span>);
  const cards = offer.cards.map((c, i) => ((t) => <Fragment key={`card ${i}`}>{priced(t === null ? undefined : priceOf((d) => d.cards?.includes(t) === true), <Face face={story.faces[t ?? c]} phone={phone} taken={t !== null} />)}</Fragment>)(taken[i]!));
  const relics = offer.relics.map((r) => ((has) => <Fragment key={`relic ${r}`}>{priced(has ? priceOf((d) => d.relics?.includes(r) === true) : undefined, <Relic id={r} story={story} size={phone ? 36 : 40} left={!has} />)}</Fragment>)(offer.got.relics?.includes(r) === true));
  // What went for nothing but itself is told together, after the deals that cost something.
  const others = offer.each === undefined ? [paid ? things : offer.got] : [...deals.filter((d) => d.gold !== undefined), deals.filter((d) => d.gold === undefined).reduce(added, {})].filter(gave);
  const all = (
    <div style={ROW}>
      {offer.each !== undefined && <small style={{ opacity: 0.8 }}>In all</small>}
      <Change of="gold" n={gold ?? 0} line={(gold ?? 0) < 0 ? `You paid ${-(gold ?? 0)} here.` : undefined} />
    </div>
  );
  return (
    <div data-kept-offer={offer.shop ? "shop" : ""} className="col" style={{ gap: 6 }}>
      <div style={{ ...ROW, ...(offer.each === undefined ? {} : { alignItems: "flex-start" }) }}>
        {cards}
        {relics}
      </div>
      {paid && offer.each === undefined && all}
      {others.map((d, i) => (
        <div key={i} data-kept-deal="" style={ROW}>
          <Gains got={d} story={story} phone={phone} shown={shown} />
        </div>
      ))}
      {paid && (offer.each?.filter((d) => d.gold !== undefined).length ?? 0) > 1 && all}
    </div>
  );
}

function Deck({ story, room, phone, tabs }: { readonly story: KeptStory; readonly room: Room; readonly phone: boolean; readonly tabs: ReactNode }) {
  const { end } = story, { glyphs, words, kept } = useStore().game;
  // Those that stayed out of the last fight stand last, under the game's word for it. Regression (two players by hand, 2026-12-28):
  // in a game that leaves some of its cards at home, nobody could tell with which of them the run was won.
  const deck = [...(end?.deck ?? [])].sort((a, b) => Number(a.out === true) - Number(b.out === true));
  // The list tells its cards apart by their uid, and none may pass for one of the page beneath.
  const cards = deck.flatMap(({ card, n, out }, i) => ((face) => (face === undefined ? [] : [{ face: { ...face, uid: -1 - i }, n, ...(out === true && kept?.out !== undefined ? { part: kept.out.says } : {}) }]))(story.faces[card]));
  const relics = end?.relics.map((r) => <Relic key={r} id={r} story={story} size={phone ? 28 : 36} />);
  const held = (of: "health" | "gold", says: string) => (
    <span style={CHIP}>
      {glyphs[of] === undefined ? <small>{wordOf(glyphs, of)}</small> : <Glyph name={of} size={18} />}
      {says}
    </span>
  );
  return (
    <div className="col" style={{ flex: 1, minHeight: 0, gap: 8, width: room.w }}>
      {/* A phone's height is the cards': there the relics are small, in a second row where one does not hold them. Regression (a player on a phone, 2026-12-27): ten of eighteen were there, and nothing said that the others lay to the right. */}
      <div style={{ ...ROW, flex: "none", ...(phone ? { flexWrap: "nowrap" } : {}) }}>
        {tabs}
        {end !== null && held("health", `${end.hp} / ${end.most}`)}
        {end !== null && held("gold", words.purse?.(end.gold, story.acts.at(-1)?.act ?? 1) ?? String(end.gold))}
        {phone ? <div data-region="kept-relics" style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexWrap: "wrap", gap: 4 }}>{relics}</div> : relics}
      </div>
      <CardsBeside zone="kept" cards={cards} />
    </div>
  );
}

/** "Why did I lose?" of a kept run: its answer as it lies beside the run, or asked now, in a build that can begin its last fight again: the one that played it. */
function WhyKept({ run, story, lost, phone }: { readonly run: KeptRun; readonly story: KeptStory; readonly lost: FightKept | null; readonly phone: boolean }) {
  const store = useShell(), asking = askingOf(store);
  const again = story.lost?.by === store.game.engine.contentHash(run.tuning ?? null) ? (story.lost?.fight ?? null) : null;
  const [fight, setFight] = useState<FightKept | null>(() => lost ?? asking?.askedOf(run.runId) ?? (store.endedRun()?.run.runId === run.runId ? store.lostFight() : null) ?? again), [asked, setAsked] = useState<"read" | "none" | null>(null);
  const [, drawn] = useReducer((n: number) => n + 1, 0);
  const answer = fight === null || asking === null ? null : asking.of(fight);
  useEffect(() => (fight === null ? undefined : asking?.read(fight, drawn)), [asking, fight]);
  const whole = answer?.told?.end != null ? answer.told.lines : null;
  // The answer goes beside the run, so that it stands there in every later build.
  useEffect(() => {
    const { lost: _, ...rest } = story;
    if (whole !== null && story.why === undefined) store.shelf.tell(run.runId, { ...rest, why: whole });
  }, [whole !== null]);
  const lines = story.why ?? answer?.told?.lines ?? [], thinking = answer?.thinking ?? null;
  const [can] = useState(() => {
    const log = asking === null ? null : logOf(store, run.runId);
    return fight !== null || (log !== null && sameBuild(store.game, log.header));
  });
  // Its lines come under what the list shows.
  const says = useRef<HTMLElement>(null);
  useLayoutEffect(() => void (asked !== null && says.current?.scrollIntoView({ block: "nearest" })), [asked, lines.length]);
  if (asking === null || asked === "none") return null;
  if (lines.length === 0 && !can) return story.stops.flatMap((s) => s.parts).findLast((p) => p.t === "fight")?.result === "lost" && <Note says={TOLD_WORDS.why} />;
  const ask = async (): Promise<void> => {
    // The run is stepped to that fight first, which takes a moment too.
    setAsked("read");
    const of = fight ?? (await tellKept(store, run.runId, run.endedAt))?.lost ?? null;
    if (of === null) return setAsked("none");
    setFight(of);
    asking!.ask(of, run.runId);
  };
  const button = (
    <TipButton words={ASK} data-control="why-lost" style={{ alignSelf: "flex-start", fontSize: "var(--fs-md)", ...(phone ? { minHeight: PHONE.tap } : {}) }} onClick={() => void ask()}>
      {ASKS}
    </TipButton>
  );
  const looks = story.why === undefined && (thinking !== null || (asked === "read" && answer?.failed !== true && lines.length === 0));
  if (lines.length === 0 && !looks && answer?.failed !== true) return button;
  return (
    <section ref={says} data-region="why-lost" data-form={phone ? "phone" : "desk"} aria-label={ASK.title} style={{ minHeight: 0, width: "100%" }}>
      <div aria-live="polite">
        {(answer?.failed === true ? [FAILED] : lines).map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      {looks && <Looking>{lines.length === 0 ? LOOKING.first : LOOKING.more}</Looking>}
      {answer?.failed === true && button}
    </section>
  );
}
