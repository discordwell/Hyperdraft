// An enemy's intent as chips over its head (ui-v2 D1 to D5; audit 5.3 C1),
// in place of the speech bubble's sentence. The owner, 2026-12-04 (BRIEF
// 5.4): "Damage can be indicated by a symbol and then you can show if they're
// going to inflict a debuff", "a bullet symbol and then 2x10". Each chip is
// one part of the action in the order it runs: the weapon and the number that
// lands, "2×" small before it, the status it puts on you riding on it, the
// by-then mark when a status not yet shown changes the number, the door with
// faces for who comes in, dashed with 0 when the action would do nothing now
// (rule 155). Its words are a tooltip away (hover, long-press, focus), and the
// row's accessible name is the engine's own sentence. Once the screen is
// settled the chips are the plan's (plan.ts, core's endTurnPlan): with a spend
// staged, each move as it lands after the spend, and none for an enemy gone
// first or a case that closes first; while a replay runs, the intents it has
// presented. A row too wide for its stretch is drawn smaller, never over a
// face (layout/encounter.ts `chips`).

import type { EnemyUid, IntentView, Statuses } from "@yard/core";
import type { HTMLAttributes } from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { ChipSlot } from "../shared/layout/encounter.ts";
import { EnemyFace } from "../shared/ui/Face.tsx";
import { StatusChip, SymChip } from "../shared/ui/Sym.tsx";
import { useTip } from "../shared/ui/Tip.tsx";
import { STATUS_SYMBOL } from "../shared/theme/symbols.ts";
import type { Chip } from "./chips.ts";
import { HIDDEN_CHIP, intentChips } from "./chips.ts";
import type { EncounterModel } from "./model.ts";
import { stepsOf } from "./beats.ts";
import type { Aim } from "./targeting.ts";
import type { ScreenPlan } from "./plan.ts";
import { boardActor, plannedIntent } from "./plan.ts";
import { patternTip } from "./Pattern.tsx";

/** The chips' gap in a row, and the smallest a row is drawn to fit its stretch, at u = 1. */
const GAP = 6;
const MIN_FIT = 0.6;

/** The intent an enemy shows now: the one the replay has presented, else the newest observation's. */
function shownIntent(m: EncounterModel, uid: number, presented: ReadonlyMap<string, IntentView | null>): IntentView | null {
  const key = `e${uid}`;
  if (presented.has(key)) return presented.get(key)!;
  return m.enc.enemies.find((x) => x.uid === uid)?.intent ?? null;
}

/** What an enemy's row draws: the plan's move once settled, else the presented one; and the statuses its arithmetic reads. */
function rowIntent(m: EncounterModel, uid: number, plan: ScreenPlan | null, presented: ReadonlyMap<string, IntentView | null>): { readonly intent: IntentView | null; readonly statuses: Statuses | null; readonly acts: boolean } {
  const actor = plan === null ? null : boardActor(plan.plan, uid);
  const statuses = m.pv.enemies.find((e) => e.uid === uid)?.statuses ?? m.enc.enemies.find((x) => x.uid === uid)?.statuses ?? null;
  if (plan === null || actor === null) return { intent: shownIntent(m, uid, presented), statuses, acts: true };
  return { intent: plannedIntent(plan, actor), statuses: actor.statuses ?? statuses, acts: !plan.staged || actor.acts };
}

export function IntentRow(props: { readonly m: EncounterModel; readonly aim: Aim; readonly uid: number; readonly slot: ChipSlot; readonly plan: ScreenPlan | null; readonly reduced: boolean }) {
  const snap = useSnap();
  const store = useStore();
  const { m, uid, slot } = props;
  const { intent, statuses, acts } = rowIntent(m, uid, props.plan, snap.intents);
  const steps = stepsOf(m.enc.beats);
  const ctx = { actor: statuses, you: m.pv.statuses, meter: m.enc.meter, steps };
  // Each chip's tooltip shows the enemy's pattern under its words (Pattern.tsx; the owner's late notes, 2026-12-06,
  // item 10). Hidden intents (V34f) hide what it does now, not its pattern, which the wiki prints: no move is ringed.
  const extra = patternTip(store.currentSession()?.pattern({ of: "enemy", uid: uid as EnemyUid }) ?? null, m.enc.intentsHidden ? null : (intent?.action ?? null), Math.min(1, m.layout.u) * 0.8, ctx);
  const chips: readonly Chip[] = (m.enc.intentsHidden ? (acts ? [HIDDEN_CHIP] : []) : intent === null ? [] : intentChips(intent, ctx)).map((c) => ({ ...c, tip: { ...c.tip, extra } }));
  if (chips.length === 0) return null;
  const aimKey = props.aim.keys.get(uid);
  const who = m.enemyName(uid);
  const said = m.enc.intentsHidden ? "Intent hidden" : `${who} intends: ${intent?.text ?? ""}`;
  return (
    <ChipRow
      m={m}
      chips={chips}
      slot={slot}
      reduced={props.reduced}
      row={{
        "data-intent-of": uid,
        "data-nothing": intent?.nothing ?? undefined,
        "aria-label": said,
        onContextMenu: (ev) => {
          ev.preventDefault();
          store.inspect({ kind: "enemy", uid });
        },
        // While aiming, pressing a chip plays on its enemy and pointing at it moves the aim (SPEC §6.2); the plate is the
        // one button with the key. Otherwise a press opens its panel, as its plate's does.
        onPointerEnter: () => aimKey !== undefined && store.setAimAt(uid),
        onClick: () => (aimKey !== undefined ? store.press(aimKey) : store.inspect({ kind: "enemy", uid })),
      }}
      cursor={aimKey !== undefined ? "crosshair" : "pointer"}
    />
  );
}

/** What a row of chips carries besides its chips: its data attributes, accessible name and handlers. */
type RowProps = { readonly "aria-label": string; readonly [data: `data-${string}`]: string | number | undefined } & Pick<HTMLAttributes<HTMLDivElement>, "onContextMenu" | "onPointerEnter" | "onClick">;

/** The case band's panel and its on-fill tabs, in page pixels: where a big head's chips may not stand over it. */
function bandRects(): DOMRect[] {
  if (typeof document === "undefined") return [];
  return [...document.querySelectorAll("[data-band], [data-band] .enc-tab")].map((e) => e.getBoundingClientRect());
}

/**
 * A row of chips standing on its slot's foot: at its natural width, centred over `slot.over` or against the slot's
 * edge, and drawn smaller (down to `MIN_FIT`) when its stretch is narrower, never taller. A big head's row stands over
 * the head, in the case band's strip, unless the band's panel or a tab is there; then beside the head (`slot.beside`).
 */
export function ChipRow(props: { readonly m: EncounterModel; readonly chips: readonly Chip[]; readonly slot: ChipSlot; readonly reduced: boolean; readonly row: RowProps; readonly cursor?: string | undefined }) {
  const { m, chips } = props;
  const u = m.layout.u;
  const row = useRef<HTMLDivElement>(null);
  const over = `${props.slot.x},${props.slot.foot},${props.slot.w}`;
  const [aside, setAside] = useState<string | null>(null);
  const slot = aside === over && props.slot.beside !== undefined ? props.slot.beside : props.slot;
  const key = `${chips.map((c) => `${c.sym}${c.times ?? ""}:${c.n ?? ""}:${c.riders.length}:${c.faces.length}`).join("|")}@${slot.x},${slot.w},${slot.foot},${u}`;
  const [fit, setFit] = useState<{ readonly key: string; readonly left: number; readonly k: number } | null>(null);
  useLayoutEffect(() => {
    const el = row.current;
    if (el === null) return;
    const natural = el.offsetWidth;
    const k = Math.max(MIN_FIT, Math.min(1, slot.w / Math.max(1, natural)));
    const w = natural * k;
    const left = slot.align === "end" ? slot.w - w : slot.align === "start" ? 0 : Math.max(0, Math.min(slot.w - w, slot.over - slot.x - w / 2));
    if (fit === null || fit.key !== key || Math.abs(fit.left - left) > 0.5 || Math.abs(fit.k - k) > 0.001) {
      setFit({ key, left, k });
      return;
    }
    // Placed over a big head: beside it instead when the band's panel or a tab stands there.
    if (props.slot.beside !== undefined && aside !== over) {
      const r = el.getBoundingClientRect();
      if (bandRects().some((b) => r.left < b.right && b.left < r.right && r.top < b.bottom && b.top < r.bottom)) setAside(over);
    }
  });
  const placed = fit !== null && fit.key === key;
  return (
    <div
      ref={row}
      role="group"
      {...props.row}
      style={{
        position: "absolute",
        left: slot.x + (placed ? fit.left : 0),
        bottom: m.layout.backdrop.h - slot.foot,
        // Its natural width wherever it stands, so the fit measures the row and not the room left of the screen's edge.
        width: "max-content",
        display: "flex",
        alignItems: "flex-end",
        gap: GAP * u,
        transform: placed && fit.k < 1 ? `scale(${fit.k})` : undefined,
        transformOrigin: "0 100%",
        visibility: placed ? "visible" : "hidden",
        zIndex: "var(--z-live)",
        cursor: props.cursor,
      }}
    >
      {chips.map((c, i) => (
        <IntentChip key={i} chip={c} u={u} act={m.act} reduced={props.reduced} />
      ))}
    </div>
  );
}

/** One chip: its glyph, number, faces and riders, with its tooltip on hover, focus and long-press. */
export function IntentChip(props: { readonly chip: Chip; readonly u: number; readonly act: number; readonly reduced: boolean }) {
  const { chip: c, u } = props;
  const tip = useTip(c.tip, { reduced: props.reduced });
  const label = `${c.tip.title}. ${c.tip.line}${c.tip.math != null ? ` ${c.tip.math}` : ""}`;
  return (
    <SymChip
      family={c.family}
      sym={c.sym}
      n={c.n}
      times={c.times}
      label={label}
      scale={u}
      mark={c.byThen === null ? null : { sym: STATUS_SYMBOL[c.byThen.status], n: c.byThen.stacks }}
      struck={c.nothing}
      faces={
        c.faces.length === 0 ? undefined : (
          <span style={{ display: "inline-flex", marginRight: 2 * u }}>
            {c.faces.map((f, k) => (
              <EnemyFace key={f} enemy={f} act={props.act} size={30 * u} style={k > 0 ? { marginLeft: -8 * u } : {}} />
            ))}
          </span>
        )
      }
      attrs={{
        ...tip,
        "data-chip-sym": c.sym,
        "data-chip-n": c.n ?? undefined,
        "data-chip-hit": c.hit?.perHit,
        "data-chip-hits": c.hit?.hits,
      }}
    >
      {c.riders.map((r) => (
        <span key={r.status} data-rider={r.status} style={{ marginLeft: 4 * u, display: "inline-flex" }}>
          <StatusChip sym={STATUS_SYMBOL[r.status]} n={r.stacks} kind="hurt" label={`${r.stacks} ${r.status} on you`} scale={u * 1.15} />
        </span>
      ))}
    </SymChip>
  );
}
