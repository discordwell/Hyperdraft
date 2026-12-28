// Before a run: the name, the one line, her in the dark, and the ways on.

import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { stateHash } from "../../../packages/protocol/src/runlog/hash.ts";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { readSlot } from "../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../packages/shell/src/session/session.ts";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { swallowAgain } from "../../../packages/shell/src/ui/click.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { body as made } from "./ship.ts";
import { startBody } from "./start.ts";
import type { Shape } from "./engine.ts";
import { USUAL, engine, nameOf } from "./engine.ts";
import { book } from "../content/game.ts";
import type { Difficulty } from "../rules/types.ts";
import { COMIC_WORDS, introComes, readsIntro, tellsFirst } from "./comic/open.tsx";
import { hear, introRead } from "./comic/album.ts";
import { First } from "./first/first.tsx";
import { pictured } from "./first/stands.ts";
import { AtWork, Stars, useLeaves } from "./at-work.tsx";
import { useFights, withFights } from "./behind.ts";
import type { DesignBox, Envelope } from "../../../packages/shell/src/game.ts";
import type { Stand } from "./her-layer.tsx";
import { Her, within } from "./her-layer.tsx";
import { lastLook } from "./last.ts";
import { KeptMarks } from "./keeps.tsx";
import { begin, taught } from "./lesson/when.ts";
import { Mark } from "./marks.tsx";
import { HER } from "../look/cranes.ts";
import { FLANK } from "../look/flank.ts";
import { newBody } from "../look/dress.ts";
import { Asleep } from "./asleep.tsx";
import { wanted } from "../look/wanted.ts";
import { inPainting } from "../look/work.ts";
import { atOnce, awaits, lessonComes, willGoOn } from "./needs.ts";
import { leaving } from "./move/leave.ts";
import type { Props } from "./parts.tsx";
import { Water } from "./water.tsx";
import { SoundSign } from "./mute.tsx";
import { Opener, bodyOf, isPhone } from "./parts.tsx";
import { dealt } from "./shapes.ts";
import { rowOf } from "./streak.ts";
import { TITLE, TITLE_WORDS } from "./words.ts";

/** The name as a deckhand has it across the knuckles: four letters and four, each put in by hand. */
function Name() {
  return (
    <h1 className="hf-name" aria-label={TITLE}>
      {TITLE.split(" ").map((word) => <span key={word} aria-hidden="true">{[...word].map((letter, i) => { const r = dealt(`${word}${i}`); return <i key={i} style={{ transform: `rotate(${((r() - 0.5) * 5).toFixed(2)}deg) translateY(${((r() - 0.5) * 0.07).toFixed(3)}em)` }}>{letter}</i>; })}</span>)}
    </h1>
  );
}

/** She herself in the middle of the page and `y` high, whatever room she asks for round her (asked for so, 2026-12-23). */
const sitting = (view: Stand, y: number): Stand => (made.sits === undefined ? view : { x: view.x - made.sits.x * view.w, y: y - made.sits.y * view.w, w: view.w, band: [view.band![0], 2 * y - view.band![0]] });

/** She is the picture and the words stand in the black under her (asked for so, 2026-12-23): how high her cranes go and how low her belly is, in dots of the painting; how high all that is said is, with the way to the lower edge; and how broad she is at the most, for the page. */
const WIDE = 1536, TOPS = 150, BELLY = 651, BROAD = 0.94, ROOM = { desk: { says: 306, over: 22 }, phone: { says: 142, over: 5 } } as const;
/** Her place, and how far down her belly is there. What room is left goes over and under her. */
export function great(box: DesignBox): { readonly view: Stand; readonly foot: number } {
  const { w, h } = box.size, { says, over } = ROOM[isPhone(box) ? "phone" : "desk"];
  // Her new body lies there whole, without arms that stand up over her: her picture is as high as she is.
  if (newBody) { const s = Math.min((BROAD * w) / FLANK.w, (h - over - says) / FLANK.h), top = over + 0.5 * (h - over - says - s * FLANK.h), y = top + (s * FLANK.h) / 2, { band: _, ...view } = sitting({ x: w / 2, y, w: s * FLANK.w, band: [0, h] }, y); return { view, foot: top + s * FLANK.h - (isPhone(box) ? 4 : 10) }; }
  const k = Math.min((BROAD * w) / WIDE, (h - over - says) / (BELLY - TOPS)), top = over + 0.42 * (h - over - says - k * (BELLY - TOPS)), mid = inPainting({ x: FLANK.w / 2, y: FLANK.h / 2 }), y = top + (mid.y - TOPS) * k;
  const { band: _, ...view } = sitting({ x: w / 2 + (mid.x - WIDE / 2) * k, y, w: (k * FLANK.w) / HER.k, band: [0, h] }, y); return { view, foot: top + (BELLY - TOPS) * k };
}

/** Whether the way back that a save has can be gone in this build: where a rule or a card has changed since, its last steps lead elsewhere, and the session drops it (`Session.wayOf`). */
function leadsBack({ state, undo }: Envelope<Shape>): boolean {
  if (undo === null) return false; const { near } = undo, keys = undo.keys.slice(near?.at ?? 0); let at = near?.state ?? undo.base;
  for (const key of keys) { const r = engine.step(at, key as Parameters<typeof engine.step>[1]); if (!r.ok) return false; at = r.state; }
  return keys.length > 0 && stateHash(at) === stateHash(state);
}

export function Title({ box, model, send }: Props) {
  const store = useStore(), from = useFights();
  const { save } = model.shell;
  const { sure } = model.local;
  const phone = isPhone(box);
  // The build cannot ask the store: somebody new is told of the recording, and nobody else.
  const notice = import.meta.env.SSR ? save.kind === "none" : store.recordNotice;
  const { w, h } = box.size;
  // One run is kept, however it set out. The page of another way to set out cannot go on with it, but says that it is there and asks before a new one takes its place.
  // One that was won is over: the title before the script knows no more of it than that, and it is not gone on with. But it lies there until a new one is begun.
  const held = save.kind === "ok" && save.won !== true && store.lastStep()?.ended == null, elsewhere = save.kind === "stale", ended = save.kind === "ok" && save.lost === true, wins = save.kind === "ok" && save.won === true;
  const { kept, by, back } = useMemo(() => {
    const device = held || elsewhere || ended || wins ? store.deviceStore() : null;
    const slot = device === null ? null : readSlot<Shape>(device, expectOf(store.game));
    return slot?.kind === "ok" ? { kept: engine.observe(slot.envelope.state), by: slot.envelope.variant, back: ended && leadsBack(slot.envelope) } : { kept: null, by: null, back: false };
  }, [held, elsewhere, ended, wins, store]);
  // A run that is over is kept, but there is nothing in it to go on with: not on the page it ended on, and not when the game is opened again.
  const over = kept !== null && "at" in kept.page && kept.page.at === "end", saved = held && !over, runs = over ? null : kept;
  // A lost one on Regular can be gone back into, a step before its end (asked for so, 2026-12-24).
  const lost = !import.meta.env.SSR && ended && over && kept.difficulty === "regular" && back ? kept : null;
  const won = !import.meta.env.SSR && wins && over ? kept : null, fell = !import.meta.env.SSR && ended && over ? kept : null;
  // She stands here as she is in the run that goes on, so that going on with it has nothing to build.
  const waits = saved ? runs : null, which = runs === null ? "" : TITLE_WORDS.waits(by === null ? null : (book.starts[by]?.title ?? null), runs.difficulty === "hard", runs.act, runs.day);
  // The page may stand at the address of another way to set out (content/starts.ts).
  const way = store.pageVariantName() ?? USUAL, other = book.starts[way]?.parts;
  const body = useMemo(() => (waits === null ? startBody(other) : bodyOf(waits)), [waits, other]);
  useLayoutEffect(() => willGoOn(waits), [waits]);
  // No run goes on: the ship of the last one lies far off.
  const none = runs === null, last = useMemo(() => (none ? lastLook() : null), [none]);
  const shown = wanted && FLANK.bays !== undefined ? great(box) : null, view = shown !== null ? shown.view : phone ? within(box, 104, h - (notice ? 94 : 78), 0.7) : sitting(within(box, 182, h - 144), (h + 152) / 2);
  // The intro has one take a crane for scenery until it is seen to be a hand, and everybody knew it before: the title had shown her arms asleep on her roofs. So as long as nobody here has read it she lies there shut, a ship and nothing else (2026-12-26).
  const told = useSyncExternalStore(hear, introRead, introRead) || !newBody;
  // The first press puts her cranes away and shuts her doors, and then the run is there.
  const { pressed, leaves, go } = useLeaves(shown !== null);
  const start = (difficulty: Difficulty, by: HTMLElement): void => go(`new-${difficulty}`, by, () => (introRead() ? awaits(null) : introComes()), () => tellsFirst((after) => { if (after) atOnce(); send({ kind: "newRun", difficulty, variant: way }); }));
  // Three ways to start, and one press is the run. Only where one goes on already the button asks for a second, in its own place (asked for so, 2026-12-24).
  const goesOn = saved || runs !== null, asks = (difficulty: Difficulty | null): void => send({ kind: "local", msg: { m: "sure", difficulty } });
  const press = (difficulty: Difficulty, e: MouseEvent<HTMLElement>): void => {
    if (!goesOn || sure === difficulty) return start(difficulty, e.currentTarget);
    // Two quick presses are one: the second would give the run up unread.
    if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp });
    asks(difficulty);
  };
  // A press anywhere else turns it back, and so does Escape (`letGo`).
  useEffect(() => {
    if (sure === null) return;
    const back = (e: Event): void => { if (!(e.target instanceof Element && e.target.closest(`[data-control="new-${sure}"]`) !== null)) asks(null); };
    addEventListener("pointerdown", back, true); addEventListener("click", back, true); return () => { removeEventListener("pointerdown", back, true); removeEventListener("click", back, true); };
  }, [sure]);
  // One of them is lit: the run that goes on; for whoever never played it the tutorial; else what was begun last (asked for so, 2026-12-24).
  // The build knows nothing of that: until the script has come none is lit, or for somebody who has played the light would jump (2026-12-24).
  const lit = pressed ?? (saved ? "continue" : import.meta.env.SSR ? null : !goesOn && !taught() && /* nor for whoever has a run behind him: it was marked for one who had just won (a player, 2026-12-28) */ model.profile.runs === 0 ? "tutorial" : `new-${store.lastDifficulty}`);
  // Each stands under her as one of the containers she carries, its word painted on its side (asked for so, 2026-12-24).
  const steel = (of: Steel): Steel | undefined => (shown === null ? undefined : of);
  return (
    <div ref={leaving} className="hf" data-form={box.form ?? "desk"} data-page="title" {...(shown === null ? {} : { "data-great": leaves !== null ? "leaves" : "" })} style={{ width: w, height: h, ...(shown === null ? {} : { "--foot": `${Math.round(shown.foot)}px` }) } as CSSProperties}>
      {import.meta.env.SSR ? <First stand={view} other={saved} /> : <><Water place="title" />{shown !== null && <Stars />}<Her {...body} size={box} view={view} open={told && leaves === null} /></>}
      {shown !== null ? newBody ? told && <Asleep body={body} leaves={leaves !== null} /> : <AtWork body={body} leaves={leaves} /> : from !== null && <from.Greets arms={body.arms} racks={body.racks} long={view.w * box.scale} phone={phone} />}
      <div className="hf-title">
        <Name />
        <p className="hf-hook">{other === undefined ? TITLE_WORDS.hook : TITLE_WORDS.begins(other.map(nameOf))}</p>
        <div className="hf-ways">
          {saved && <Way words={TITLE_WORDS.go} control="continue" steel={steel("rust")} lit={lit === "continue"} taken={pressed === "continue"} {...(waits === null ? {} : { small: <small data-region="goes-on">{which}</small> })} onClick={(e) => go("continue", e.currentTarget, () => awaits(waits), () => send({ kind: "continue" }))} />}
          {(["regular", "hard"] as const).map((d) => {
            const { title, gives, line } = TITLE_WORDS.sure, asked = goesOn && sure === d;
            return <Way key={d} words={asked ? { title: title[d], line } : TITLE_WORDS.begin[d]} control={`new-${d}`} steel={steel(d === "hard" ? "red" : "blue")} lit={lit === `new-${d}`} taken={pressed === `new-${d}`} sure={asked} small={asked ? <small>{gives(which)}</small> : undefined} row={asked ? 0 : rowOf(model.profile, d).now} onClick={(e) => press(d, e)} />;
          })}
          <Way words={TITLE_WORDS.tutorial} control="tutorial" steel={steel("green")} lit={lit === "tutorial"} taken={pressed === "tutorial"} onClick={(e) => go("tutorial", e.currentTarget, () => (introRead() ? lessonComes() : introComes()), () => tellsFirst((after) => withFights(() => { const its = after ? lessonComes(0) : null; if (its === null) begin(); else void its.then(begin); })))} />
          {lost !== null && <Behind control="lost" mark="undo" words={TITLE_WORDS.lost} where={TITLE_WORDS.lost.where(lost.act, lost.day)} onClick={(e) => go("lost", e.currentTarget, () => null, () => withFights(() => { send({ kind: "continue" }); send({ kind: "undo" }); }))} />}
          {won !== null && <Behind control="won" mark="go" words={TITLE_WORDS.won} where={TITLE_WORDS.won.where(won.day)} onClick={(e) => go("won", e.currentTarget, () => null, () => withFights(() => send({ kind: "continue" })))} />}
        </div>
        {save.kind === "stale" && kept === null && <SaveRefused save={save} />}
        {notice && <p className="hf-notice">{RECORD_NOTICE}</p>}
      </div>
      {fell !== null && <Lies look={last} day={fell.day} onClick={(e) => go("ended", e.currentTarget, () => null, () => withFights(() => send({ kind: "continue" })))} />}
      <KeptMarks phone={isPhone(box)} />
      <span className="hf-corner"><SoundSign model={model} send={send} /><ComicSign /><WikiSign /><Opener words={TITLE_WORDS.settings} mark="settings" control="settings" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })} /></span>
    </div>
  );
}

/** The wiki starts nothing: it stands apart from what does, as the sign it is on every page of a run (asked for so, 2026-12-24). */
function WikiSign() {
  return <UiButton label={TITLE_WORDS.wiki.title} tip={useTip(TITLE_WORDS.wiki)} control="wiki" attrs={{ className: "hf-open" }} onClick={() => openWiki()}><b>?</b></UiButton>;
}

/** The comic, to be read again: a page with its panels. */
function ComicSign() {
  return <UiButton label={COMIC_WORDS.intro.title} tip={useTip(COMIC_WORDS.intro)} control="comic" attrs={{ className: "hf-open" }} onClick={readsIntro}><svg width="22" height="22" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinejoin="round" aria-hidden="true"><path d="M9 5H39V43H9ZM9 20H39M26 20V43M9 31H26" /></svg></UiButton>;
}

/** The way back into a lost run, or to the end of one that was won: one quiet line under her containers, on the phone, where no room is under them, after the last, and nothing else on the page moves for it (asked for so, 2026-12-24). */
function Behind({ control, mark, words, where, onClick }: { readonly control: "lost" | "won"; readonly mark: "undo" | "go"; readonly words: { readonly title: string; readonly line: string }; readonly where: string; readonly onClick: (e: MouseEvent<HTMLElement>) => void }) {
  return <button type="button" className="hf-lost" {...useTip(words)} data-control={control} data-tip-through="" onClick={onClick}><Mark name={mark} size={16} /><span><b>{words.title}</b> <small>{where}</small></span></button>;
}

/** The ship of a run that was lost lies far off until a new one is begun, and is the way to its last page. What it is was asked by three of four (2026-12-27): it says so. `look`: her picture; whoever closed the page before the last one stood has none. */
function Lies({ look, day, onClick }: { readonly look: string | null; readonly day: number; readonly onClick: (e: MouseEvent<HTMLElement>) => void }) {
  return <button type="button" className="hf-last" {...useTip(TITLE_WORDS.ended)} data-control="ended" data-tip-through="" onClick={onClick}>{look !== null && <img src={look} alt="" />}<span><b>{TITLE_WORDS.last(false, day)}</b><Mark name="go" size={13} /></span></button>;
}

type Steel = "blue" | "red" | "green" | "rust";
type WayOn = {
  readonly words: { readonly title: string; readonly line: string };
  readonly control: string;
  /** The colour of its container; without one it is a button, with an arrow where it is lit. */
  readonly steel?: Steel | undefined;
  /** The bright one. */
  readonly lit?: boolean;
  /** It was pressed, and what it brings is on its way. */
  readonly taken?: boolean;
  /** It asks for its second press. */
  readonly sure?: boolean;
  /** Runs won one after another there. */
  readonly row?: number;
  /** A line under its word. */
  readonly small?: ReactNode;
  readonly onClick: (e: MouseEvent<HTMLElement>) => void;
};
/** With an explanation open a tap on one of them is that press, and not only the end of the explanation (`data-tip-through`; asked for so, 2026-12-23). A key that is held down presses once. */
function Way({ words, control, steel, lit = false, taken = false, sure = false, row = 0, small, onClick }: WayOn) {
  /* The wins in a row, in words: a bare 1 said nothing (2026-12-27). */ const under = small ?? (row > 0 ? <small>{TITLE_WORDS.row(row)}</small> : undefined);
  const tip = useTip(words);
  return (
    <button type="button" className={`${lit ? "hf-go" : "hf-plain"} hf-start`} {...tip} data-control={control} data-tip-through="" {...(sure ? { "data-sure": "" } : {})} {...(taken ? { "data-taken": "" } : {})} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }} onClick={onClick}>
      {steel !== undefined && <i className="hf-steel" data-steel={steel} />}{under === undefined ? words.title : <span className="hf-which">{words.title}{under}</span>}{steel === undefined && (lit || sure) && <Mark name="go" size={18} />}
    </button>
  );
}
