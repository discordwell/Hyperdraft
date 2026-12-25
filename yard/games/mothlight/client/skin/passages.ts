// What a page's change to the next is made of (../passages.ts moves it). `--pass`: how far it has come, in px; `--pass-x`
// and `--pass-y`: where Pip is by then, for what follows his lantern.

const NIGHT = "3, 7, 18", MIST = "112, 138, 170", FIRE = "255, 183, 92";
const AT = "circle at var(--pass-x) var(--pass-y)";
const mask = (of: string): string => `-webkit-mask-image: ${of}; mask-image: ${of};`;
type Puff = readonly [x: number, y: number, w: number, h: number, thick: number];
const puffs = (all: readonly Puff[]): string => all.map(([x, y, w, h, a]) => `radial-gradient(${w}% ${h}% at ${x}% ${y}%, rgba(${MIST}, ${a}), rgba(${MIST}, ${(a * 0.6).toFixed(2)}) 42%, rgba(${MIST}, ${(a * 0.2).toFixed(2)}) 72%, transparent)`).join(", ");

export const PASSAGE_CSS = `
@property --pass { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --pass-x { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --pass-y { syntax: "<length>"; inherits: false; initial-value: 0px; }
.pass { position: absolute; pointer-events: none; }
.pass-all { inset: 0; }
/* The page left, open around him; the page that comes, seen as far as his light reaches */
.pass-opens { ${mask(`radial-gradient(${AT}, transparent calc(var(--pass) * 0.66), #000 var(--pass))`)} }
.pass-seen { ${mask(`radial-gradient(${AT}, #000 calc(var(--pass) * 0.6), transparent var(--pass))`)} }
.pass-rim { background: radial-gradient(${AT}, transparent calc(var(--pass) * 0.36), rgba(${FIRE}, 0.12) calc(var(--pass) * 0.62), rgba(${FIRE}, 0.42) calc(var(--pass) * 0.84), rgba(${FIRE}, 0.14) calc(var(--pass) * 1.02), transparent calc(var(--pass) * 1.3)); }
.pass-dark { background: radial-gradient(${AT}, transparent calc(var(--pass) * 0.3), rgba(${NIGHT}, 0.62) calc(var(--pass) * 0.66), rgb(${NIGHT}) var(--pass)); }
/* The clouds he climbs through on his way up to the chart */
.pass-clouds, .pass-clouds::before { background: ${puffs([[50, 48, 44, 40, 0.98], [20, 26, 36, 34, 0.95], [80, 22, 38, 34, 0.95], [16, 74, 36, 36, 0.95], [84, 76, 38, 36, 0.95], [48, 4, 40, 28, 0.9], [52, 98, 42, 30, 0.9]])}; }
.pass-clouds { inset: -14%; }
.pass-clouds::before { content: ""; position: absolute; inset: -12%; scale: -0.8 0.86; opacity: 0.7; }
/* A boat's side that pushes it off */
.pass-side { ${mask("linear-gradient(90deg, transparent calc(var(--pass) - 340px), #000 var(--pass))")} }
/* Mist that rises off the water */
.pass-out-of-mist { ${mask("linear-gradient(0deg, #000 calc(var(--pass) - 420px), transparent var(--pass))")} }
.pass-mist, .pass-mist::before { background: ${puffs([[8, 40, 17, 30, 0.8], [27, 56, 20, 34, 0.78], [47, 38, 18, 30, 0.8], [66, 58, 19, 34, 0.78], [84, 42, 17, 32, 0.8], [98, 58, 16, 30, 0.74]])}; }
.pass-mist { left: -20%; width: 140%; height: 82%; top: 100%; }
.pass-mist::before { content: ""; position: absolute; inset: 6% -8% -14%; scale: -1 0.86; }
`;

let installed = false;
/** Adds them to the document once. Nothing in Node, where tests render to markup. */
export function installPassageCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "mothlight-passages";
  el.textContent = PASSAGE_CSS;
  doc.head.appendChild(el);
}
