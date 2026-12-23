// A card's face: a cream card with one coloured field, on which stand its pictures and their numbers, so that it can be
// told across a table with its words covered. What it needs of a side's room is drawn as the side draws it, in squares;
// what it gives at the wheel hangs on its corner. It takes the props of CardFace.

import type { CSSProperties } from "react";
import { CARDS } from "../../content/cards.ts";
import { tongue } from "../../content/game.ts";
import { K } from "../../fight/index.ts";
import type { Use } from "../../../../packages/run/src/types.ts";
import { Words } from "../../../../packages/shell/src/ui/Words.tsx";
import { type FaceProps, Fit, linesOf } from "../card.tsx";
import { cardName } from "../engine.ts";
import type { PictureName } from "../pictures.tsx";
import { Picture, pictureOf } from "../pictures.tsx";

type Say = { readonly pic: PictureName; readonly n: string; readonly by: string };

/** What a card does, in the order it says it: a picture and its number. What only works at the wheel stands behind a wheel. */
export function saysOf(uses: readonly Use[]): Say[] {
  const all = uses.flatMap((u): Say[] => {
    const pic = pictureOf(u.v);
    const own = pic === null ? [] : [{ pic, n: typeof u["n"] === "number" ? String(u["n"]) : "", by: typeof u["times"] === "number" && u["times"] > 1 ? `×${u["times"]}` : "" }];
    return Array.isArray(u["does"]) ? [...own, ...saysOf(u["does"] as readonly Use[])] : own;
  });
  return all.filter((s, i) => all.findIndex((t) => t.pic === s.pic) === i).slice(0, 3);
}

const giftOf = (id: string): string | null => {
  const wheel = (CARDS as Readonly<Record<string, { readonly wheel?: "turn" | "thrust" }>>)[id]?.wheel;
  return tongue.face(id, 0).cost === null || wheel === undefined ? null : wheel === "turn" ? `${K.TURN}°` : `±${K.THRUST}`;
};

/** `h`: how tall it is; `short`: for a hand on a phone, wider than its picture is high. */
export function Face({ id, level, w, h = Math.round(w * 1.4), fresh = false, count = 1, short = false }: FaceProps & { readonly h?: number; readonly short?: boolean }) {
  const c = tongue.card(id, level);
  const says = saysOf(tongue.face(id, level).does);
  const gift = giftOf(id);
  const size = short ? (says.length > 2 ? 17 : 20) : w * (says.length > 2 ? 0.17 : says.length > 1 ? 0.2 : 0.28);
  return (
    <span className="bc" data-card={id} data-short={short} style={{ width: w, height: h, "--w": `${w}px`, "--edge": `var(--game-edge-${c.rarity})`, "--ground": `var(--game-${c.build}-ground)`, "--light": `var(--game-${c.build}-light)` } as CSSProperties}>
      <span className="bc-field">
        <span className="bc-room" data-fresh={fresh && c.costChanged}>{Array.from({ length: c.cost ?? 0 }, (_, i) => <i key={i} />)}</span>
        {(says.length === 0 ? [{ pic: "ticket", n: "", by: "" } as const] : says).map((s) => <span key={s.pic} className="bc-say" style={{ fontSize: size }}><Picture name={s.pic} size="1.12em" />{s.n}{s.by !== "" && <i>{s.by}</i>}</span>)}
      </span>
      {gift !== null && <span className="bc-gift"><Picture name="helm" size="1.05em" />{gift}</span>}
      <Fit of={cardName(id, level)} className="bc-name" most={short ? 14 : w * 0.127} least={10}>{cardName(id, level)}</Fit>
      <Fit of={`${c.text} ${w} ${h}`} className="bc-text" most={short ? 12.5 : Math.min(21, w * 0.122)} least={short ? 9.5 : 11}>
        <span>{linesOf(c.spans).map((line, i) => <span key={i} className="bc-line">{line.map((s, j) => <span key={j} data-fresh={fresh && s.changed}><Words text={s.text} /></span>)}</span>)}</span>
      </Fit>
      {count > 1 && <b className="bs-count">{count}</b>}
    </span>
  );
}

/** Its style, which client/css.ts puts in. */
export const FACE = `
.bc { position: relative; display: flex; flex-direction: column; flex: none; box-sizing: border-box; padding: calc(var(--w) * 0.04); background: #fffdf4; color: #22104a; border-radius: calc(var(--w) * 0.095); box-shadow: 0 0 0 2px #22104a, 0 5px 14px #22104a55; text-align: center; }
.bc-field { position: relative; flex: none; height: calc(var(--w) * 0.43); display: flex; align-items: center; justify-content: center; gap: calc(var(--w) * 0.05); padding-left: calc(var(--w) * 0.05); border-radius: calc(var(--w) * 0.065); background: var(--ground); --cut: var(--ground); color: var(--light); box-shadow: inset 0 0 0 calc(var(--w) * 0.018) var(--edge); }
.bc-say { display: flex; align-items: center; gap: 0.1em; font-family: var(--font-display); font-weight: 700; line-height: 1; color: #fff; }
.bc-say svg { color: var(--light); } .bc-say i { font-style: normal; font-size: 0.72em; color: var(--light); }
.bc-room { position: absolute; left: calc(var(--w) * 0.05); top: calc(var(--w) * 0.05); display: grid; gap: 3px; } .bc-room i { width: calc(var(--w) * 0.075); height: calc(var(--w) * 0.075); border-radius: 28%; background: #fff; box-shadow: 0 0 0 1px #22104a88; }
.bc-gift { position: absolute; right: -5px; top: -8px; display: flex; align-items: center; gap: 3px; padding: 3px 7px 3px 4px; border-radius: 99px; background: #2b86f0; --cut: #2b86f0; color: #fff; font: 700 calc(4px + var(--w) * 0.08)/1 var(--font-display); box-shadow: 0 0 0 2px #fffdf4; }
.bc-name { flex: none; margin-top: calc(var(--w) * 0.045); height: calc(var(--w) * 0.135); font-family: var(--font-display); font-weight: 700; line-height: calc(var(--w) * 0.135); white-space: nowrap; overflow: hidden; }
.bc-text { flex: 1; min-height: 0; padding: calc(var(--w) * 0.03) 1px 0; display: grid; align-content: start; font-family: var(--font-body); font-weight: 500; line-height: 1.16; color: #3b2a63; overflow: hidden; } .bc-line { display: block; text-wrap: balance; } .bc-line + .bc-line { margin-top: 0.12em; }
.bc [data-fresh="true"] { background: color-mix(in srgb, var(--game-mint) 65%, transparent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--game-mint) 65%, transparent); }
.bc[data-short="true"] { padding: 4px; border-radius: 9px; } .bc[data-short="true"] .bc-field { height: 28px; border-radius: 6px; box-shadow: inset 0 0 0 2px var(--edge); gap: 6px; } .bc[data-short="true"] .bc-room { left: 6px; top: 6px; gap: 2px; } .bc[data-short="true"] .bc-room i { width: 7px; height: 7px; }
.bc[data-short="true"] .bc-gift { font-size: 11px; right: -3px; top: -6px; padding: 2px 5px 2px 3px; gap: 2px; } .bc[data-short="true"] .bc-name { margin-top: 2px; height: 14px; line-height: 14px; } .bc[data-short="true"] .bc-text { font-family: var(--font-display); font-weight: 600; line-height: 1.02; }
`;
