// A ritual piece of the last act's kit (rules 189-193; Her Mark 4c, K4), drawn small wherever the screens show one: its
// own picture (the find's, else its kind's `piece/<kind>`), under the pointer its name (where it came from, the content's
// words) and what it does in the last case, and that a find comes to a full kit. The run bar's four slots, the Act 3
// office's blotter, a lead's find on its card and pin, the receipt, a step at the mirror.

import { useTapPad } from "./TapPad.tsx";
import type { CSSProperties } from "react";
import type { FindDef, KitPieceView, LeadFindView, PieceKind } from "@yard/core";
import { KIT_CAP } from "@yard/core";
import { useSnap, useStore } from "../app/context.tsx";
import { Art } from "./Art.tsx";
import { useTip } from "./Tip.tsx";

/** A piece as the screens draw it: its kind, its name, its picture (a find's resolves to `piece/<kind>`) and what it does in the last case; without that, as the kit's own of its kind says it. */
export type PieceLook = Pick<LeadFindView, "kind" | "name" | "picture" | "full"> & Partial<Pick<LeadFindView, "says">>;

/** A content find as a piece's look: its picture, else its kind's. */
export const findLook = (f: FindDef): PieceLook => ({ kind: f.kind, name: f.name, picture: f.picture ?? `piece/${f.kind}` });

/** How many slots the run bar draws for the kit: the book's and KIT_CAP more (rule 189: "you can carry four"). */
export const KIT_SLOTS = KIT_CAP + 1;

/**
 * One piece, `size` px tall, its picture contained; `data` names it for the checks and the cues (`data-<k>`). `crossed`
 * strikes it through: a piece put out of the kit, or a find the kit did not take.
 */
export function PieceMark(props: { readonly piece: PieceLook; readonly size: number; readonly act: number; readonly data?: Record<string, string>; readonly crossed?: boolean; readonly focusable?: boolean; readonly style?: CSSProperties }) {
  const snap = useSnap();
  const says = props.piece.says ?? snap.obs?.run?.kit?.find((p) => p.kind === props.piece.kind)?.says ?? "";
  const tip = useTip({ title: props.piece.name, line: props.piece.full === true ? `${says} Your kit is full. You choose which piece stays behind for it.` : says, page: "t:piece" }, { focusable: props.focusable ?? true });
  const data = Object.fromEntries(Object.entries(props.data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  // A piece is drawn as small as 19 px; on a phone it is tapped for its name as a tap's size (.piece-mark is positioned).
  const pad = useTapPad(true);
  return (
    <span {...tip} {...data} className="piece-mark" data-piece={props.piece.kind} data-crossed={props.crossed === true ? "true" : undefined} role="img" aria-label={props.piece.name} style={{ width: props.size, height: props.size, ...props.style }}>
      <Art assetKey={props.piece.picture} act={props.act} fit="contain" />
      {props.crossed === true && (
        <svg className="piece-cross" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden="true">
          <path d="M1 9 L9 1" />
        </svg>
      )}
      {pad.node}
    </span>
  );
}

/** The kinds of the pieces the last step put in the kit (its `piece` events): their slots land. */
function landedKinds(events: readonly unknown[]): ReadonlySet<PieceKind> {
  const out = new Set<PieceKind>();
  const walk = (xs: readonly unknown[]) => {
    for (const x of xs) {
      if (x === null || typeof x !== "object") continue;
      const o = x as { readonly block?: unknown; readonly children?: readonly unknown[]; readonly e?: string; readonly piece?: { readonly kind: PieceKind } };
      if (o.block !== undefined) walk(o.children ?? []);
      else if (o.e === "piece" && o.piece !== undefined) out.add(o.piece.kind);
    }
  };
  walk(events);
  return out;
}

/** A place in the kit with nothing in it. Regression (a stranger, 2026-12-28): the four dashed boxes that the last act brings said nothing to a finger. */
function EmptySlot(props: { readonly size: number; /** Kept for this one piece, which stands in it in outline. Regression (a newcomer, 2026-12-28): his kit was full, one piece had to stay behind, and a place in it stood empty. */ readonly kept?: FindDef | undefined; readonly act: number }) {
  const { kept } = props;
  const tip = useTip(kept !== undefined ? { title: kept.name, line: "This place in your kit is kept for them. One case in this act pays them.", page: "t:kit" } : { title: "Your kit", line: `Room for a piece that helps you in this act's last case. Some leads pay one, and you can carry ${KIT_SLOTS}.`, page: "t:kit" }, { focusable: false });
  const pad = useTapPad(true);
  return (
    <span {...tip} className="kit-slot" data-kit-slot="empty" role="img" aria-label="An empty place in your kit" style={{ width: props.size, height: props.size, ...pad.style }}>
      {kept !== undefined && <Art assetKey={findLook(kept).picture} act={props.act} fit="contain" style={{ filter: "brightness(0) invert(1)", opacity: 0.3 }} />}
      {pad.node}
    </span>
  );
}

/**
 * The kit on the run bar (rule 189; K4): four slots from the last act's day 1, the book's first, then the others in the
 * order they went in; an empty slot a hairline frame. A piece that went in with the last step lands in its slot (the
 * receipt's find, the carried chalk as the act opens, the top-up as the boss case opens).
 */
export function KitSlots(props: { readonly kit: readonly KitPieceView[]; readonly act: number; readonly size?: number }) {
  const snap = useSnap();
  const landed = landedKinds(snap.lastEvents);
  const size = props.size ?? 24;
  const book = props.kit.find((p) => p.kind === "book") ?? null;
  const { game } = useStore();
  const books = Object.values(game.content.cases).map((c) => c.find).find((f) => f?.kind === "book");
  const others = props.kit.filter((p) => p.kind !== "book");
  const slots: (KitPieceView | null)[] = [book, ...others, ...Array.from({ length: Math.max(0, KIT_SLOTS - 1 - others.length) }, () => null)];
  return (
    <span data-region="kit" className="kit-slots" role="group" aria-label={props.kit.map((p) => p.name).join(", ")}>
      {slots.map((p, i) =>
        p === null ? (
          <EmptySlot key={i} size={size} act={props.act} kept={i === 0 ? books : undefined} />
        ) : (
          <span key={i} className="kit-slot" data-kit-slot="full" data-landed={landed.has(p.kind) ? "true" : undefined} style={{ width: size, height: size, ...({ "--land-i": i } as CSSProperties) }}>
            <PieceMark piece={p} size={size} act={props.act} data={{ "kit-piece": p.kind, "kit-from": String(p.from) }} />
          </span>
        ),
      )}
    </span>
  );
}
