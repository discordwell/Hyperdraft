// What a page says of the run at a glance: a small picture and its number, and what they mean under the pointer (or a held
// finger). Asked for by the owner, 2026-12-23, of every page: an icon with its number, and no sentence beside it; the words
// come as it is pointed at, and the rest is the wiki's.

import type { CSSProperties, ReactNode } from "react";
import { Art } from "../../../packages/shell/src/ui/Art.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { buttons } from "../content/economy.ts";
import type { Sum } from "../mechanics/road.ts";

/** What stands for each thing, everywhere: a thing of the boat is drawn as it lies there, the rest as its mark in a fight. */
export const GLYPH: Readonly<Record<Sum[0], string>> = {
  gold: "gold", health: "health", most: "health", lantern: "lantern", dark: "lantern-out", card: "deck", relic: "relic", soot: "junk", burn: "exhausted", better: "upgrade", sail: "map",
  bleeding: "bleeding", flame: "grit", wings: "draw", energy: "energy", draw: "draw", foe: "foe", fights: "fights", beacon: "beacon", win: "win", turn: "turn", hand: "deck", twice: "twice", later: "later", guard: "guard", hit: "hit", ahead: "unknown",
};
const DRAWN: Partial<Readonly<Record<Sum[0], string>>> = { gold: "found/button", health: "found/heart", most: "found/heart" };

/** The picture of a thing by itself, `size` px high. The most health one can have is a heart under a line it can't pass. */
export function Sign({ of, size }: { readonly of: Sum[0]; readonly size: number }) {
  const art = DRAWN[of], cap = of === "most" ? Math.max(3, Math.round(size * 0.2)) : 0;
  return art === undefined ? <Glyph name={GLYPH[of]} size={size} /> : <span aria-hidden="true" style={{ display: "inline-grid", justifyItems: "center", alignContent: "end", flex: "none", width: size, height: size, ...(cap === 0 ? {} : { boxSizing: "border-box", borderTop: `${Math.max(2, Math.round(cap / 2))}px solid currentColor` }) }}><Art artKey={art} w={size - cap} h={size - cap} fit="contain" /></span>;
}

/** Each picture with its number, the pictures `size` px high. */
export function Sums({ of, size }: { readonly of: readonly Sum[]; readonly size: number }) {
  return of.map(([icon, n], i) => <span key={i} className="token-sum" data-of={icon}><Sign of={icon} size={size} />{n}</span>);
}

export type Said = { readonly sums: readonly Sum[]; readonly title: string; readonly line: string };

/** One thing said so, on a plate of its own. `lit`: it is the lantern's doing, or on now; `cost`: it takes something. */
export function Token({ said, size, lit = false, cost = false, region, style }: { readonly said: Said; readonly size: number; readonly lit?: boolean; readonly cost?: boolean; readonly region?: string; readonly style?: CSSProperties }) {
  const { title, line, sums } = said, tip = useTip({ title, line });
  return (
    <span {...tip} className="token" role="img" aria-label={`${title}. ${line}`} data-lit={lit ? "" : undefined} data-cost={cost ? "" : undefined} {...(region === undefined ? {} : { "data-region": region })} style={{ fontSize: Math.round(size * 0.86), ...style }}>
      <Sums of={sums} size={size} />
    </span>
  );
}

/** Several of them, one after another. */
export const Tokens = ({ children, style }: { readonly children: ReactNode; readonly style?: CSSProperties }) => <span className="tokens" style={style}>{children}</span>;

/** What a thing costs, or is paid: a button and how many. */
export function Money({ n, more = false, size }: { readonly n: number; readonly more?: boolean; readonly size: number }) {
  return (
    <span className="money" role="img" aria-label={buttons(n)}>
      <Sign of="gold" size={size} />
      {more && "+"}{n}
    </span>
  );
}
