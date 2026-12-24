// The things a case's odd rule folds into (RuleSign.tsx): each a thing that stands in the place (the boat, the stairs, the
// hotel's lift), drawn small on the symbols' own 24 by 24 grid in their hand: a silhouette in `currentColor`, its cuts in
// `var(--cut)`. Nobody has to read one cold: it is told from the others, and pointing at it brings the rule back. What a
// rule does in many cases (pays, brings a man, mends, hits harder) wears the symbol that thing has everywhere, and what
// somebody's trait shows already wears the trait's (`ruleDrawing`).

import { SYMBOLS } from "../shared/theme/symbols.ts";
import type { SymbolName } from "../shared/theme/symbols.ts";
import { TRAIT_GLYPH } from "../shared/ui/Sym.tsx";

const LINE = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const CUT = (w = 1.5): string => `stroke="var(--cut)" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;

export const RULE_THINGS: Readonly<Record<string, string>> = {
  candle: `<path d="M8.6 10.4h6.8v8.2H8.6Z"/><path d="M12 1.6c2 2.3 2.9 3.6 2.9 5a2.9 2.9 0 0 1-5.8 0c0-1.4.9-2.7 2.9-5Z"/><path d="M4 19.4h16l-2 2.8H6Z"/><path d="M11.2 13v3" ${CUT(1.3)}/>`,
  bell: `<path d="M12 2.4a1.8 1.8 0 0 1 1.8 1.8c3 .9 4.6 3.3 4.6 6.6 0 4 .9 5.6 2.6 7H3c1.7-1.4 2.6-3 2.6-7 0-3.3 1.6-5.7 4.6-6.6A1.8 1.8 0 0 1 12 2.4Z"/><path d="M9.4 19.2h5.2a2.6 2.6 0 0 1-5.2 0Z"/>`,
  // It rises in strands: a cloud of it is no shape at all.
  smoke: `<path d="M4.6 22.4c-3.2-4 3-6.4.6-10.6-1.6-2.8 1-5 3-3.4M12 22.4c-4-5 3.6-8.8.4-14.4-2-3.6 1.6-7 4.2-4.6M19 22.4c-3-4 3-6.2.6-10-1.2-2 .2-3.8 1.8-3.4" ${LINE} stroke-width="3"/>`,
  cup: `<path d="M3.4 9h13.2v6.4a5 5 0 0 1-5 5H8.4a5 5 0 0 1-5-5Z"/><path d="M17 10.6h1.4a2.8 2.8 0 0 1 0 5.6H17" ${LINE} stroke-width="2.2"/><path d="M7.2 6.4c-1-1.5 1-2.3 0-4M12.4 6.4c-1-1.5 1-2.3 0-4" ${LINE} stroke-width="1.7"/>`,
  note: `<path d="M9 3.4 20 1.6v3.8L11.4 6.8V18a3.9 3.4 0 1 1-2.4-3.2Z"/><path d="M17.6 5h2.4v10.6a3.9 3.4 0 1 1-2.4-3.2Z"/>`,
  coffin: `<path d="M9 1.8h6l4.4 6.2L16 22.2H8L4.6 8Z"/><path d="M12 6v8.4M9.4 8.8h5.2" ${CUT(1.7)}/>`,
  // Block that goes on into the next turn: the shield with the mark of `next` (symbols.ts) cut in it. (Frost on a shield was a policeman's badge.)
  ice: `<path d="M12 1.4 21 4.7v6.5c0 5.3-3.8 9.5-9 11.5-5.2-2-9-6.2-9-11.5V4.7Z"/><path d="M7 8.4 10.4 11.8 7 15.2M12.8 8.4 16.2 11.8 12.8 15.2" ${CUT(2.2)}/>`,
  taken: TRAIT_GLYPH["on_the_lid"]!,
  // One of the tin horses, running. (A horseshoe is luck, and this race is none.)
  horse: `<path d="M4.8 9.6C6.6 8.2 9 8.2 11 8.7c1.6.3 2.8.1 3.7-.9L17.2 3.9 17.3 1.9 18.7 3.1C20.6 3.7 22 5.4 23.4 7.9L22 9.5 18.9 8.5 17.2 12.3C16.3 14.4 14.9 15.3 12.9 15.2L8.6 14.9C5.9 14.9 4.3 12.8 4.8 9.6Z"/><path d="M5.6 9.8C3.6 8.6 1.8 9.4 .8 12.2" ${LINE} stroke-width="2.2"/><path d="M15.2 13 20.6 15.8 22 19M14 14 18.4 18.2 17.8 21.6" ${LINE} stroke-width="2.1"/><path d="M7.2 13 3.6 16.6 1 21M8.8 14 6.6 18.6 7.4 22.2" ${LINE} stroke-width="2.1"/>`,
  paper: `<path d="M4.4 2.2h15.2v19.6H4.4Z"/><path d="M7.4 6.4h9.2M7.4 9.8h9.2" ${CUT(1.6)}/><path d="M7.4 17c1.4-3 2.4-3 2.6-.8.2 1.6 1.2 1.6 2.2.2.8-1.2 1.4-1 1.8 0 .4.8 1.4.6 2.6-.4" ${CUT(1.5)}/>`,
  shovel: `<path d="M13.8 10.2 19.4 4.6" ${LINE} stroke-width="2.6"/><path d="M17 2.6 21.4 7" ${LINE} stroke-width="2.8"/><path d="M10.4 9 15 13.6l-3.2 5.2C9.8 21.6 5.6 22 2 22c0-3.6.4-7.8 3.2-9.8Z"/>`,
  lift: `<path fill-rule="evenodd" d="M4 5.4h16v16.4H4Zm2.2 2.2v12h11.6v-12Z"/><path d="M8 8.2v11M12 8.2v11M16 8.2v11" ${LINE} stroke-width="1.6"/><path d="M12 .8v4" ${LINE} stroke-width="2.4"/>`,
  envelope: `<path d="M2 5h20v14.4H2Z"/><path d="M2.8 6 12 13.4 21.2 6" ${CUT(1.7)}/>`,
  stick: `<path d="M8.6 7.4h6.8v14.4H8.6Z"/><path d="M8.6 11h6.8M8.6 18h6.8" ${CUT(1.4)}/><path d="M12 7c0-2.8 1.4-3.8 3.8-3.6" ${LINE} stroke-width="1.8"/><path d="m18.8.8.6 1.9 2 .2-1.5 1.3.5 1.9-1.7-1-1.7 1 .5-1.9L16 2.9l2-.2Z"/>`,
  door: `<path d="M5 1.8h14v20.4H5Z"/><path d="M8 5h8v5.6H8ZM8 13.4h8v5.6H8Z" ${CUT(1.4)}/><circle cx="16.9" cy="12" r="1.1" fill="var(--cut)"/>`,
  safe: `<path d="M2.6 3h18.8v16.4H2.6Z"/><path d="M5 19h3.6v3H5ZM15.4 19H19v3h-3.6Z"/><circle cx="12" cy="11.2" r="4" ${CUT(1.7)}/><path d="M12 7.2v2M12 13.2v2M8 11.2h2M14 11.2h2" ${CUT(1.5)}/>`,
  reel: `<path fill-rule="evenodd" d="M12 1.8a10.2 10.2 0 1 0 0 20.4h10v-2.4h-3.6A10.2 10.2 0 0 0 12 1.8Zm0 3.4a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm-4.6 4.6a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Zm9.2 0a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM12 14.2a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z"/>`,
  truck: `<path d="M1.6 5h12.6v11.4H1.6ZM15.2 8.4h4l3.2 4v4h-7.2Z"/><circle cx="6" cy="18" r="2.9"/><circle cx="17.8" cy="18" r="2.9"/><path d="M6 18h.1M17.8 18h.1" ${CUT(2)}/>`,
  // Cards held fanned: your hand of them, never the pile they go to (symbols.ts `discard`).
  hand: `<path d="M8.2 4h8v14.5h-8Z" transform="rotate(-34 12 23)"/><path d="M8 3.4h8v15H8Z" transform="rotate(-11 12 23)" ${CUT(2.6)}/><path d="M8 3.4h8v15H8Z" transform="rotate(-11 12 23)"/><path d="M8 3.4h8v15H8Z" transform="rotate(12 12 23)" ${CUT(2.6)}/><path d="M8 3.4h8v15H8Z" transform="rotate(12 12 23)"/><path d="M7.8 4h8v14.5h-8Z" transform="rotate(35 12 23)" ${CUT(2.6)}/><path d="M7.8 4h8v14.5h-8Z" transform="rotate(35 12 23)"/><path d="M11.8 8l1.9 3-1.9 3-1.9-3Z" transform="rotate(35 12 23)" fill="var(--cut)"/>`,
  loaf: `<path fill-rule="evenodd" d="M7 6.4 H17 C20.4 6.4 22.4 8.4 22.4 11 C22.4 12.6 21.6 13.8 20.4 14.4 V19.6 H3.6 V14.4 C2.4 13.8 1.6 12.6 1.6 11 C1.6 8.4 3.6 6.4 7 6.4 Z M7.4 8.8 L6 12.6 H7.8 L9.2 8.8 Z M12 8.8 L10.6 12.6 H12.4 L13.8 8.8 Z M16.6 8.8 L15.2 12.6 H17 L18.4 8.8 Z"/>`,
  ear: `<path fill-rule="evenodd" d="M12 1.8 C7.4 1.8 4.6 5 4.6 9.2 H7.4 C7.4 6.4 9.2 4.4 12 4.4 C14.8 4.4 16.6 6.4 16.6 9 C16.6 12.6 12.6 13.4 12.6 17.2 C12.6 18.8 11.8 19.6 10.6 19.6 C9.2 19.6 8.4 18.6 8.4 17.2 H5.6 C5.6 20.2 7.6 22.2 10.6 22.2 C13.6 22.2 15.4 20 15.4 17.2 C15.4 14.4 19.4 13.6 19.4 9 C19.4 4.8 16.6 1.8 12 1.8 Z M12 6.6 C10.2 6.6 9.2 7.8 9.2 9.6 H11.4 C11.4 9 11.6 8.6 12 8.6 C12.6 8.6 13 9 13 9.6 C13 10.8 10.4 11.2 10.4 13.8 H12.6 C12.6 12.4 15.2 12 15.2 9.6 C15.2 7.8 13.8 6.6 12 6.6 Z"/>`,
  boat: `<path d="M1.6 13.4h20.8L19 19.2H5Z"/><path d="M6.8 7.2h4.4v5H6.8ZM12.6 4.6h4.8v7.6h-4.8Z"/><path d="M2 22c1.7-1.4 3.3-1.4 5 0s3.3 1.4 5 0 3.3-1.4 5 0 3.3 1.4 5 0" ${LINE} stroke-width="1.8"/>`,
  mirror: `<path fill-rule="evenodd" d="M12 1.6c4.2 0 7 3.8 7 8.4s-2.8 8.4-7 8.4-7-3.8-7-8.4 2.8-8.4 7-8.4Zm0 2.4C9.2 4 7.4 6.6 7.4 10s1.8 6 4.6 6 4.6-2.6 4.6-6S14.8 4 12 4Z"/><path d="M9.8 11.4 13.4 6.6M12 12.8l2-2.7" ${LINE} stroke-width="1.5"/><path d="M8 20h8v2.2H8Z"/>`,
  newspaper: `<path d="M3 3.4h15.4v17.2H5.4A2.4 2.4 0 0 1 3 18.2Z"/><path d="M19.4 8H22v10.2a2.4 2.4 0 0 1-2.6 2.4Z"/><path d="M5.8 6.6h9.8" ${CUT(2.2)}/><path d="M5.8 10.6h4.4M5.8 13.6h4.4M5.8 16.6h4.4" ${CUT(1.3)}/><path d="M12 10.6h3.6v6H12Z" fill="var(--cut)"/>`,
  cart: `<path d="M1.6 7.2h16.2v6.4H1.6Z"/><path d="M17.8 12.4 22.6 9" ${LINE} stroke-width="2.2"/><path fill-rule="evenodd" d="M9.6 11a5.6 5.6 0 1 1 0 11.2 5.6 5.6 0 0 1 0-11.2Zm0 2a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2Z"/><path d="M9.6 13v7.2M6 16.6h7.2" ${LINE} stroke-width="1.5"/>`,
  house: `<path d="M12 1.6 22.4 10h-2.8v12H4.4V10H1.6Z"/><path d="M10 14.6h4v7.4h-4Z" fill="var(--cut)"/><path d="M7.6 11.6h.1M16.4 11.6h.1" ${CUT(2.4)}/>`,
  pole: `<path d="M8 4.8h8v14.4H8Z"/><path d="M6.6 2.2h10.8v2.2H6.6ZM6.6 19.6h10.8v2.2H6.6Z"/><path d="m8 10.2 8-4M8 14.6l8-4M8 18.8l8-4" ${CUT(1.7)}/>`,
  // The Ragman's, open: his interest grows in it.
  ledger: `<path d="M12 5.2C9.4 3.4 5.8 3 1.6 3.6v14.8c4.2-.6 7.8-.2 10.4 1.8 2.6-2 6.2-2.4 10.4-1.8V3.6C18.2 3 14.6 3.4 12 5.2Z"/><path d="M12 6.4v12.4M4.6 7.6c1.6-.1 3-.0 4.4.6M4.6 11.2c1.6-.1 3-.0 4.4.6M4.6 14.8c1.6-.1 3-.0 4.4.6M19.4 7.6c-1.6-.1-3-.0-4.4.6M19.4 11.2c-1.6-.1-3-.0-4.4.6" ${CUT(1.4)}/>`,
  // The auctioneer's hammer over its block.
  gavel: `<g transform="rotate(-45 9.2 8.4)"><path d="M3.6 4.8h11.2V12H3.6Z"/><path d="M1 3.2h3.4v10.4H1ZM14 3.2h3.4v10.4H14Z"/><path d="M5 3.6v9.6M13.4 3.6v9.6" ${CUT(1.2)}/></g><path d="M12.6 11.8 21.4 20.6" ${LINE} stroke-width="3.4"/><path d="M1.4 19.6h11v3.2h-11Z"/>`,
  // The hat they all swing at. (A hat by itself was read as a disguise.)
  marked_hat: `<g transform="translate(2.64 2.9) scale(.78 .84)"><path d="M6 13.4 7.2 5.2C7.5 3.4 8.8 2.6 10.2 3.2L12 4 13.8 3.2C15.2 2.6 16.5 3.4 16.8 5.2L18 13.4Z"/><path d="M0 13c3 1.4 7.4 1.9 12 1.9S21 14.4 24 13c-1 4-6 6-12 6S1 17 0 13Z"/></g><path d="M1.4 6.8V1.4h5.4M17.2 1.4h5.4v5.4M22.6 17.2v5.4h-5.4M6.8 22.6H1.4v-5.4" ${LINE} stroke-width="2.6"/>`,
  // A whole one, full: worth money. The blow with a bottle is the page's own symbol.
  bottle: `<path d="M9.6 1.8h4.8v4.6c2.7 1.3 3.7 3.1 3.7 5.7v10H5.9v-10c0-2.6 1-4.4 3.7-5.7Z"/><path d="M8.2 13.2h7.6v4.4H8.2Z" ${CUT(1.4)}/>`,
  gate: `<path d="M2.6 3h3.2v18.8H2.6ZM18.2 3h3.2v18.8h-3.2Z"/><path d="M5.8 7.2h12.4v2.4H5.8ZM5.8 16h12.4v2.4H5.8Z"/><path d="M6.2 16 17.8 9.4" ${LINE} stroke-width="2"/>`,
  ghost: `<path d="M12 1.8c4.4 0 7.2 3.2 7.2 7.6v12.4l-2.4-2-2.4 2-2.4-2-2.4 2-2.4-2-2.4 2V9.4C4.8 5 7.6 1.8 12 1.8Z"/><path d="M9.4 9.2v1.6M14.6 9.2v1.6" ${CUT(2.1)}/>`,
};

/** The drawing a case's sign names: a thing of its place, a symbol of the page's own table, or a trait's. */
export function ruleDrawing(pic: string): string {
  const svg = RULE_THINGS[pic] ?? (pic in SYMBOLS ? SYMBOLS[pic as SymbolName].svg : undefined) ?? TRAIT_GLYPH[pic];
  if (svg === undefined) throw new Error(`no drawing for a rule's sign: ${pic}`);
  return svg;
}
