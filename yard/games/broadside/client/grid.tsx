// One grid for every pile of cards: the deck, the draw pile, what was discarded, and a pick from the deck. Cards that are
// the same stand as one with a number. Where there is no room for whole cards they stand as tiles.

import type { CSSProperties, ReactNode } from "react";
import { CARDS } from "../content/cards.ts";
import { tongue } from "../content/game.ts";
import { PILE_WORDS } from "../content/words.ts";
import type { CardInDeck } from "../../../packages/run/src/types.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { CardFace, TALL, picturesOf, useCardTip } from "./card.tsx";
import { cardName } from "./engine.ts";
import type { Sort } from "./local.ts";
import { Picture } from "./pictures.tsx";

export type Group = { readonly id: string; readonly level: number; readonly uids: readonly string[] };

const BUILDS = ["starter", "guns", "helm", "guard", "mines", "curse"];
const costOf = (g: Group): number => tongue.face(g.id, g.level).cost ?? 99;
const buildOf = (g: Group): number => BUILDS.indexOf(CARDS[g.id as keyof typeof CARDS].build);
const byName = (a: Group, b: Group): number => cardName(a.id, a.level).localeCompare(cardName(b.id, b.level));
const ORDER: Readonly<Record<Sort, (a: Group, b: Group) => number>> = {
  build: (a, b) => buildOf(a) - buildOf(b) || costOf(a) - costOf(b) || byName(a, b),
  cost: (a, b) => costOf(a) - costOf(b) || buildOf(a) - buildOf(b) || byName(a, b),
  name: byName,
  taken: () => 0,
};

/** The cards of a pile, the same ones together, in the order asked for. */
export function grouped(cards: readonly CardInDeck[], sort: Sort): Group[] {
  const out = new Map<string, { id: string; level: number; uids: string[] }>();
  for (const c of cards) {
    const key = `${c.id}+${c.level}`;
    const group = out.get(key) ?? { id: c.id, level: c.level, uids: [] };
    group.uids.push(c.uid);
    out.set(key, group);
  }
  return [...out.values()].sort(ORDER[sort]);
}

const GAP = 12;
/** The narrowest a whole card can be read at: a little under the shelf of the gas station on a phone. */
const READABLE = 96;

/** The widest `n` cards can stand in a room, whole. */
function widest(n: number, w: number, h: number, most: number): number {
  let best = 0;
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    best = Math.max(best, Math.min(most, (w - GAP * (cols - 1)) / cols, (h - GAP * (rows - 1)) / rows / TALL));
  }
  return Math.floor(best);
}

type GridProps = {
  readonly groups: readonly Group[];
  readonly w: number;
  readonly h: number;
  readonly most?: number;
  /** The card shown large beside the grid, by one of its uids. */
  readonly picked?: string | null;
  readonly onPick?: (uid: string) => void;
  readonly onPoint?: (uid: string) => void;
};

export function Grid(props: GridProps) {
  const { groups, w, h } = props;
  const wide = widest(groups.length, w, h, props.most ?? 190);
  if (groups.length === 0) return <p className="bs-empty">{PILE_WORDS.empty}</p>;
  if (wide >= READABLE) {
    return (
      <div className="bs-grid" style={{ width: w, maxHeight: h, gap: GAP }}>
        {groups.map((g) => <Cell key={g.uids[0]} group={g} grid={props}><CardFace id={g.id} level={g.level} w={wide} count={g.uids.length} /></Cell>)}
      </div>
    );
  }
  const gap = 6;
  const tall = 46;
  const rows = Math.max(1, Math.floor((h + gap) / (tall + gap)));
  const cols = Math.max(2, Math.ceil(groups.length / rows));
  return (
    <div className="bs-tiles" style={{ width: w, gap, gridTemplateColumns: `repeat(${cols}, minmax(0, ${Math.min(210, Math.floor((w - gap * (cols - 1)) / cols))}px))`, gridAutoRows: tall }}>
      {groups.map((g) => <Cell key={g.uids[0]} group={g} grid={props}><Tile group={g} /></Cell>)}
    </div>
  );
}

function Tile({ group }: { readonly group: Group }) {
  const c = tongue.card(group.id, group.level);
  const picture = picturesOf(tongue.face(group.id, group.level).does)[0] ?? "ticket";
  return (
    <span className="bs-tile" data-card={group.id} style={{ "--ground": `var(--game-${c.build}-ground)`, "--light": `var(--game-${c.build}-light)`, "--cut": `var(--game-${c.build}-low)`, "--edge": `var(--game-edge-${c.rarity})` } as CSSProperties}>
      <i><Picture name={picture} size={24} /></i>
      <span>{cardName(group.id, group.level)}</span>
      {group.uids.length > 1 ? <b>×{group.uids.length}</b> : null}
    </span>
  );
}

function Cell(props: { readonly group: Group; readonly grid: GridProps; readonly children: ReactNode }) {
  const { group, grid } = props;
  const tip = useCardTip(group.id, group.level);
  const uid = group.uids[0] ?? "";
  const picked = grid.picked != null && group.uids.includes(grid.picked);
  return (
    <span className="bs-cell" onPointerEnter={(e) => void (e.pointerType === "mouse" && grid.onPoint?.(uid))}>
      {grid.onPick === undefined ? <span {...tip} className="bs-hold">{props.children}</span> : <UiButton tip={tip} selected={picked} control="card" attrs={{ className: "bs-hold", "data-uid": uid }} onClick={() => grid.onPick?.(uid)}>{props.children}</UiButton>}
    </span>
  );
}
