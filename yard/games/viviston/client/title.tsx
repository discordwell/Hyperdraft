// Before a run: the name, the one line, her in the dark, and the ways on.

import type { CSSProperties } from "react";
import { useEffect, useMemo } from "react";
import { RECORD_NOTICE } from "../../../packages/protocol/src/runlog/words.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { SETTINGS_DRAWER } from "../../../packages/shell/src/app/store.ts";
import { readSlot } from "../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../packages/shell/src/session/session.ts";
import { SaveRefused } from "../../../packages/shell/src/ui/SaveRefused.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { openWiki } from "../../../packages/shell/src/wiki/store.ts";
import { body as made } from "./ship.ts";
import { startBody } from "./start.ts";
import type { Shape } from "./engine.ts";
import { USUAL, engine, nameOf } from "./engine.ts";
import { book } from "../content/game.ts";
import type { Difficulty } from "../rules/types.ts";
import { First } from "./first/first.tsx";
import { Greets } from "./greets.tsx";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Stand } from "./her-layer.tsx";
import { Her, afterHer, within } from "./her-layer.tsx";
import { lastLook } from "./last.ts";
import { Mark } from "./marks.tsx";
import { picture } from "../look/art.ts";
import { wanted } from "../look/wanted.ts";
import { STOP_PICTURES } from "./node.tsx";
import { leaving } from "./move/leave.ts";
import type { Props } from "./parts.tsx";
import { Water } from "./water.tsx";
import { Opener, SoundSwitch, bodyOf, isPhone } from "./parts.tsx";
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

/** So far over her middle her raised arms go, and so far under it her belly, in her lengths. */
const UP = 0.252, DOWN = 0.124;
/** With her arms up she fills the room between the words over her and the ones under her, and touches neither (asked for so, 2026-12-23: the bends of her arms went through the sentence). */
const between = (box: DesignBox, top: number, bottom: number): Stand => { const w = Math.min(0.88 * box.size.w, (bottom - top) / (UP + DOWN)); return sitting({ x: box.size.w / 2, y: (top + bottom) / 2, w, band: [top, bottom] }, (top + bottom + (UP - DOWN) * w) / 2); };

export function Title({ box, model, send }: Props) {
  // The chart comes next: the stops on it are there with it.
  useEffect(() => afterHer(() => { for (const name of STOP_PICTURES) void picture(name); }), []);
  const store = useStore();
  const { save } = model.shell;
  const { sure } = model.local;
  const phone = isPhone(box);
  // The build cannot ask the store: somebody new is told of the recording, and nobody else.
  const notice = import.meta.env.SSR ? save.kind === "none" : store.recordNotice;
  const { w, h } = box.size;
  // One run is kept, however it set out. The page of another way to set out cannot go on with it, but says that it is there and asks before a new one takes its place.
  const held = save.kind === "ok" && store.lastStep()?.ended == null, elsewhere = save.kind === "stale";
  const { kept, by } = useMemo(() => {
    const device = held || elsewhere ? store.deviceStore() : null;
    const slot = device === null ? null : readSlot<Shape>(device, expectOf(store.game));
    return slot?.kind === "ok" ? { kept: engine.observe(slot.envelope.state), by: slot.envelope.variant } : { kept: null, by: null };
  }, [held, elsewhere, store]);
  // A run that is over is kept, but there is nothing in it to go on with: not on the page it ended on, and not when the game is opened again.
  const over = kept !== null && "at" in kept.page && kept.page.at === "end", saved = held && !over, runs = over ? null : kept;
  // She stands here as she is in the run that goes on, so that going on with it has nothing to build.
  const waits = saved ? runs : null, which = runs === null ? "" : TITLE_WORDS.waits(by === null ? null : (book.starts[by]?.title ?? null), runs.difficulty === "hard", runs.act, runs.day);
  // The page may stand at the address of another way to set out (content/starts.ts).
  const way = store.pageVariantName() ?? USUAL, other = book.starts[way]?.parts;
  const body = useMemo(() => (waits === null ? startBody(other) : bodyOf(waits)), [waits, other]);
  // No run goes on: the ship of the last one lies far off.
  const none = runs === null, last = useMemo(() => (none ? lastLook() : null), [none]);
  const view = phone ? within(box, 104, h - (notice ? 94 : 78), 0.7) : wanted ? between(box, 228, h - 126) : sitting(within(box, 182, h - 144), (h + 152) / 2);
  const start = (difficulty: Difficulty): void => send({ kind: "newRun", difficulty, variant: way });
  const press = (difficulty: Difficulty): void => (saved || runs !== null ? send({ kind: "local", msg: { m: "sure", difficulty } }) : start(difficulty));
  return (
    <div ref={leaving} className="hf" data-form={box.form ?? "desk"} data-page="title" style={{ width: w, height: h } as CSSProperties}>
      {import.meta.env.SSR ? <First size={box} stand={view} other={saved} /> : <><Water place="title" />{last !== null && <img className="hf-last" src={last} alt="" />}<Her {...body} size={box} view={view} open /></>}
      <Greets arms={body.arms} racks={body.racks} long={view.w * box.scale} phone={phone} />
      <div className="hf-title">
        <Name />
        <p className="hf-hook">{other === undefined ? TITLE_WORDS.hook : TITLE_WORDS.begins(other.map(nameOf))}</p>
        {sure !== null ? (
          <div className="hf-ways">
            <p data-ask="true">{TITLE_WORDS.sure(which)}</p>
            <button type="button" className="hf-go" onClick={() => send({ kind: "local", msg: { m: "sure", difficulty: null } })}>{TITLE_WORDS.no}</button>
            <button type="button" className="hf-plain hf-hurts" data-control="start-anyway" onClick={() => start(sure)}>{TITLE_WORDS.yes}</button>
          </div>
        ) : (
          <div className="hf-ways">
            {saved && <Way words={TITLE_WORDS.go} control="continue" first {...(waits === null ? {} : { which })} onClick={() => send({ kind: "continue" })} />}
            <span className="hf-new"><small>{TITLE_WORDS.fresh}</small><span>{(["hard", "regular"] as const).map((d) => <Way key={d} words={TITLE_WORDS[d]} control={`new-${d}`} first={!saved && d === "hard"} onClick={() => press(d)} said row={rowOf(model.profile, d).now} />)}</span></span>
            <Way words={TITLE_WORDS.wiki} control="wiki" onClick={() => openWiki()} />
          </div>
        )}
        {save.kind === "stale" && kept === null && <SaveRefused save={save} />}
        {notice && <p className="hf-notice">{RECORD_NOTICE}</p>}
      </div>
      <span className="hf-corner"><SoundSwitch model={model} send={send} /><Opener words={TITLE_WORDS.settings} mark="settings" control="settings" onClick={() => send({ kind: "drawer", open: SETTINGS_DRAWER })} /></span>
    </div>
  );
}

/** With an explanation open a tap on one of them is that press, and not only the end of the explanation (`data-tip-through`; asked for so, 2026-12-23). */
function Way({ words, control, first = false, row = 0, which, said = false, onClick }: { /** What it does is written beside it already: pointing at it says nothing more (asked for so, 2026-12-23: the words lay over that line). */ readonly said?: boolean; readonly words: { readonly title: string; readonly line: string }; readonly control: string; readonly first?: boolean; readonly row?: number; /** Which run it goes on with. */ readonly which?: string; readonly onClick: () => void }) {
  const tip = useTip(words); return <button type="button" className={first ? "hf-go" : "hf-plain"} {...(said ? {} : tip)} data-control={control} data-tip-through="" onClick={onClick}>{which === undefined ? words.title : <span className="hf-which">{words.title}<small>{which}</small></span>}{row > 0 && <small>{row}</small>}{first && <Mark name="go" size={18} />}</button>;
}
