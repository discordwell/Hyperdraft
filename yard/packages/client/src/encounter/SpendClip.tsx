// The spend clip (SPEC §5.8): what ends the turn, in one place beside the
// button that commits it. The header always shows the spend limit and how much
// of it is used; a slot per spend holds a staged card drawn as its spend band;
// the BOTH row, Drunk's glasses, the kinds Hunch counts, the Floor and what
// would be lost follow; then UNDO and END TURN with the line the spend preview
// gives it. Pointing at END TURN, or focusing it, opens the whole forecast
// above the clip. END TURN sends the legal end of turn whose spend equals the
// staging; when the preview kills, it arms in two presses (§6.8).

import { useEffect, useState, useSyncExternalStore } from "react";
import type { CardSymbol, CardUid, EncounterView } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Rect } from "../shared/layout/screens.ts";
import { skin } from "../shared/theme/skin.ts";
import { ActionButton, UiButton } from "../shared/ui/Button.tsx";
import { Glyph, Symbols } from "../shared/ui/Glyph.tsx";
import { DROP_QUIET_MS, dragOf, startPress } from "./drag.ts";
import { endTurnGuard, pressEndTurn } from "./endturn.ts";
import { guideMarks } from "./guide.ts";
import type { Forecast } from "./forecast.ts";
import { endTurnExtras, endTurnLine } from "./forecast.ts";
import { nextBillShort } from "./bill.ts";
import type { EncounterModel } from "./model.ts";
import { currentModel } from "./model.ts";
import { at } from "./place.ts";
import type { PlayAfter } from "./targeting.ts";
import type { PennantState } from "./pulp.tsx";
import { PennantArt } from "./pulp.tsx";

const KINDS: readonly CardSymbol[] = ["boot", "lens", "lips", "key", "book"];

/**
 * END TURN's face: skin A's ruled box prints the label alone; skin B paints its pennant behind the label (owner
 * 2026-12-03: "I like the more stylised End Turn banner and 3/3"; encounter/pulp.tsx).
 */
function EndFace(props: { readonly label: string; readonly state: PennantState; readonly w: number; readonly h: number }) {
  if (skin.parts.endTurn !== "pennant") return <>{props.label}</>;
  return (
    <>
      <PennantArt w={props.w} h={props.h} state={props.state} />
      {/* A long label (the armed "THIS KILLS YOU. PRESS AGAIN") breaks onto two lines at a size that reads on the cloth. */}
      <span className="pennant-label" data-long={props.label.length > 16 ? "true" : undefined}>
        {props.label}
      </span>
    </>
  );
}

/** The clip's slots: one row of up to three across the clip, under the header. */
/** The clip's header line ("SPEND AT END OF TURN" and the spend count) takes this much of its top. */
const CLIP_HEADER = 26;

export function clipSlots(clip: Rect, slotH: number, n: number): Rect[] {
  const cols = Math.max(1, Math.min(3, n));
  const pad = 8;
  const w = (clip.w - pad * (cols + 1)) / cols;
  return Array.from({ length: n }, (_, i) => ({ x: clip.x + pad + (i % cols) * (w + pad), y: clip.y + CLIP_HEADER + Math.floor(i / cols) * (slotH + pad), w, h: slotH }));
}

/** Where the rows under the slots (Drunk, Hunch, Floor, the forecast's badges) start: under the last slot, or under the header when a spend limit of 0 leaves no slot. */
export function rowsTop(clip: Rect, slots: readonly Rect[]): number {
  const last = slots[slots.length - 1];
  return last === undefined ? clip.y + CLIP_HEADER : last.y + last.h + 6;
}

/**
 * Drunk's glasses (rules 80, 165): one per point up to the cap, the free line drawn between the glasses that cost
 * nothing and those that run a bill, which are drawn in the hot colour. A drink being previewed fills its glasses
 * dotted.
 */
function Glasses(props: { readonly n: number; readonly cap: number; readonly free: number; readonly after: number | null }) {
  const label = `Drunk ${props.n} of ${props.cap}; up to ${props.free} is no bill${props.after !== null && props.after !== props.n ? `; ${props.after} after this card` : ""}`;
  return (
    <span data-region="drunk" data-drunk={props.n} data-drunk-free={props.free} className="enc-line" aria-label={label} title={label}>
      DRUNK
      {Array.from({ length: props.cap }, (_, i) => {
        const full = i < props.n;
        const ghost = !full && props.after !== null && i < props.after;
        const billed = i >= props.free;
        const ink = billed ? "var(--hot)" : "var(--paper)";
        return (
          <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
            {i === props.free && <span data-free-line="true" aria-hidden="true" style={{ width: 2, height: 17, background: "var(--paper)", opacity: 0.7, margin: "0 1px" }} />}
            <svg className="enc-glass" width={13} height={17} viewBox="0 0 13 17" data-glass={full ? "full" : ghost ? "ghost" : "empty"} data-billed={billed ? "true" : undefined} data-preview={ghost ? "true" : undefined}>
              <path d="M1 1H12L10.5 16H2.5Z" style={{ fill: "none", stroke: ink, strokeWidth: 1.5, strokeDasharray: ghost ? "2 2" : undefined }} />
              {full && <path d="M2.2 6H10.8L9.9 15H3.1Z" style={{ fill: ink }} />}
            </svg>
          </span>
        );
      })}
    </span>
  );
}

/**
 * The forecast's rows, head and words, in order. Each head appears once: closing the case is said in the CASE row.
 * Regression (2026-12-03, VERIFY-client-b): a closing turn labelled two rows CASE, the second "closes. Nothing acts
 * after it."
 */
export function receiptRows(f: Forecast, enc: EncounterView, spends: readonly { readonly name: string; readonly symbols: readonly string[] }[]): (readonly [string, string])[] {
  const s = f.summary;
  const threats = enc.enemies.flatMap((e) => (e.intent === null ? [] : [`${e.cast ?? e.name}: ${e.intent.text}`]));
  if (enc.scene.intent !== null) threats.push(`${enc.scene.name}: ${enc.scene.intent.text}`);
  if (enc.stalling !== null) threats.push(enc.stalling.text);
  const placed = f.placed.length === 0 ? "nothing goes on the case" : f.placed.map((p) => `${p.n} on ${p.name}${p.fills ? ", which fills" : ""}`).join("; ");
  const rows: (readonly [string, string])[] = [
    ["SPEND", spends.length === 0 ? "nothing" : spends.map((c) => `${c.name} (${c.symbols.join(", ")})`).join("; ")],
    ["CASE", s.closes ? `${placed}. The case closes, and nothing acts after it.` : placed],
  ];
  if (s.hunchWilds > 0) rows.push(["HUNCH", `+${s.hunchWilds} wild`]);
  if (s.floorWilds > 0) rows.push(["FLOOR", `+${s.floorWilds} wild`]);
  else if (enc.floorOff) rows.push(["FLOOR", "not this turn: something already went on a step"]);
  if (s.lost > 0) rows.push(["LOST", `${s.lost} symbol${s.lost === 1 ? "" : "s"} no step can take`]);
  if (s.closes) return rows;
  if (f.discards.length > 0) rows.push(["HAND", `${f.discards.join(", ")} to the discard pile`]);
  if (f.keeps.length > 0) rows.push(["KEEP", f.keeps.join(", ")]);
  rows.push(["THEN", threats.length === 0 ? "no shown threats" : threats.join("; ")]);
  rows.push(["YOU", `${f.hp === null ? `about ${enc.incoming.afterBlock} HP (shown threats only)` : `-${f.hp} HP`}${f.blocked > 0 ? `, ${f.blocked} into Block` : ""}${f.statuses.length > 0 ? `, ${f.statuses.join(", ")}` : ""}${f.added > 0 ? `, ${f.added} card${f.added === 1 ? "" : "s"} added to your piles` : ""}`]);
  if (f.hp === null && f.then !== null) rows.push(["AFTER", `then ${f.then}: what follows is not known yet`]);
  // Rule 172: the bill the next turn starts with, in the observation's words.
  if (enc.bill.next !== null) rows.push(["BILL", enc.bill.next.text]);
  return rows;
}

/** The whole forecast, standing on the clip's top edge over the stage's lower right. */
function Receipt(props: { readonly f: Forecast; readonly m: EncounterModel; readonly staged: readonly CardUid[] }) {
  const { f, m } = props;
  const spends = [...props.staged.map((u) => m.faceOf(u)), ...m.enc.bothSpends].filter((x) => x !== null);
  return (
    <div
      data-region="end-turn-forecast"
      className="paper enc-receipt"
      role="note"
      style={{ position: "absolute", left: m.layout.clip.x - 48, width: m.layout.clip.w + 48, bottom: m.layout.bottom.y + m.layout.bottom.h - m.layout.clip.y + 8, zIndex: "var(--z-inspect)", padding: "8px 10px", border: "var(--stroke) solid var(--ink)", boxShadow: "var(--shadow-hard)" }}
    >
      <div className="display" style={{ fontSize: "var(--fs-lg)" }}>
        AT THE END OF THIS TURN
      </div>
      {receiptRows(f, m.enc, spends).map(([head, body]) => (
        <div key={head} data-receipt-row={head} style={{ display: "flex", gap: 8 }}>
          <b style={{ width: 54, flex: "none" }}>{head}</b>
          <span>{body}</span>
        </div>
      ))}
    </div>
  );
}

export function SpendClip(props: { readonly m: EncounterModel; readonly forecast: Forecast | null; readonly after: PlayAfter | null }) {
  const store = useStore();
  const snap = useSnap();
  const drag = dragOf(store);
  const dragging = useSyncExternalStore(drag.subscribe, drag.get, drag.get);
  const [open, setOpen] = useState(false);
  const { m, forecast: f, after } = props;
  const { enc, pv, layout } = m;
  const pending = m.live && enc.pending !== null;
  // The forecast is for the turn being planned: a press that ends the turn closes it, and it opens again
  // only when the pointer comes back to END TURN, so the next turn's board is not hidden under it.
  useEffect(() => setOpen(false), [snap.revision]);
  const staged = snap.staging.spend;
  const limit = enc.spendLimit;
  const nSlots = Math.max(limit, staged.length, after?.spendLimit ?? 0);
  const slots = clipSlots(layout.clip, layout.clipSlots[0]?.h ?? 64, nSlots);
  const kinds = new Set<CardSymbol>();
  for (const u of staged) for (const sym of m.faceOf(u)?.symbols ?? []) if (sym !== "wild") kinds.add(sym);
  for (const b of enc.bothSpends) for (const sym of b.symbols) if (sym !== "wild") kinds.add(sym);
  const key = pending ? null : store.endTurnKey();
  const s = f?.summary ?? null;
  // The same guard the E key meets (endturn.ts); the arm button carries the key it will send (SPEC §14.1).
  const guard = f === null || !m.live ? null : endTurnGuard(store, snap);
  const armed = guard === "kills" && snap.endArmed === "kills";
  const asking = guard === "ask" && snap.endArmed === "ask";
  const closes = s?.closes === true;
  // A card that closes a spend slot for the turn (Under the Table) shows the slot it closes; a drink closes none.
  const cracked = after !== null && after.spendLimit < limit ? limit - after.spendLimit : 0;
  const gained = after !== null && after.spendLimit > limit ? after.spendLimit - limit : 0;
  // SPEC §6.4-6.5, before the drink: what it does to Drunk, and the next turn's bill from the sampled result.
  // It stands on the glasses' row, which the clip always has room for.
  const drinkLine = after === null || after.drunk === pv.drunk ? null : `→ ${after.drunk}${after.nextBill === "unknown" ? "" : ` · ${nextBillShort(after.nextBill) ?? "NO BILL"}`}`;
  const hot = dragging !== null && dragging.zone === "spend";
  const label = armed ? "THIS KILLS YOU. PRESS AGAIN" : closes ? "CLOSE THE CASE" : "END TURN";
  const pennant = skin.parts.endTurn === "pennant";
  const legal = key !== null && store.isLegal(key);
  const top = rowsTop(layout.clip, slots);
  return (
    <>
      <div data-region="clip" className="enc-panel" style={at(layout.clip, { outline: hot ? "var(--stroke-heavy) solid var(--spot)" : undefined })}>
        <div className="enc-line" style={{ position: "absolute", left: 8, right: 8, top: 4, justifyContent: "space-between" }}>
          <span>SPEND AT END OF TURN</span>
          <span data-region="spend-limit" data-spend-limit={limit} className="enc-badge" aria-label={`${staged.length} of ${limit} spends used`}>
            {staged.length} OF {limit} SPEND{limit === 1 ? "" : "S"}
          </span>
        </div>
      </div>
      {slots.map((r, i) => {
        const uid = staged[i];
        const face = uid === undefined ? null : m.faceOf(uid);
        const crack = i >= limit - cracked && i < limit;
        const extra = i >= limit;
        if (uid === undefined || face === null)
          return (
            <div key={`slot${i}`} className="enc-clip-slot" data-slot={i} data-cracked={crack ? "true" : undefined} data-preview={crack || extra ? "true" : undefined} style={at(r, { zIndex: 2, borderStyle: extra ? "dotted" : "dashed" })}>
              {crack ? (
                <svg width={r.w} height={r.h} style={{ position: "absolute", inset: 0 }} aria-hidden="true">
                  <path d={`M${r.w * 0.2} 0L${r.w * 0.42} ${r.h * 0.45}L${r.w * 0.33} ${r.h * 0.55}L${r.w * 0.6} ${r.h}`} style={{ fill: "none", stroke: "var(--paper)", strokeWidth: 2.5 }} />
                </svg>
              ) : null}
              <span className="display small">{crack ? "CLOSED BY THIS CARD" : extra ? "OPENED BY THIS CARD" : `SPEND ${i + 1}`}</span>
            </div>
          );
        return (
          <button
            type="button"
            key={uid}
            className="enc-clip-card"
            data-card-uid={uid}
            data-staged="true"
            aria-label={`${face.name}, staged to spend ${face.symbols.join(" ")}. Press to return it to the hand.`}
            onClick={() => {
              if (drag.swallowClick) return;
              store.unstage(uid);
            }}
            onPointerDown={(e) => startPress(store, () => currentModel(store), uid, "clip", e.nativeEvent, r)}
            style={at(r, { zIndex: 3, transform: "rotate(-2deg)", visibility: dragging?.uid === uid ? "hidden" : "visible", touchAction: "none" })}
          >
            <span className="display" style={{ fontSize: r.w < 110 ? "var(--fs-sm)" : "var(--fs-md)", lineHeight: 1, whiteSpace: "nowrap", overflow: "hidden", maxWidth: "100%" }}>
              {face.name}
            </span>
            <Symbols symbols={face.symbols} size={r.h < 64 ? 20 : 24} />
          </button>
        );
      })}
      <div style={{ position: "absolute", left: layout.clip.x + 8, width: layout.clip.w - 16, top, bottom: layout.bottom.y + layout.bottom.h - layout.endTurn.y + 4, display: "flex", flexDirection: "column", gap: 4, overflow: "hidden", zIndex: 2 }}>
        {gained > 0 && (
          <div className="enc-line" data-preview="true">
            +{gained} SPEND{gained === 1 ? "" : "S"}
          </div>
        )}
        {enc.bothSpends.length > 0 && (
          <div className="enc-line" style={{ flexWrap: "wrap" }}>
            <span className="enc-badge">BOTH</span>
            {enc.bothSpends.map((b) => (
              <span key={b.uid} data-both-uid={b.uid} style={{ display: "inline-flex", gap: 3, alignItems: "center" }}>
                {b.name} <Symbols symbols={b.symbols} size={16} />
              </span>
            ))}
          </div>
        )}
        {enc.nextPlayHasBoth && <div className="enc-line">NEXT CARD PLAYED HAS BOTH</div>}
        <div className="enc-line" style={{ justifyContent: "space-between" }}>
          <span className="enc-line" style={{ gap: 6 }}>
            <Glasses n={pv.drunk} cap={enc.bill.cap} free={enc.bill.free} after={after?.drunk ?? null} />
            {drinkLine !== null && (
              <span data-preview="true" data-drink-preview="true" style={{ whiteSpace: "nowrap" }}>
                {drinkLine}
              </span>
            )}
          </span>
          {(kinds.size >= 3 || (s !== null && s.hunchWilds > 0)) && (
            <span className="enc-line" data-hunch={kinds.size} aria-label={`Hunch: ${kinds.size} kinds shown: ${[...kinds].join(" ")}`}>
              HUNCH
              {KINDS.map((k) =>
                kinds.has(k) ? (
                  <Glyph key={k} glyph={{ set: "symbol", name: k }} size={15} title={k} />
                ) : (
                  <svg key={k} width={15} height={15} viewBox="0 0 15 15" aria-hidden="true">
                    <circle cx={7.5} cy={7.5} r={5} style={{ fill: "none", stroke: "var(--paper)", strokeWidth: 1.5, strokeDasharray: "2 2" }} />
                  </svg>
                ),
              )}
              {s !== null && s.hunchWilds > 0 && (
                <span className="enc-badge" data-preview="true">
                  +{s.hunchWilds} WILD
                </span>
              )}
            </span>
          )}
        </div>
        <div className="enc-line" style={{ flexWrap: "wrap" }}>
          {enc.floorOff && staged.length + enc.bothSpends.length >= 2 ? (
            <span className="enc-badge">NO FLOOR THIS TURN</span>
          ) : s !== null && s.floorWilds > 0 ? (
            <span className="enc-badge" data-preview="true" data-floor="true">
              FLOOR +{s.floorWilds} WILD
            </span>
          ) : null}
          {s !== null && s.lost > 0 && (
            <span className="enc-badge" data-preview="true" data-lost={s.lost}>
              {s.lost} LOST
            </span>
          )}
        </div>
        {f !== null && !pending && endTurnExtras(f).length > 0 && (
          <div className="enc-line" data-end-turn-extras="true" style={{ flexWrap: "wrap", gap: 4, fontSize: "var(--fs-xs)" }} aria-label={`Ending the turn also: ${endTurnExtras(f).join(", ")}`}>
            THEN
            {endTurnExtras(f).map((x) => (
              <span key={x} className="enc-badge" data-preview="true">
                {x}
              </span>
            ))}
          </div>
        )}
        {snap.status !== null && (
          <div className="small" data-region="status" role="status">
            {snap.status}
          </div>
        )}
      </div>
      <div style={at({ x: layout.clip.x + 8, y: layout.endTurn.y, w: layout.endTurn.x - layout.clip.x - 16, h: layout.endTurn.h }, { display: "flex", zIndex: 2 })}>
        <UiButton onClick={() => store.undo()} disabled={snap.undoDepth === 0} label={snap.undoDepth > 0 ? `Undo ${snap.undoDepth}` : "Nothing to undo"} data={{ control: "undo" }}>
          <span style={{ whiteSpace: "nowrap", fontSize: layout.clip.w < 300 ? "var(--fs-md)" : undefined }}>UNDO{snap.undoDepth > 0 ? ` ${snap.undoDepth}` : ""}</span>
        </UiButton>
      </div>
      <div
        data-region="end-turn"
        data-guide={guideMarks(snap)?.end === true ? "end" : undefined}
        style={at(layout.endTurn, { display: "flex", flexDirection: "column", zIndex: 2 })}
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClickCapture={(e) => {
          // SPEC §6.8: a press right after a drop never ends the turn.
          if (store.clock.now() - drag.lastDropAt < DROP_QUIET_MS) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {guard !== null && !armed && !asking && key !== null ? (
          <button
            type="button"
            className={pennant ? "pennant" : undefined}
            data-control="end-turn-arm"
            data-arms={guard}
            data-action-key={key}
            data-action-name={store.nameOf(key)}
            aria-label={store.nameOf(key)}
            data-danger={guard === "kills" ? "true" : undefined}
            onClick={() => pressEndTurn(store, snap)}
            style={{ flex: 1, fontSize: "var(--fs-xl)" }}
          >
            <EndFace label={label} state={guard === "kills" ? "armed" : "ready"} w={layout.endTurn.w} h={layout.endTurn.h} />
          </button>
        ) : asking ? (
          // Both buttons take the row's height, so the pennant's label stands in the middle of its cloth. Regression
          // (2026-12-03, VERIFY-client-b): `.row` sat END ANYWAY at its content's height and the label on the top edge.
          <div className="row" style={{ flex: 1, gap: 6, flexWrap: "nowrap", alignItems: "stretch" }}>
            <UiButton onClick={() => store.disarmEndTurn()} data={{ control: "end-turn-back" }}>
              BACK
            </UiButton>
            <ActionButton actionKey={key} className={pennant ? "pennant" : undefined} style={{ flex: 1, fontSize: "var(--fs-lg)", borderWidth: "var(--stroke)" }}>
              <EndFace label="END ANYWAY" state={legal ? "ready" : "off"} w={layout.endTurn.w - 56} h={layout.endTurn.h} />
            </ActionButton>
          </div>
        ) : (
          <ActionButton actionKey={key} danger={armed} className={pennant ? "pennant" : undefined} reason={pending ? "Finish the choice first." : undefined} style={{ flex: 1, fontSize: armed ? "var(--fs-md)" : "var(--fs-xl)", borderWidth: "var(--stroke)" }}>
            <EndFace label={label} state={armed ? "armed" : legal ? "ready" : "off"} w={layout.endTurn.w} h={layout.endTurn.h} />
          </ActionButton>
        )}
      </div>
      <div data-region="end-turn-line" className="small" style={{ position: "absolute", left: layout.clip.x + 8, width: layout.clip.w - 16, top: layout.endTurn.y + layout.endTurn.h + 2, textAlign: "right", lineHeight: 1.2, zIndex: 2, whiteSpace: "nowrap", overflow: "hidden" }}>
        {pending ? (
          "Finish the choice first."
        ) : asking ? (
          <span data-end-turn-ask="true">End without spending? Your hand is discarded.</span>
        ) : f === null ? null : (
          <span data-end-turn-line="true">{endTurnLine(f, enc)}</span>
        )}
      </div>
      {open && f !== null && !pending && <Receipt f={f} m={m} staged={staged} />}
    </>
  );
}
