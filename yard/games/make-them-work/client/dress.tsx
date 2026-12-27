// Where he is dressed: he stands large before the mirror, what he has and does not wear hangs beside it, and what he
// wears is told on the other side. A piece is dragged onto him. He is one place and the whole of him takes it: it goes
// where it belongs by itself, and before it is let go the mirror says where that is and what comes off (the owner's rule
// for every drag, BRIEF 5.218). Let go anywhere else it hangs as before. A press on it does the same as the drag.

import type { PointerEvent as Pointer } from "react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { ActionButton } from "../../../packages/shell/src/ui/Button.tsx";
import { designPoint } from "../../../packages/shell/src/ui/drag.ts";
import { useEscape } from "../../../packages/shell/src/ui/escape.ts";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { SLOTS, slotOf, wornOf } from "../content/gear.ts";
import { SLOT_NAMES, words } from "../content/words.ts";
import { Hanging, Him } from "./figure/index.tsx";
import type { Props } from "./parts.tsx";
import { Bar, Behind, GoOn, PLATE, barOf, key, looksOf } from "./parts.tsx";

/** How far a press may stray and still be a press. */
const STRAYS = 6;
type Held = { readonly id: string; readonly x: number; readonly y: number; readonly over: boolean };

export function DressPage(props: Props) {
  const { model: m, send, box: { size: { w, h } } } = props, phone = useForm() === "phone";
  const mirror = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<Held | null>(null);
  const from = useRef<{ readonly id: string; readonly x: number; readonly y: number } | null>(null), dragged = useRef(false);
  const { obs } = m;
  useEscape(() => send({ kind: "act", key: key("done") }));
  const legal = m.legal;
  useEffect(() => {
    const inMirror = (e: PointerEvent): boolean => ((r) => r !== undefined && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)(mirror.current?.getBoundingClientRect());
    const move = (e: PointerEvent): void => {
      const f = from.current;
      if (f === null || (!dragged.current && Math.hypot(e.clientX - f.x, e.clientY - f.y) < STRAYS)) return;
      dragged.current = true;
      setHeld({ id: f.id, ...designPoint(e.clientX, e.clientY), over: inMirror(e) });
    };
    const up = (e: PointerEvent): void => {
      const f = from.current;
      from.current = null;
      setHeld(null);
      if (f !== null && dragged.current && inMirror(e)) send({ kind: "act", key: key(`wear:${f.id}`) });
    };
    const away = (): void => void ((from.current = null), setHeld(null));
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", away);
    return () => (window.removeEventListener("pointermove", move), window.removeEventListener("pointerup", up), window.removeEventListener("pointercancel", away));
  }, [send]);
  const page = obs?.page;
  if (obs === null || page === undefined || !("ask" in page) || page.ask !== "gear") return null;
  const worn = wornOf(obs.artifacts), bag = [...obs.own.bag].sort((a, b) => Number(b === page.found) - Number(a === page.found));
  const takes = (id: string) => ({
    onPointerDownCapture: (e: Pointer) => void (e.button === 0 && legal.has(`wear:${id}`) && ((from.current = { id, x: e.clientX, y: e.clientY }), (dragged.current = false))),
    // The press that ends a drag is no press on the piece.
    onClickCapture: (e: { stopPropagation(): void; preventDefault(): void }) => void (dragged.current && (e.stopPropagation(), e.preventDefault(), (dragged.current = false))),
  });
  const under = barOf(phone), glass = phone ? { x: w * 0.36, y: under + 8, w: w * 0.28, h: h - under - 16 } : { x: w / 2 - 210, y: under + 24, w: 420, h: h - under - 48 };
  const says = held === null ? null : slotOf(held.id), off = says === null ? undefined : worn[says];
  const small = phone ? 13 : 16, col = { position: "absolute", top: glass.y, height: glass.h, overflowY: "auto" } as const;
  return (
    <div data-region="dress" style={{ position: "absolute", inset: 0 }}>
      <Behind {...props} at="closet" />
      <Bar {...props} />
      <div ref={mirror} data-drop="him" style={{ position: "absolute", left: glass.x, top: glass.y, width: glass.w, height: glass.h, boxSizing: "border-box", border: `${phone ? 5 : 10}px solid ${held?.over === true ? "var(--hot)" : held === null ? "var(--game-kerb)" : "var(--paper)"}`, background: "var(--game-glass)", display: "grid", placeItems: "end center", overflow: "hidden" }}>
        <Him {...looksOf(m)!} gear={held?.over === true ? { ...worn, [says!]: held.id } : worn} sign={false} h={glass.h * 0.88} dot={phone ? 2 : 4} />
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
          <div key={slot} className="row" style={{ gap: 10, flexWrap: "nowrap", alignItems: "center", background: "var(--ink)", color: "var(--paper)", padding: phone ? "3px 8px" : "10px 14px", minHeight: phone ? 40 : 74, boxSizing: "border-box" }}>
            {id === undefined ? <span style={{ width: phone ? 28 : 52 }} /> : <span style={{ display: "grid", placeItems: "center", background: "var(--game-glass)", padding: 2 }}><Hanging id={id} h={phone ? 32 : 54} /></span>}
            <span className="col" style={{ gap: 1, fontSize: small, minWidth: 0 }}><b>{id === undefined ? SLOT_NAMES[slot] : words.name(id)}</b><span>{id === undefined ? "Your own" : words.artifactWords(id)}</span></span>
          </div>
        ))(worn[slot]))}
      </div>
      <div className="col" data-region="bag" style={{ ...col, left: glass.x + glass.w + (phone ? 10 : 40), right: phone ? 10 : 40, bottom: phone ? 58 : 110, height: "auto", gap: phone ? 4 : 10, alignItems: "stretch" }}>
        <h2 className="display" style={{ margin: 0, fontSize: phone ? 16 : "var(--fs-xl)" }}><span style={PLATE}>{page.found === null || !bag.includes(page.found) ? "In your bag" : `You found: ${words.name(page.found)}`}</span></h2>
        {bag.length === 0 && <span style={{ ...PLATE, fontSize: small, alignSelf: "flex-start" }}>Nothing else to wear.</span>}
        {bag.map((id) => (
          <div key={id} data-gear={id} {...takes(id)} style={{ touchAction: "pan-y", opacity: held?.id === id ? 0.3 : 1 }}>
            <ActionButton actionKey={`wear:${id}`} style={{ width: "100%", display: "flex", gap: 10, alignItems: "center", textAlign: "left", textTransform: "none", whiteSpace: "normal", padding: phone ? "3px 8px" : "10px 14px", minHeight: phone ? 44 : 74, fontSize: small, cursor: "grab" }}>
              <span style={{ display: "grid", placeItems: "center", background: "var(--game-glass)", padding: 2 }}><Hanging id={id} h={phone ? 32 : 54} /></span>
              <span className="col" style={{ gap: 1, alignItems: "flex-start" }}><b>{words.name(id)} · {SLOT_NAMES[slotOf(id)]}</b><span>{words.artifactWords(id)}</span></span>
            </ActionButton>
          </div>
        ))}
      </div>
      <div className="row" style={{ position: "absolute", right: phone ? 10 : 40, bottom: phone ? 8 : 28, gap: 12, flexWrap: "nowrap", alignItems: "center" }}><UndoButton /><GoOn at="done" word="GO ON" /></div>
      {held !== null && <div aria-hidden="true" style={{ position: "absolute", left: held.x - 45, top: held.y - 45, pointerEvents: "none", zIndex: 50, display: held.over ? "none" : undefined }}><Hanging id={held.id} h={90} /></div>}
    </div>
  );
}
