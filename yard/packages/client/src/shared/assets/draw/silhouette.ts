// An enemy drawn in code (SPEC §10): flat ink with paper cut lines and one spot
// accent, its height, width and hat from its role and small variations from
// its id, so one stand-in never fills the whole stage. Feet at the bottom
// centre of a 100 by 200 box; the stage scales it to the slot.

import { skin } from "../../theme/skin-a.ts";
import { hashId, pick } from "./seed.ts";

type Build = { readonly height: number; readonly width: number; readonly hat: "brim" | "cap" | "none" | "top"; readonly low: boolean };

const ROLES: Readonly<Record<string, Build>> = {
  swarm: { height: 0.45, width: 0.9, hat: "none", low: true },
  skirmisher: { height: 0.86, width: 0.5, hat: "cap", low: false },
  bruiser: { height: 1, width: 0.72, hat: "brim", low: false },
  minion: { height: 0.9, width: 0.6, hat: "brim", low: false },
  caller: { height: 0.84, width: 0.48, hat: "none", low: false },
  nuisance: { height: 0.8, width: 0.62, hat: "cap", low: false },
  rival: { height: 0.94, width: 0.52, hat: "none", low: false },
  elite: { height: 1, width: 0.66, hat: "top", low: false },
  boss: { height: 1, width: 0.78, hat: "top", low: false },
  support: { height: 0.92, width: 0.56, hat: "none", low: false },
  summon: { height: 0.96, width: 0.7, hat: "none", low: false },
};

export function silhouetteSvg(id: string, role: string, act: number): string {
  const b = ROLES[role] ?? ROLES["minion"]!;
  const h = hashId(id);
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  const spot = skin.color.acts[act === 2 ? 2 : act === 3 ? 3 : 1].spot;
  const height = 196 * b.height * pick(h, 1, 0.94, 1.04);
  const width = 100 * b.width * pick(h, 2, 0.9, 1.1);
  const top = 200 - height;
  const cx = 50 + pick(h, 3, -3, 3);
  if (b.low) {
    // A low body: a rat or a dog, nose to the left (enemies face left).
    const y0 = 200 - height;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="200" viewBox="0 0 100 200"><path d="M${cx + width / 2} 196 C ${cx + width / 2} ${y0} ${cx - width / 3} ${y0} ${cx - width / 2} ${196 - height * 0.4} L ${cx - width / 2 - 8} ${196 - height * 0.3} L ${cx - width / 2} ${196 - height * 0.15} L ${cx - width / 2} 196 Z" fill="${ink}" stroke="${paper}" stroke-width="1.5"/><circle cx="${cx - width / 3}" cy="${196 - height * 0.45}" r="2.2" fill="${spot}"/><path d="M${cx + width / 2} 190 q 14 -6 18 4" fill="none" stroke="${ink}" stroke-width="3"/></svg>`;
  }
  const head = width * 0.36;
  const shoulders = top + head * 2.1;
  const hat =
    b.hat === "brim"
      ? `<path d="M${cx - head * 1.3} ${top + head * 0.55} h ${head * 2.6} M${cx - head * 0.7} ${top + head * 0.55} v ${-head * 0.7} h ${head * 1.4} v ${head * 0.7}" stroke="${ink}" stroke-width="5" fill="${ink}"/>`
      : b.hat === "cap"
        ? `<path d="M${cx - head} ${top + head * 0.5} q ${head} ${-head * 1.2} ${head * 2} 0 h ${-head * 2.6}" fill="${ink}"/>`
        : b.hat === "top"
          ? `<path d="M${cx - head * 1.2} ${top + head * 0.45} h ${head * 2.4} M${cx - head * 0.75} ${top + head * 0.45} v ${-head * 1.3} h ${head * 1.5} v ${head * 1.3}" stroke="${ink}" stroke-width="5" fill="${ink}"/>`
          : "";
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="200" viewBox="0 0 100 200">`,
    `<circle cx="${cx}" cy="${top + head * 0.95}" r="${head * 0.8}" fill="${ink}" stroke="${paper}" stroke-width="1.5"/>`,
    hat,
    `<path d="M${cx - width / 2} 200 L ${cx - width / 2 + pick(h, 4, 0, 6)} ${shoulders + 8} Q ${cx} ${shoulders - 6} ${cx + width / 2 - pick(h, 5, 0, 6)} ${shoulders + 8} L ${cx + width / 2} 200 Z" fill="${ink}" stroke="${paper}" stroke-width="1.5"/>`,
    `<path d="M${cx - 3} ${shoulders + 10} L ${cx - 6} ${shoulders + 40 + pick(h, 6, 0, 20)}" stroke="${paper}" stroke-width="1.5"/>`,
    `<rect x="${cx + width / 4 - 4}" y="${shoulders + 16 + pick(h, 7, 0, 30)}" width="6" height="6" fill="${spot}"/>`,
    `</svg>`,
  ].join("");
}
