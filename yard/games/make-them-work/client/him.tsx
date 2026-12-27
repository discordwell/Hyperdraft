// The door to his picture. Every page asks for him the same way, with how far he is (content/far.ts), what he wears and
// how large, and gets a picture at once. Behind it stands a stub: two grey figures drawn with the same points, and he is
// whatever lies between them. Whoever draws him for good fills in `Him` and `Head` and changes no page.

import type { CSSProperties } from "react";
import type { Slot, Worn } from "../content/gear.ts";
import { GEAR } from "../content/gear.ts";
import { HERO } from "../content/who.ts";

export type Looks = { /** From 0 to 1, with all its decimals. */ readonly far: number; readonly gear: Worn };
/** The first day: nothing found yet, not one stop made. */
export const FIRST_DAY: Looks = { far: 0, gear: {} };

type Pt = readonly [number, number];
/** The box he is drawn in: his feet stand on its foot. */
const W = 120, H = 200;
const n1 = (x: number): string => x.toFixed(2);

/** His right half from the neck down, as half widths and heights; the left is the same. */
const TORSO: readonly (readonly [first: Pt, last: Pt])[] = [[[7, 52], [8, 42]], [[18, 60], [28, 50]], [[21, 82], [25, 74]], [[27, 104], [22, 98]], [[21, 120], [19, 114]]];
const ARM: readonly (readonly [Pt, Pt])[] = [[[18, 64], [26, 55]], [[27, 88], [36, 80]], [[19, 110], [24, 102]]];
const LEG: readonly (readonly [Pt, Pt])[] = [[[10, 118], [11, 112]], [[13, 152], [15, 150]], [[9, 190], [18, 190]]];

const inks = { skin: ["#a3a3a3", "#b9b9b9"], shirt: ["#8b8b8b", "#5d5d5d"], pants: ["#4f5358", "#33363a"], hair: ["#5b5b5b", "#2b2b2b"], shoe: ["#6a6a6a", "#262626"] } as const;
const mix = (a: string, b: string, t: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("")}`;
/** What each piece is drawn in, so that no two of one place look alike. */
const CLOTH: Readonly<Record<string, string>> = {
  visor: "#e8e8e8", helmet: "#d0d0d0", beret: "#1c1c1c", fleece: "#dadada", robe: "#f2f2f2", jacket: "#333333", chinos: "#d6d6d6", track: "#2a2a2a", overalls: "#555555",
  boat: "#ececec", runners: "#fafafa", boots: "#141414", golf: "#f6f6f6", driving: "#202020", dish: "#c4c4c4",
};

function drawn({ far: t, gear }: Looks): string {
  const at = (pair: readonly [Pt, Pt]): Pt => [pair[0][0] * (1 - t) + pair[1][0] * t, pair[0][1] * (1 - t) + pair[1][1] * t];
  const num = (a: number, b: number): number => a * (1 - t) + b * t;
  const mid = W / 2;
  const both = (pts: readonly Pt[]): string => `M${[...pts.map(([x, y]) => `${n1(mid + x)} ${n1(y)}`), ...[...pts].reverse().map(([x, y]) => `${n1(mid - x)} ${n1(y)}`)].join("L")}Z`;
  const limb = (pts: readonly Pt[], side: 1 | -1, ink: string, w: number): string => `<path d="M${pts.map(([x, y]) => `${n1(mid + side * x)} ${n1(y)}`).join("L")}" fill="none" stroke="${ink}" stroke-width="${n1(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const ink = (of: keyof typeof inks): string => mix(inks[of][0], inks[of][1], t);
  const cloth = (slot: Slot): string | null => ((id) => (id === undefined ? null : (CLOTH[id] ?? "#cccccc")))(gear[slot]);
  const torso = TORSO.map(at), arm = ARM.map(at), leg = LEG.map(at);
  const [hx, hy] = [mid + num(3, 0), num(36, 27)];
  const parts: string[] = [];
  const pants = cloth("pants") ?? ink("pants"), top = cloth("torso"), shoe = cloth("feet") ?? ink("shoe");
  for (const side of [-1, 1] as const) parts.push(limb(leg, side, pants, num(15, 14)));
  for (const side of [-1, 1] as const) parts.push(`<path d="M${n1(mid + side * (leg[2]![0] - 6))} 198v-${gear.feet === "boots" ? 14 : 8}h${n1(side * 14)}l${side * 6} 5v${gear.feet === "boots" ? 9 : 3}Z" fill="${shoe}" stroke="#111" stroke-width="1"/>`);
  parts.push(`<path d="${both(torso)}" fill="${ink("shirt")}"/>`);
  if (gear.pants === "overalls") parts.push(`<path d="M${mid - 13} 118V80h26v38Z" fill="${pants}"/><path d="M${mid - 11} 80V54M${mid + 11} 80V54" stroke="${pants}" stroke-width="4"/>`);
  if (top !== null) {
    const wide = torso.slice(1).map(([x, y]): Pt => [x + 3, y - 1]);
    parts.push(`<path d="${both(gear.torso === "robe" ? [...wide, [num(24, 26), 158]] : wide)}" fill="${top}" stroke="#111" stroke-width="1"/><path d="M${mid} ${n1(torso[0]![1] + 6)}V${gear.torso === "robe" ? 158 : n1(torso[4]![1])}" stroke="#111" stroke-width="1.5"/>`);
  }
  for (const side of [-1, 1] as const) {
    parts.push(limb(arm, side, top !== null && gear.torso !== "fleece" ? top : ink("shirt"), num(10, 11)));
    const glove = gear.gloves === "golf" && side === -1 ? null : cloth("gloves"), [x, y] = arm[2]!;
    parts.push(`<circle cx="${n1(mid + side * x)}" cy="${n1(y)}" r="${glove === null ? 5.5 : 7}" fill="${glove ?? ink("skin")}"${glove === null ? "" : ` stroke="#111" stroke-width="1"`}/>`);
  }
  // The staff tag with the old photograph, whatever he wears: nobody mentions it (under.md, 2026-12-27).
  parts.push(`<g transform="translate(${n1(mid + num(5, 6))} ${n1(num(74, 64))})"><path d="M0 0H12V15H0Z" fill="#fff" stroke="#111" stroke-width="1"/><circle cx="6" cy="6" r="3" fill="#8b8b8b"/><path d="M2 12H10" stroke="#111" stroke-width="1.5"/></g>`);
  parts.push(limb([[0, num(52, 44)], [num(3, 0), hy + 10]], 1, ink("skin"), num(13, 14)));
  parts.push(`<g transform="translate(${n1(hx)} ${n1(hy)}) rotate(${n1(num(7, 0))})">${face(t, gear.head)}</g>`);
  return parts.join("");
}

/** His head about its middle, 34 wide and 40 high. `angry`: his brows, whatever the rest of him says. */
export function face(t: number, hat: string | undefined, angry = false): string {
  const num = (a: number, b: number): number => a * (1 - t) + b * t;
  const skin = mix(inks.skin[0], inks.skin[1], t), hair = mix(inks.hair[0], inks.hair[1], t);
  const ink = "#1a1a1a", cloth = hat === undefined ? "" : (CLOTH[hat] ?? "#cccccc");
  const brow = angry ? 3 : num(-1.5, 1);
  return [
    `<circle cx="-16" cy="2" r="4.5" fill="${skin}"/><circle cx="16" cy="2" r="4.5" fill="${skin}"/>`,
    `<path d="M-15 -8Q-15 -19 0 -19Q15 -19 15 -8L${n1(num(15, 14))} ${n1(num(8, 9))}Q${n1(num(13, 9))} ${n1(num(19, 21))} 0 ${n1(num(19, 21))}Q${n1(-num(13, 9))} ${n1(num(19, 21))} ${n1(-num(15, 14))} ${n1(num(8, 9))}Z" fill="${skin}"/>`,
    `<path d="M${n1(num(-17, -15))} ${n1(num(2, -4))}Q${n1(num(-21, -17))} -22 0 ${n1(num(-22, -23))}Q${n1(num(21, 17))} -22 ${n1(num(17, 15))} ${n1(num(3, -4))}Q${n1(num(12, 12))} ${n1(num(-6, -13))} ${n1(num(3, -2))} ${n1(num(-9, -12))}Q${n1(num(-9, -10))} ${n1(num(-3, -11))} ${n1(num(-17, -15))} ${n1(num(2, -4))}Z" fill="${hair}"/>`,
    `<path d="M-10 ${n1(-3 - brow)}L-3 ${n1(-3 + brow)}M10 ${n1(-3 - brow)}L3 ${n1(-3 + brow)}" stroke="${ink}" stroke-width="1.8"/>`,
    `<ellipse cx="-6.5" cy="2" rx="2.2" ry="${n1(num(1.1, 2.1))}" fill="${ink}"/><ellipse cx="6.5" cy="2" rx="2.2" ry="${n1(num(1.1, 2.1))}" fill="${ink}"/>`,
    `<path d="M-6 ${n1(angry ? 13 : num(13, 11))}Q0 ${n1(angry ? 9 : num(10.5, 14))} 6 ${n1(angry ? 13 : num(13, 10))}" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`,
    `<g fill="${hair}" opacity="${n1(num(0.75, 0))}"><circle cx="-8" cy="12" r="1"/><circle cx="-3" cy="16" r="1"/><circle cx="4" cy="16" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="0" cy="18" r="1"/></g>`,
    hat === "visor" ? `<path d="M-17 -10h34v-5h-34ZM-19 -9h38l-4 5h-30Z" fill="${cloth}" stroke="#111"/>` : "",
    hat === "helmet" ? `<path d="M-19 -5Q-19 -27 0 -27Q19 -27 19 -5Z" fill="${cloth}" stroke="#111"/><path d="M-6 -26V-6M6 -26V-6" stroke="#111"/>` : "",
    hat === "beret" ? `<path d="M-17 -10Q-24 -24 2 -25Q26 -24 18 -12Q2 -15 -17 -10Z" fill="${cloth}" stroke="#111"/>` : "",
  ].join("");
}

const svg = (box: string, w: number, h: number, body: string, says: string, style?: CSSProperties) => (
  <svg role="img" aria-label={says} width={w} height={h} viewBox={box} style={{ display: "block", overflow: "visible", ...style }} dangerouslySetInnerHTML={{ __html: body }} />
);

/** Him from head to foot, `h` high; he stands on the foot of the picture. */
export const Him = (props: Looks & { readonly h: number; readonly style?: CSSProperties }) => svg(`0 0 ${W} ${H}`, (props.h * W) / H, props.h, drawn(props), HERO, props.style);
/** His head alone, for a photograph or a pillow. */
export const Head = (props: Looks & { readonly h: number; readonly angry?: boolean; readonly style?: CSSProperties }) => svg("-24 -29 48 52", (props.h * 48) / 52, props.h, face(props.far, props.gear.head, props.angry), HERO, props.style);

/** A piece by itself, as it hangs on its hook: he is not in it. */
export function Hanging(props: { readonly id: string; readonly h: number }) {
  const ink = CLOTH[props.id] ?? "#cccccc", slot = GEAR[props.id]!.slot;
  const line = `fill="${ink}" stroke="#111" stroke-width="1.6" stroke-linejoin="round"`;
  const shapes: Readonly<Record<Slot, string>> = {
    head: props.id === "beret" ? `<path d="M10 34Q4 14 32 12Q58 14 50 32Q30 26 10 34Z" ${line}/>` : props.id === "visor" ? `<path d="M12 24h36v8H12ZM6 34h48l-6 8H12Z" ${line}/>` : `<path d="M8 42Q8 12 30 12Q52 12 52 42Z" ${line}/><path d="M22 14V42M38 14V42" stroke="#111"/>`,
    torso: `<path d="M20 8h20l14 8-6 14-6-3v${props.id === "robe" ? 27 : 20}H18V27l-6 3-6-14Z" ${line}/><path d="M30 12v${props.id === "robe" ? 42 : 35}" stroke="#111"/>`,
    pants: `<path d="M16 8h28l4 44H34L30 24l-4 28H12Z" ${line}/>${props.id === "overalls" ? `<path d="M20 8V1h20v7" ${line}/>` : ""}`,
    feet: `<path d="M8 ${props.id === "boots" ? 16 : 28}h14v12l10 6v6H8ZM34 ${props.id === "boots" ? 16 : 28}h14v12l10 6v6H34Z" ${line}/>`,
    gloves: `${props.id === "golf" ? "" : `<path d="M8 50V28l3-14 3 10 2-14 3 14 3-12 2 14 5-4-4 14v14Z" ${line}/>`}<path d="M34 50V28l3-14 3 10 2-14 3 14 3-12 2 14 5-4-4 14v14Z" ${line}/>`,
  };
  return <svg aria-hidden="true" width={props.h} height={props.h} viewBox="0 0 60 60" style={{ display: "block" }} dangerouslySetInnerHTML={{ __html: shapes[slot] }} />;
}
