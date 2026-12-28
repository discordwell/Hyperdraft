// Where he is dressed: he stands large before the mirror, what he has and does not wear hangs beside it, and what he
// wears is told on the other side. A piece is dragged onto him. He is one place and the whole of him takes it: it goes
// where it belongs by itself, and before it is let go the mirror says where that is and what comes off (the owner's rule
// for every drag, BRIEF 5.218). Let go anywhere else it hangs as before. A press on it does the same as the drag.

import { Fragment, useRef } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import { ScrollMore } from "../../../packages/shell/src/ui/ScrollMore.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { SLOTS, slotOf, wornOf } from "../content/gear.ts";
import { SLOT_NAMES, words } from "../content/words.ts";
import { useCarry } from "./carry.ts";
import { theThing } from "./engine.ts";
import { Hanging, Him, Shown } from "./figure/index.tsx";
import type { Props } from "./parts.tsx";
import { Bar, Behind, CORNER, GoOn, PLATE, barOf, key, looksOf } from "./parts.tsx";

export function DressPage(props: Props) {
  const { model: m, send, box: { size: { w, h } } } = props, phone = useForm() === "phone";
  const mirror = useRef<HTMLDivElement>(null), hung = useRef<HTMLDivElement>(null);
  const { obs } = m;
  useEscape(() => send({ kind: "act", key: key("done") }));
  const { held, takes } = useCarry(mirror, { can: (id) => m.legal.has(`wear:${id}`), give: (id) => send({ kind: "act", key: key(`wear:${id}`) }) });
  const page = obs?.page;
  if (obs === null || page === undefined || !("ask" in page) || page.ask !== "gear") return null;
  const worn = wornOf(obs.artifacts), bag = [...obs.own.bag].sort((a, b) => Number(b === page.found) - Number(a === page.found));
  const under = barOf(phone), glass = phone ? { x: w * 0.36, y: under + 8, w: w * 0.28, h: h - under - 16 } : { x: w / 2 - 210, y: under + 24, w: 420, h: h - under - 48 };
  // Only what was found just now stands under YOU FOUND: it is the first of them.
  const found = page.found !== null && bag.includes(page.found) ? page.found : null;
  const head = (says: string) => <h2 className="display" style={{ flex: "none", margin: 0, fontSize: phone ? 16 : "var(--fs-xl)" }}><span style={PLATE}>{says}</span></h2>;
  const says = held === null ? null : slotOf(held.id), off = says === null ? undefined : worn[says];
  const small = phone ? 13 : 16, pic = phone ? 42 : 64, col = { position: "absolute", top: glass.y, height: glass.h, overflowY: "auto" } as const;
  return (
    <div data-region="dress" style={{ position: "absolute", inset: 0 }}>
      <Behind {...props} at="closet" clear />
      <Bar {...props} />
      <div ref={mirror} data-drop="him" style={{ position: "absolute", left: glass.x, top: glass.y, width: glass.w, height: glass.h, boxSizing: "border-box", border: `${phone ? 5 : 10}px solid ${held?.over === true ? "var(--hot)" : held === null ? "var(--game-kerb)" : "var(--paper)"}`, background: "linear-gradient(var(--game-glass) 86%, #55524f 86% 86.6%, #a39c95 86.6%)", display: "grid", placeItems: "end center", paddingBottom: glass.h * 0.035, overflow: "hidden" }}>
        <Him {...looksOf(m)!} gear={held?.over === true ? { ...worn, [says!]: held.id } : worn} sign={false} h={glass.h * 0.86} dot={phone ? 2 : 4} />
        {held !== null && (
          <div className="col" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: phone ? 6 : 12, gap: 2, alignItems: "center", textAlign: "center", background: held.over ? "var(--hot)" : "var(--ink)", color: held.over ? "var(--on-hot)" : "var(--paper)", fontSize: small }}>
            <b className="display" style={{ fontSize: phone ? 15 : 22 }}>{SLOT_NAMES[says!]}: {words.name(held.id)}</b>
            <span>{off === undefined ? words.artifactWords(held.id) : `${words.name(off)} comes off`}</span>
          </div>
        )}
      </div>
      <div className="col" data-region="worn" style={{ ...col, left: phone ? 10 : 40, width: glass.x - (phone ? 20 : 80), gap: phone ? 4 : 10, alignItems: "stretch" }}>
        <h2 className="display" style={{ margin: 0, fontSize: phone ? 16 : "var(--fs-xl)" }}><span style={PLATE}>You wear</span></h2>
        {SLOTS.map((slot) => ((id) => (
          <div key={slot} className="row" style={{ gap: 10, flexWrap: "nowrap", alignItems: "center", background: "var(--ink)", color: "var(--paper)", padding: phone ? "3px 8px" : "8px 14px", minHeight: phone ? 48 : 80, boxSizing: "border-box" }}>
            {id === undefined ? <span style={{ flex: "none", boxSizing: "border-box", width: pic, height: pic, border: "2px dashed var(--game-kerb)" }} /> : <Shown id={id} h={pic} />}
            <span className="col" style={{ gap: 1, fontSize: small, minWidth: 0 }}><b>{id === undefined ? SLOT_NAMES[slot] : words.name(id)}</b><span>{id === undefined ? "Your own" : words.artifactWords(id)}</span></span>
          </div>
        ))(worn[slot]))}
        {!phone && obs.own.signed.length > 0 && (
          // The hair's breadth of another grey at its edge: a corner of one colour alone is drawn a dot too large by a browser without a graphics card.
          <div className="row" data-staff-cards={obs.own.signed.length} style={{ borderRight: "1px solid #2a2a2a", borderBottom: "1px solid #2a2a2a", gap: 10, flexWrap: "nowrap", alignItems: "center", background: "var(--ink)", color: "var(--paper)", padding: "8px 14px", minHeight: 80, boxSizing: "border-box" }}>
            <svg aria-hidden="true" width={pic} height={pic} viewBox="0 0 20 20" shapeRendering="crispEdges" style={{ flex: "none", background: "#8791a0" }}><path d="M5 0H9V9H11V0H15V10H5Z" fill="var(--game-red)" /><path d="M4 9H16V19H4Z" fill="var(--ink)" /><path d="M5 10H15V18H5Z" fill="var(--paper)" /><path d="M8 12H12V15H8Z" fill="#a58e80" /><path d="M7 16H13V17H7Z" fill="var(--game-kerb)" /></svg>
            <span className="col" style={{ gap: 1, fontSize: small, minWidth: 0 }}><b>{obs.own.signed.length === 1 ? "A staff card" : `${obs.own.signed.length} staff cards`}</b><span>One from everybody who signed.</span></span>
          </div>
        )}
      </div>
      <div className="col" data-region="bag" style={{ position: "absolute", top: glass.y, left: glass.x + glass.w + (phone ? 10 : 40), right: phone ? 10 : 40, bottom: phone ? 62 : 110, gap: phone ? 4 : 10, alignItems: "stretch" }}>
        {head(found === null ? "In your bag" : "You found")}
        {bag.length === 0 && <span style={{ ...PLATE, fontSize: small, alignSelf: "flex-start" }}>Nothing else to wear.</span>}
        <div className="col" style={{ minHeight: 0, flex: "0 1 auto" }}>
        <div ref={hung} data-region="bag-list" className="col" style={{ minHeight: 0, overflowY: "auto", gap: phone ? 4 : 10, alignItems: "stretch", touchAction: "pan-y" }}>
        {bag.map((id, i) => (
          <Fragment key={id}>
          {found !== null && i === 1 && head("In your bag")}
          <div data-gear={id} {...takes(id)} style={{ flex: "none", touchAction: bag.length > (phone ? 4 : 6) ? "pan-y" : "none", opacity: held?.id === id ? 0.3 : 1 }}>
            <ActionButton actionKey={`wear:${id}`} style={{ width: "100%", display: "flex", gap: 10, alignItems: "center", textAlign: "left", textTransform: "none", whiteSpace: "normal", padding: phone ? "3px 8px" : "8px 14px", minHeight: phone ? 48 : 80, fontSize: small, cursor: "grab" }}>
              <Shown id={id} h={pic} />
              <span className="col" style={{ gap: 1, alignItems: "flex-start" }}><b>{words.name(id)} · {SLOT_NAMES[slotOf(id)]}</b><span>{words.artifactWords(id)}</span></span>
            </ActionButton>
          </div>
          </Fragment>
        ))}
        </div>
        <ScrollMore list={hung} name="bag-list" bare pieces="[data-gear]" />
        </div>
        {bag.length > 0 && bag.length < 4 && <span style={{ ...PLATE, fontSize: small, lineHeight: 1.4, alignSelf: "flex-start", padding: phone ? "4px 8px" : "8px 14px" }}>{bag.length > 1 ? "" : ((has) => (has === undefined ? "Only his own is there now. " : `You take off ${theThing(has)} for it. `))(worn[slotOf(bag[0]!)])}Drag it onto him, or press it.</span>}
      </div>
      <div className="row" style={{ position: "absolute", ...CORNER[phone ? "phone" : "desk"], gap: 12, flexWrap: "nowrap", alignItems: "flex-end" }}><GoOn at="done" word="GO ON" /><UndoButton /></div>
      {held !== null && <div aria-hidden="true" style={{ position: "absolute", left: held.x - 45, top: held.y - 45, pointerEvents: "none", zIndex: 50, display: held.over ? "none" : undefined }}><Hanging id={held.id} h={90} /></div>}
    </div>
  );
}
