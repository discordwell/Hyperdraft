import { box, ellipse, flat, stroke } from "../lines.ts";

// Act 2's close in a run that shut every SCP-3199 in (2026-12-24). The painting (`whole.scene.a2-close`, 1672 by 941) has O-5
// in the cage, so what shows between the front bars is drawn again: the cage's back, and them in it, as dark and as plain as
// their figure in the fight (scp_3199.ts); a painting of its own, `whole.scene.a2-close-3199`, takes this one's place.

const INK = "#0a0d12", SHELL_LINE = "#cfc8ad", EYE = "#e9e2cb";
const BACK = "#316678", BACK_BAR = "#6b878b", BACK_LINE = "#02282e", FLOOR = "#417290";

/** The openings between the front bars, the last of them under the tag. */
const OPENINGS = [box(1211, 265, 60, 551), box(1290, 265, 60, 551), box(1370, 265, 60, 551), box(1451, 265, 59, 551), box(1530, 384, 60, 432)].join("");

/** One of them, 300 high, its feet's middle at 0: its legs, its shell, its neck, its head and its arms; and the crack round it. */
const OUT = "M-14 -68C-16 -61 -33 -51 -34 -39C-35 -27 -22 -15 -20 -8C-19 -1 -23 2 -28 -4C-32 -11 -44 -25 -44 -39C-44 -54 -34 -70 -28 -76C-22 -82 -13 -76 -14 -68ZM-23 -2C-29 0 -45 -1 -51 -1C-56 -1 -56 -1 -51 -3C-46 -5 -30 -10 -25 -10C-19 -10 -18 -4 -23 -2ZM-23 -2C-26 0 -35 -1 -39 -1C-42 -1 -42 -1 -39 -3C-37 -5 -28 -10 -25 -10C-22 -10 -20 -4 -23 -2ZM-23 -10C-20 -10 -11 -5 -9 -3C-6 -1 -6 -1 -9 -1C-13 -1 -22 0 -25 -2C-28 -4 -26 -10 -23 -10ZM31 -69C30 -62 14 -51 14 -39C14 -27 29 -15 31 -8C32 -1 29 2 23 -4C18 -10 5 -24 4 -39C3 -53 12 -69 17 -75C22 -81 32 -76 31 -69ZM28 -2C22 0 6 -1 0 -1C-5 -1 -5 -1 0 -3C5 -5 21 -10 26 -10C32 -10 33 -4 28 -2ZM28 -2C25 0 16 -1 12 -1C9 -1 9 -1 12 -3C14 -5 23 -10 26 -10C29 -10 31 -4 28 -2ZM28 -10C31 -10 40 -5 42 -3C45 -1 45 -1 42 -1C38 -1 29 0 26 -2C23 -4 25 -10 28 -10ZM71 -132C69 -144 67 -151 63 -163C58 -174 55 -180 49 -190C42 -199 38 -204 30 -210C23 -216 18 -218 10 -221C2 -223 -2 -223 -10 -221C-18 -218 -23 -216 -30 -210C-38 -204 -42 -199 -49 -190C-55 -180 -58 -174 -63 -163C-67 -151 -69 -144 -71 -132C-72 -120 -72 -113 -70 -101C-68 -90 -66 -84 -60 -74C-54 -65 -49 -60 -40 -54C-31 -48 -25 -46 -14 -43C-3 -41 3 -41 14 -43C25 -46 31 -48 40 -54C49 -60 54 -65 60 -74C66 -84 68 -90 70 -101C72 -113 72 -120 71 -132ZM-17 -205C-19 -213 4 -224 3 -231C3 -239 -12 -238 -19 -245C-26 -251 -33 -259 -31 -265C-30 -271 -16 -276 -11 -275C-6 -274 -12 -267 -5 -259C3 -252 22 -250 27 -237C31 -223 25 -197 17 -191C8 -185 -14 -197 -17 -205ZM1 -270C1 -274 0 -276 -1 -279C-2 -282 -3 -284 -6 -287C-8 -290 -10 -291 -13 -293C-16 -294 -18 -295 -22 -296C-26 -296 -28 -296 -32 -296C-36 -295 -38 -294 -41 -293C-44 -291 -46 -290 -48 -287C-51 -284 -52 -282 -53 -279C-54 -276 -55 -274 -55 -270C-55 -266 -54 -264 -53 -261C-52 -258 -51 -256 -48 -253C-46 -250 -44 -249 -41 -247C-38 -246 -36 -245 -32 -244C-28 -244 -26 -244 -22 -244C-18 -245 -16 -246 -13 -247C-10 -249 -8 -250 -6 -253C-3 -256 -2 -258 -1 -261C0 -264 1 -266 1 -270ZM-46 -285L-85 -278L-49 -267ZM-48 -269L-77 -246L-38 -248ZM-24 -292L-18 -292L-14 -313ZM-36 -292L-30 -292L-26 -316ZM-15 -292L-9 -292L-5 -307ZM-52 -167C-58 -165 -72 -177 -79 -175C-87 -173 -88 -161 -91 -158C-94 -155 -97 -155 -95 -160C-94 -166 -92 -181 -83 -185C-74 -189 -56 -185 -50 -181C-44 -178 -46 -168 -52 -167ZM43 -181C49 -186 66 -191 76 -188C86 -185 89 -172 92 -166C94 -162 92 -161 88 -164C85 -166 82 -177 74 -178C66 -178 53 -166 47 -167C41 -168 37 -177 43 -181Z";
const CRACK = "M-63 -156L-42 -135L-24 -162L-3 -132L18 -159L39 -135L63 -156";
/** An egg on the same measure. */
const EGG = "M57 -75C56 -85 54 -91 51 -101C47 -110 44 -115 39 -123C34 -131 31 -135 25 -140C18 -145 15 -147 8 -149C2 -151 -2 -151 -8 -149C-15 -147 -18 -145 -25 -140C-31 -135 -34 -131 -39 -123C-44 -115 -47 -110 -51 -101C-54 -91 -56 -85 -57 -75C-58 -65 -58 -59 -56 -49C-55 -40 -53 -35 -48 -27C-43 -19 -40 -15 -32 -10C-25 -5 -20 -3 -12 -1C-3 1 3 1 12 -1C20 -3 25 -5 32 -10C40 -15 43 -19 48 -27C53 -35 55 -40 56 -49C58 -59 58 -65 57 -75Z";
const EGG_CRACK = "M-51 -90L-33 -72L-18 -93L0 -69L18 -90L36 -72L51 -87";

// Each part of it by itself: in one path two that cross leave a hole, as they run round the other way.
const out = `${OUT.match(/M[^M]+/g)!.map((part) => flat(part, INK)).join("")}${stroke(CRACK, SHELL_LINE, 6)}${flat(ellipse(-34, -278, 10, 10), EYE)}${flat(ellipse(-36, -278, 4, 4), INK)}`;
const egg = `${flat(EGG, INK)}${stroke(EGG_CRACK, SHELL_LINE, 7)}`;

/** Where each stands, back to front, in the painting's measure, and how large. */
const THERE = [[1336, 786, 0.98, out], [1500, 784, 0.9, out], [1258, 800, 0.74, out], [1420, 804, 0.8, out], [1556, 804, 0.62, out], [1330, 810, 0.5, egg], [1494, 811, 0.46, egg]] as const;

/** What is laid over the painting: the cage's back, and them between its front bars. */
export const scp3199ShutIn = (): string => {
  const bars = [1238, 1318, 1398, 1478, 1557].map((x) => flat(box(x, 260, 5, 514), BACK_BAR) + stroke(`M${x - 2} 260V774M${x + 7} 260V774`, BACK_LINE, 4)).join("");
  const them = THERE.map(([x, y, size, it]) => `<g transform="translate(${x} ${y}) scale(${size})">${it}</g>`).join("");
  return `<defs><clipPath id="between-3199"><path d="${OPENINGS}"/></clipPath></defs><g clip-path="url(#between-3199)">${flat(box(1206, 260, 390, 514), BACK)}${bars}${flat(box(1206, 774, 390, 46), FLOOR)}${stroke("M1206 774H1596", BACK_LINE, 4)}<g data-who="scp-3199">${them}</g></g>`;
};
