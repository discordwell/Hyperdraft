// The lesson as it is seen: the fight's own page, and the box with what is to be done, in the manner of the lines that
// stand on the board.

import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext, useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { sendOf } from "../../../../packages/shell/src/app/store.ts";
import { fightBrings } from "../../look/needs.ts";
import { ahead } from "../../ship-painted/ahead.ts";
import type { Observation } from "../../rules/observe.ts";
import type { Model, Shape } from "../engine.ts";
import { FightPage } from "../fight.tsx";
import { putAway, stageNow } from "../fight/board.tsx";
import { rules } from "../fight/rules.ts";
import type { Fight } from "../fight/seam.ts";
import { hush, learnt } from "../fight/teach.ts";
import { SoundSign } from "../mute.tsx";
import type { Props } from "../parts.tsx";
import { isPhone } from "../parts.tsx";
import type { Said } from "./lead.ts";
import { lead } from "./lead.ts";
import { TAUGHT, steps } from "./steps.ts";
import { fightOf, table } from "./table.ts";
import { leave } from "./when.ts";
import { cloth } from "../ink/cloth.ts";

// The turn is not to be ended while the container is carried anywhere else than before its rib: the button is dark then (asked for so, 2026-12-23).
// Its box keeps its size, and Leave its place: Leave came to stand where Next had been, and a second press there left the lesson (2026-12-23).
const CSS = `
.hf-lesson .hf-bar { visibility: hidden; }
.hf-lesson[data-waits="end"] .hf-go:not(:disabled) { outline: 3px solid var(--game-lamp); outline-offset: 5px; }
.hf-lesson[data-waits="order"] .hf-go.hf-go { opacity: .5; box-shadow: none; } .hf-lesson[data-waits="order"] .hf-go.hf-next::before { opacity: 0; }
.hf-ask { position: fixed; z-index: 8; user-select: none; -webkit-user-select: none; box-sizing: border-box; left: 50%; top: 14px; transform: translateX(-50%); width: min(1000px, calc(100vw - 32px)); min-height: 76px; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 2px 20px; padding: 10px 14px 12px 20px; background: var(--game-lamp); color: #1c1710; border-radius: 14px 4px 15px 5px; box-shadow: 0 5px 18px rgba(8,16,16,.5); font: 700 19px/1.25 "Averia Serif", serif; }
/* it comes out of the dark with what it speaks of (asked for so, 2026-12-23) */ .hf-ask { transition: opacity .3s; } [data-dark] .hf-ask[data-at="0"] { opacity: 0; transition: none; }
/* what is said comes when the hands and the ships it speaks of are there: it stood there for seconds alone (asked for so, 2026-12-24) */ .hf-ask p { transition: opacity .25s; } .hf-ask[data-early] p { visibility: hidden; opacity: 0; transition: none; }
.hf-ask[data-out] { opacity: 0; transition: opacity .3s; pointer-events: none; }
.hf-ask small { display: block; font: 400 max(var(--least), 14px)/1.2 "Averia Sans", sans-serif; white-space: nowrap; } .hf-ask h2 { margin: 0; font: 700 24px/1.15 "Averia Serif", serif; white-space: nowrap; } .hf-ask p { margin: 0; text-wrap: balance; }
.hf-ask > div { display: flex; gap: 8px; align-items: center; }
.hf-ask button { border: 0; cursor: pointer; min-height: 40px; padding: 4px 18px 6px; border-radius: 22px 18px 24px 17px; font: 700 18px/1 "Averia Serif", serif; color: #1c1710; background: rgba(28,23,16,.14); text-transform: none; letter-spacing: 0; }
.hf-ask button[data-is="on"] { background: var(--game-wine); color: var(--game-chalk); } .hf-ask button[data-is="skip"] { background: none; box-shadow: inset 0 0 0 1.5px rgba(28,23,16,.42); font-weight: 400; }
.hf-ask .hf-ask-sound.hf-ask-sound { flex: none; display: grid; place-items: center; width: 44px; min-height: 44px; padding: 0; margin: -4px 0; background: none; }
.hf-ask[data-form="phone"] { top: 5px; gap: 0 12px; padding: 5px 8px 6px 13px; font-size: 15px; } .hf-ask[data-form="phone"] p { line-height: 1.1; } .hf-ask[data-form="phone"] h2 { font-size: 17px; } .hf-ask[data-form="phone"] small { font-size: 12px; } .hf-ask[data-form="phone"] button { min-height: 36px; font-size: 15px; padding: 2px 13px 4px; }
`;

type Laid = { readonly store: Store<Shape>; readonly n: number };

export function LessonPage({ box, model, send }: Props) {
  const own = useStore(), [laid, lay] = useState<Laid | null>(null), [said, say] = useState<Said | null>(null), [out, goes] = useState(false), [newest, begins] = useState(0), here = useHere(laid?.n ?? 0);
  // Taken back only once the run's own board is laid: its ships come as the lesson's did.
  useEffect(() => () => hush(false), []);
  useLayoutEffect(() => {
    hush(true);
    // What is open would lie over it.
    sendOf(own as unknown as Store<Shape>)({ kind: "drawer", open: null });
    // Whoever is seen in it, and in the fight that waits under it, is fetched now: no board stands empty when it comes.
    const six = steps(), mine = fightOf(own.obs() as Observation | null), all = [...six.map((l) => l.state), ...(mine === null ? [] : [mine])] as unknown as readonly Fight[];
    void ahead({ hands: all.flatMap((f) => f.arms.map((a) => rules.looks(a).looks)), foes: all.flatMap((f) => f.foes.map((x) => x.kind)) });
    // The first waits in the dark for its own; those of the others come one step after the other while it is played, for nothing covers them (2026-12-24).
    void all.reduce((before, f) => before.then(() => fightBrings(f)), Promise.resolve() as Promise<unknown>);
    let n = 0;
    const after = (then: () => void): void => { const turn = ++n; void putAway().then(() => { if (turn === n) then(); }); };
    const board = table(own, (store) => { after(() => lay({ store, n })); begins(n); });
    lead(board, six, say, (how) => { if (how === "done") TAUGHT.forEach(learnt); goes(true); after(() => leave(how)); });
    return () => { n++; board.end(); };
  }, [own]);
  if (laid === null || said === null) return null;
  return (
    <StoreContext.Provider value={laid.store as unknown as Store<GameShape>}>
      <style>{cloth(CSS)}</style>
      <div className="hf-lesson" data-waits={said.waits ?? ""}><Position key={laid.n} box={box} /></div>
      <Box said={said} out={out} early={laid.n !== newest || here !== newest} phone={isPhone(box)} sound={<SoundSign model={model} send={send} size={22} className="hf-ask-sound" />} />
    </StoreContext.Provider>
  );
}

/** The position whose hands and ships are all seen by now, by its number. */
function useHere(n: number): number {
  const [here, comes] = useState(0);
  useEffect(() => {
    if (n === 0) return; let frame = 0;
    const look = (): void => { if (stageNow()?.here === true) comes(n); else frame = requestAnimationFrame(look); };
    look(); return () => cancelAnimationFrame(frame);
  }, [n]);
  return here;
}

function Position({ box }: Pick<Props, "box">) {
  const store = useStore(), { model } = useSnap();
  // The page under it is the run's: none of these keys reaches it.
  useEffect(() => {
    const key = (e: KeyboardEvent): void => { e.stopPropagation(); if (!["h", "d", "m", "Escape"].includes(e.key)) routeKey(store, e); };
    document.body.addEventListener("keydown", key);
    return () => document.body.removeEventListener("keydown", key);
  }, [store]);
  return <FightPage box={box} model={model as unknown as Model} send={sendOf(store as unknown as Store<Shape>)} />;
}

/** `early`: what it speaks of is not there yet. */
function Box({ said, out, early, phone, sound }: { readonly said: Said; readonly out: boolean; readonly early: boolean; readonly phone: boolean; readonly sound: ReactNode }) {
  const on = useRef<HTMLButtonElement>(null);
  // What goes on is under the keys as soon as it is there.
  useEffect(() => { on.current?.focus({ preventScroll: true }); }, [said.good, said.at]);
  return (
    <aside className="hf-ask" data-out={out ? "" : undefined} data-early={early && !out ? "" : undefined} data-at={said.at} data-form={phone ? "phone" : "desk"} data-good={said.good ?? undefined} data-region="lesson" aria-live="polite">
      <span><small>{`${said.at + 1} of ${said.of}`}</small><h2>{said.over}</h2></span>
      <p>{said.text}</p>
      <div>{sound}{said.buttons.map(({ word, is, go }) => <button key={word} ref={is === "on" ? on : undefined} type="button" data-is={is} data-control={`lesson-${word.toLowerCase()}`} onClick={go}>{word}</button>)}</div>
    </aside>
  );
}
