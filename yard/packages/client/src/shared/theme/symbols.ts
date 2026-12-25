// The combat screen's symbols (ui-v2 section 4, merged with the card symbols
// the client already draws; audit 5.3 C1): one table, each symbol's drawing on
// a 24 by 24 grid, its accessible name, and its tooltip's title and line. The
// owner, 2026-12-04 (BRIEF 5.4): "I want the combat to be visual"; an intent
// is "a symbol and a number", statuses sit under each character "Street
// Fighter style", and hovering gives "a slight tooltip". Everything a sentence
// used to say is reachable through these words.
//
// A drawing is SVG markup filled with `currentColor`; a cut line is stroked in
// `var(--cut)`, the colour of whatever the symbol sits on, so a cut reads as a
// gap in the shape. The skin decides the colours (skin.ts `symbol`) and the
// pulp offset copy under each drawing; nothing here names a colour.
//
// Words are templates: `{n}` and the other names in braces are filled from the
// observation by `words()`, which throws on a name it was not given, so a
// tooltip never shows a brace. Test: test/shared/symbols.test.ts reads this
// table; e2e/symbols.spec.ts draws it as a sheet and checks no two look alike.

import type { CardSymbol, HowDone, PartView, RewardGrant, StatusId } from "@yard/core";
import { symbolGlyphs } from "./glyphs.ts";

export type SymbolFamily = "attack" | "room" | "block" | "status" | "drinking" | "board" | "case" | "reward" | "you" | "table" | "card" | "symbol" | "step" | "run";

export type SymbolDef = {
  readonly family: SymbolFamily;
  /** The drawing: SVG markup on a 24 by 24 grid. */
  readonly svg: string;
  /** What a screen reader says for the bare symbol. */
  readonly name: string;
  /** The tooltip's title, a template. */
  readonly title: string;
  /** The tooltip's one line, a template. */
  readonly line: string;
  /**
   * The key that presses it, shown in its tooltip as a keycap only while the keyboard was the last input (screen look
   * 2, defect 11: touch tooltips named keys, "Key D").
   */
  readonly key?: string;
};

const S = 'stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const CUT = (w = 1.4): string => `stroke="var(--cut)" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
/** The client's own card symbol silhouettes (glyphs.ts), so a card, a step tile and a tooltip draw one shape. */
const card = (s: CardSymbol): string => `<path fill-rule="evenodd" d="${symbolGlyphs[s].solid!}"/>`;

/** The plus a pour and a heal both wear: one grammar mark, "more of this", the one part two symbols of a slot may share. */
const ADD = `<path d="M19 2.2v7.6M15.2 6h7.6" ${S} stroke-width="2.4"/>`;
/** Marks of the symbols' grammar that several symbols wear on purpose (test/shared/symbols.test.ts lets them be shared). */
export const SHARED_MARKS: readonly string[] = [ADD];

const ARRIVE_DOOR = `<path d="M13.4 3h7.8v18h-7.8" ${S} stroke-width="2.4"/><path d="M13.4 3.4 17.6 5v15.4l-4.2-1.4Z"/>`;
const HEART = "M12 21.2C5 16.3 2.4 12.7 2.4 8.9A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 9.6 2.3c0 3.8-2.6 7.4-9.6 12.3Z";
const TUMBLER = "M3.8 3.2h16.4l-1.9 18H5.7Zm2.3 2.1.6 6.3h10.6l.6-6.3Z";

/** Every symbol, in the order the sheet shows them. */
export const SYMBOLS = {
  // --- harm: what an attack is done with (flavour, one meaning; ui-v2 D2), and damage from the room (rules 64, 66)
  fist: {
    family: "attack",
    svg: `<path d="M3.6 10.2a2.3 2.3 0 0 1 4.6-.3V8.6a2.3 2.3 0 0 1 4.6 0v.1a2.3 2.3 0 0 1 4.6.2v.7a2.3 2.3 0 0 1 4.4 1v4.6c0 3.4-2.4 5.8-5.8 5.8H9.7c-3.5 0-6.1-2.6-6.1-6.1Z"/><path d="M8.2 9.9v3.2M12.8 8.7v4.2M17.4 9.6v3.6M5.4 15.2c2.4-.4 5.4-.4 8.2.3" ${CUT(1.5)}/>`,
    name: "Punch",
    title: "Punch {n}",
    line: "",
  },
  knife: {
    family: "attack",
    // 2026-12-04 (screen look 1, defect 10): a dagger, its blade up and right, so it never reads as the club's one stroke.
    // 2026-12-04 (screen look 2, defect 4): a broad knife with a cut between blade and grip and no crossguard; the guard read
    // as a strike line at 15 px, so the dagger looked like the struck punch, and with the club's ticks the two were alike.
    svg: `<g transform="rotate(-45 12 12)"><rect x="-1" y="10" width="8.6" height="4" rx="1.6"/><path d="M8.6 9h8.8c3.2 0 6 1.2 7.4 3-2 2-6 3.2-10.6 3.2H8.6Z"/><path d="M8.1 9.4v5.4" ${CUT(1.2)}/></g>`,
    name: "Blade",
    title: "Blade {n}",
    line: "",
  },
  club: {
    family: "attack",
    // 2026-12-04 (screen look 1, defect 10): a cudgel thick at its head, swung down from the upper left, crossing the dagger's line.
    // 2026-12-04 (screen look 2, defect 4): a heavy barrel on a thin grip and no whack ticks, which read as the knife's cross
    // mark; a slim tapered bat was still taken for the knife at 15 px, and a round head on a stick for the lens.
    svg: `<g transform="rotate(45 12 12)"><path d="M2.2 7.8h8.8L16 10.6v2.8L11 16.2H2.2a4.2 4.2 0 0 1 0-8.4Z"/><path d="M15.6 10.7h6.4v2.6h-6.4Z"/><circle cx="23" cy="12" r="1.9"/></g>`,
    name: "Club",
    title: "Club {n}",
    line: "",
  },
  hook: {
    family: "attack",
    // 2026-12-04 (screen look 1, defect 10): a cargo hook, an eye at its top and the curve and point at its foot, so it never reads as a question mark.
    svg: `<circle cx="14.4" cy="4.4" r="2.6" ${S} stroke-width="2.2"/><path d="M14.4 7v7.6a5.2 5.2 0 0 1-10.4 0V12.4" ${S} stroke-width="3.2"/><path d="M1.6 13.2 4 7.6l2.4 5.6Z"/>`,
    name: "Hook",
    title: "Hook {n}",
    line: "",
  },
  bite: {
    family: "attack",
    // ui-v2 1.3: the mocks' bite read as a bar code; the jaws are drawn open with the fangs apart.
    svg: `<path d="M2.4 5.4C6.6 2 17.4 2 21.6 5.4V8.2h-3.4l-1.6 5.2-1.6-5.2H9l-1.6 5.2-1.6-5.2H2.4Z"/><path d="M2.4 18.6c4.2 3.4 15 3.4 19.2 0v-2.8h-3.2l-1.1 3.4-1.1-3.4H7.8l-1.1 3.4-1.1-3.4H2.4Z"/>`,
    name: "Bite",
    title: "Bite {n}",
    line: "",
  },
  bottle: {
    family: "attack",
    // Swung by the neck and breaking on somebody: a whole one is a drink (rule-things.ts `bottle`).
    svg: `<g transform="translate(1.2 1.2) rotate(-45 12 12)"><path d="M9.7 26h4.6v-8.2c2.4-1.2 3.7-3 3.7-5.4V6.4L15.6 3 13.8 6.6 11.4 2.4 9 6.4 6 3.6v8.8c0 2.4 1.3 4.2 3.7 5.4Z"/><path d="M9.4 22.8h5.2" ${CUT(1.3)}/><path d="M9 9.4h6v4H9Z" ${CUT(1.3)}/></g><path d="M1.4 7.2 4 5.4M7 1.2 6.6 4M1.6 1.6l1.6 1.2" ${S} stroke-width="1.7"/>`,
    name: "Bottle",
    title: "Bottle {n}",
    line: "",
  },
  gun: {
    family: "attack",
    // 2026-12-04 (screen look 1, defect 10): a bullet flying left, a pointed nose, its case and rim, and the streaks behind it (the owner: "a bullet symbol"), not a capsule.
    svg: `<path d="M1 12c1.4-2.8 4-4.2 7.6-4.2v8.4C5 16.2 2.4 14.8 1 12Z"/><rect x="9.6" y="7.8" width="6" height="8.4" rx=".4"/><rect x="16.4" y="6.8" width="1.8" height="10.4" rx=".4"/><path d="M19.6 8.6h3.4M19.6 12h4M19.6 15.4h3.4" ${S} stroke-width="1.5"/>`,
    name: "Shot",
    title: "Shot {n}",
    line: "",
  },
  flame: {
    family: "room",
    svg: `<path fill-rule="evenodd" d="M12 1.8c1.2 4.2 6.6 6.8 6.6 12.6a6.6 6.6 0 0 1-13.2 0c0-3.2 1.7-5.2 3.2-6.4.3 2.1 1.3 3.2 2.5 3.5C10.6 8 10.9 5 12 1.8Zm0 11.4c-1 1.6-2.6 2.6-2.6 4.5a2.6 2.6 0 0 0 5.2 0c0-1.9-1.6-2.9-2.6-4.5Z"/>`,
    name: "Fire",
    title: "Fire {n}",
    line: "{n} damage to you from the room. Block stops it; no status changes it.",
  },
  water: {
    family: "room",
    // 2026-12-04 (screen look 1, defect 10): a breaking wave on the water. Two wavy lines read as dizzy or as smoke.
    svg: `<path d="M1.4 14.2c2.2 0 3.6-1.8 4.8-4.2 1.8-3.6 5.6-6 9.6-4.6 1.8.6 3 1.8 3.4 3.2-1.4-1-3.6-1.2-5 .2-1.6 1.6-1 4.2 1 5 1.8.8 3.6-.2 5.4.2V19H1.4Z"/><path d="M1.4 21.6q2.6-2 5.2 0t5.2 0 5.2 0 5.2 0" ${S} stroke-width="1.8"/>`,
    name: "Cold water",
    title: "Cold water {n}",
    line: "{n} damage to you from the room. Block stops it; no status changes it.",
  },
  earth: {
    family: "room",
    // Acts 2 and 3 (notes/acts-client-asks.md item 5): Section Four's fall, a heap of earth under a broken beam and clods.
    svg: `<path d="M1.4 22.4h21.2l-3.8-6.2-3.2 1.8-3.4-4.6-3.6 4.8-2.6-1.6Z"/><path d="M3.2 4.2 19.6 9.6l-.8 2.6L2.4 6.8Z"/><circle cx="8.6" cy="11.4" r="1.5"/><circle cx="14.2" cy="13.4" r="1.2"/><circle cx="5" cy="13.6" r="1"/>`,
    name: "Falling earth",
    title: "Falling earth {n}",
    line: "{n} damage to you from the room. Block stops it; no status changes it.",
  },
  reach: {
    family: "attack",
    // Acts 3's Tenants and the Landlord (notes/acts-client-asks.md item 5): arms too long, reaching up and across.
    svg: `<path d="M2 22.4C6.4 15.6 10.4 10.6 17.4 5.2" ${S} stroke-width="2.8"/><path d="M17.4 5.2l3.4-3M17.4 5.2l4.4-.6M17.4 5.2l3.2 3M7.4 22.4c2.6-3.6 6.4-6.8 12.2-8.6" ${S} stroke-width="2"/><path d="M19.6 13.8l3-1.8M19.6 13.8l2.8 1.4" ${S} stroke-width="1.6"/>`,
    name: "Reach",
    title: "Reach {n}",
    line: "",
  },
  // --- a body's own state: Block (rule 78: not a status) and the four statuses
  shield: {
    family: "block",
    svg: `<path d="M12 1.8 20.6 5v6.2c0 5.1-3.6 9.1-8.6 11-5-1.9-8.6-5.9-8.6-11V5Z"/>`,
    name: "Block",
    title: "Block {n}",
    line: "Stops the next {n} damage. Whoever has it keeps it until their next turn.",
  },
  exposed: {
    family: "status",
    // A target with the arrow in it: the bare target is a pip about to fill (pipGhost), on the same page.
    svg: `<circle cx="10.4" cy="13.6" r="7.9" ${S} stroke-width="3"/><path d="M10.4 13.6 19 5" ${CUT(5.6)}/><circle cx="10.4" cy="13.6" r="3"/><path d="M10.4 13.6 18.6 5.4" ${S} stroke-width="2.4"/><path d="M16.6 7.4V3.6L19.8.6v3.6h3.6l-3 3.2Z"/>`,
    name: "Exposed",
    title: "Exposed {n}",
    line: "Whoever has it takes 50% more from attacks. It drops by 1 when their turn ends.",
  },
  shaken: {
    family: "status",
    // 2026-12-04 (screen look 1, defect 10): a frightened face, never the cold water's waves.
    svg: `<circle cx="12" cy="12.2" r="8.4"/><ellipse cx="8.9" cy="10.8" rx="1.5" ry="1.9" fill="var(--cut)"/><ellipse cx="15.1" cy="10.8" rx="1.5" ry="1.9" fill="var(--cut)"/><ellipse cx="12" cy="16.2" rx="1.9" ry="2.2" fill="var(--cut)"/><path d="M6.4 7.8 10 6.2M17.6 7.8 14 6.2" ${CUT(1.5)}/>`,
    name: "Shaken",
    title: "Shaken {n}",
    line: "Whoever has it deals a third less with attacks. It drops by 1 when their turn ends.",
  },
  bleeding: {
    family: "status",
    svg: `<path d="M12 2.2c3.6 5.1 7.1 8.6 7.1 12.8a7.1 7.1 0 0 1-14.2 0c0-4.2 3.5-7.7 7.1-12.8Z"/><path d="M8.6 15.4a3.4 3.4 0 0 0 2.4 3.2" ${CUT(1.6)}/>`,
    name: "Bleeding",
    title: "Bleeding {n}",
    line: "Loses {n} HP as its turn starts, then drops by 1. Block does not stop it.",
  },
  grit: {
    family: "status",
    // 2026-12-04 (screen look 1, defect 10): a flexed arm, the strength it adds to every hit, never a bone.
    // 2026-12-04 (screen look 2, defect 4): a strongman flexing both arms; the one arm was an L, the boot's shape, and
    // Sal's and the Mugger's Grit chips read as "boot +1".
    svg: `<circle cx="12" cy="6.4" r="3.4"/><path d="M7.6 11.4h8.8l-1.2 10.8H8.8Z"/><path d="M2.6 13.6h18.8" ${S} stroke-width="4.2"/><ellipse cx="6.4" cy="11.4" rx="3.2" ry="2.6"/><ellipse cx="17.6" cy="11.4" rx="3.2" ry="2.6"/><path d="M2.6 13.6V5.4M21.4 13.6V5.4" ${S} stroke-width="3.6"/><circle cx="2.6" cy="3.6" r="2.4"/><circle cx="21.4" cy="3.6" r="2.4"/>`,
    name: "Grit",
    title: "Grit {n}",
    line: "Whoever has it deals {n} more damage with each hit of an attack, until the case ends.",
  },
  // --- drinking's third design (BRIEF 5.3; ui-v2 D18)
  drunk: {
    family: "drinking",
    // His head goes round. A glass is a drink (`pour`, `refused`), never how drunk he is.
    svg: `<path d="M3 23c0-4 3.6-6 9-6s9 2 9 6Z"/><path d="M12.3 9a1.7 1.7 0 0 1-1.5-2.6c.8-1.5 3.2-1.7 4.5-.2 1.7 2 .7 5.2-2 6-3.4 1-6.7-1.3-6.9-4.7C6.2 3.9 9.3 1.3 13 1.7" ${S} stroke-width="2.5"/>`,
    name: "Drunk",
    title: "Drunk {n}",
    line: "As your next turn starts, each Attack you draw may miss ({m}%), and each card may lose its symbols ({d}%). Then it drops by 1.",
  },
  miss: {
    family: "drinking",
    // 2026-12-04 (screen look 1, defect 10): the punch struck out, an Attack that lands nothing this turn.
    // 2026-12-04 (screen look 2, defect 4): a swing that goes wide over its mark (ui-v2's own brief). At 15 px the struck
    // punch read as a struck eye or box, beside the refused glass's struck ring, and a strike is the does-nothing chip's mark.
    svg: `<path d="M3.2 17.4C4.6 7.6 15 4.6 19.6 12.4" ${S} stroke-width="2.8"/><path d="M22.2 15.6 20.6 9.8l-5.4 3.2Z"/><circle cx="12" cy="19.4" r="2.6" ${S} stroke-width="2.2"/>`,
    name: "Misses",
    title: "Misses this turn",
    line: "This Attack deals no damage this turn. You can still spend it.",
  },
  sweep: {
    family: "drinking",
    // The miss's own wide swing, over three heads and not beside one (Drunk and Disorderly).
    svg: `<path d="M2.6 9.4C6 2.4 15.4 1.8 19.4 6.6" ${S} stroke-width="2.6"/><path d="M22.4 9.6 20.8 3.6l-5 3.6Z"/><circle cx="4.6" cy="15" r="2.5"/><circle cx="12" cy="13.2" r="2.7"/><circle cx="19.4" cy="15" r="2.5"/><path d="M.6 22.6c0-2.9 1.6-4.3 4-4.3s4 1.4 4 4.3ZM15.4 22.6c0-2.9 1.6-4.3 4-4.3s4 1.4 4 4.3Z"/><path d="M8.8 22.6c0-3.7 1-5.6 3.2-5.6s3.2 1.9 3.2 5.6Z"/>`,
    name: "Hits everybody",
    title: "Hits everybody",
    line: "This Attack misses this turn, so it hits every enemy instead.",
  },
  dead: {
    family: "drinking",
    // 2026-12-04 (screen look 1, defect 10): a card with the band of symbols at its foot crossed out. Fresh readers named it
    // "a dead card whose symbols can't be spent"; a struck diamond read as a net or two blocks, and a card drawn in outline
    // as a gadget.
    svg: `<rect x="4.4" y="1.6" width="15.2" height="20.8" rx="2.2"/><path d="M4.6 11.4h14.8" ${CUT(1.6)}/><path d="M8 13.8l8 6.2M16 13.8l-8 6.2" ${CUT(2.4)}/>`,
    name: "No symbols",
    title: "No symbols this turn",
    line: "This card can't be spent this turn. You can still play it.",
  },
  refused: {
    family: "drinking",
    // 2026-12-04 (screen look 2, defect 4): the glass inside the round "no" sign; the struck tumbler and the card with its
    // band crossed (dead) were both a struck shape on a red-rimmed chip and swapped at 15 px.
    svg: `<g transform="translate(12 12) scale(.56) translate(-12 -12.2)"><path fill-rule="evenodd" d="${TUMBLER}"/></g><circle cx="12" cy="12" r="9.6" ${S} stroke-width="2.6"/><path d="M5.2 5.2 18.8 18.8" ${S} stroke-width="2.6"/>`,
    name: "No more drinks",
    title: "No more drinks",
    line: "At Drunk 10 you can't play a Drink card.",
  },
  // --- the board: who comes, who goes
  arrive: {
    family: "board",
    // 2026-12-04 (screen look 1, defect 10): an arrow going in at a door. Drawn coming out of it, a fresh reader took it for someone leaving.
    svg: `${ARRIVE_DOOR}<path d="M1.6 12h8.6" ${S} stroke-width="2.6"/><path d="M13 12 8 7.8v8.4Z"/>`,
    name: "Comes in",
    title: "{names} come in",
    line: "At the end of the enemy turn. They act next turn.",
  },
  rises: {
    family: "board",
    // Flat on his back, and up. He was there all along, so there is no door: drawn with one, the man under the towel was
    // read as somebody else who comes in (a player, 2026-12-25).
    svg: `<circle cx="4.4" cy="17.4" r="2.9"/><path d="M10.4 18.6H21" ${S} stroke-width="4.4"/><path d="M1.8 22.9h20.4" ${S} stroke-width="1.6"/><path d="M14 .8l6 6.6h-3.6v6.4h-4.8V7.4H8Z"/>`,
    name: "Gets up",
    title: "He is {names}",
    line: "He gets up at the end of the enemy turn, too late to act in it.",
  },
  again: {
    family: "board",
    // Ruling 6 / audit 6.6: the arrive glyph with a small loop: the door stays, and in place of the straight arrow a ring
    // 2026-12-04 (screen look 1, defect 10): two arrows chasing round, "again", large enough to read at 15 px, never the arrive door with a smudge.
    svg: `<path d="M19.4 9.4A7.8 7.8 0 0 0 5.2 7.6" ${S} stroke-width="2.8"/><path d="M2.6 3.8v6.6h6.6Z"/><path d="M4.6 14.6A7.8 7.8 0 0 0 18.8 16.4" ${S} stroke-width="2.8"/><path d="M21.4 20.2v-6.6h-6.6Z"/>`,
    name: "Comes back",
    title: "{names} come in again",
    line: "Each time you clear the room, they come back.",
  },
  flee: {
    family: "board",
    // 2026-12-04 (screen look 1, defect 10): a figure running off, never the arrive door's mirror image.
    svg: `<circle cx="15.8" cy="3.8" r="2.6"/><path d="M14 7.6 11 14" ${S} stroke-width="3.4"/><path d="M13.6 8.6 9.6 9.8 7.8 12.8M14 9l3.4 2.2 2.8-1.6" ${S} stroke-width="2.4"/><path d="M11 14l4.2 2.6-.8 5.2M11 14l-3 3.6H3.4" ${S} stroke-width="2.8"/>`,
    name: "Leaves",
    title: "Leaves",
    line: "Walks out of the fight.",
  },
  energy: {
    family: "reward",
    // The burst the energy stands in, small.
    svg: `<path d="M12 1.4 14.4 7l5.2-3.2-2.4 5.6 6 1-5 3.4 4 4.8-6-.8.6 6-4.4-4.2L10 24l-1.4-5.8L3 20.4l2.6-5.6L.6 12l5.8-1.8L4 4.6l5.4 2.6Z"/>`,
    name: "Energy",
    title: "Energy next turn",
    line: "It comes at the start of your next turn, on top of what you have.",
  },
  tag: {
    family: "attack",
    // A pawn tag on its string.
    svg: `<path d="M9.4 6.4 15 4.6l7 7.2-8.2 9.6-9-6.6Z"/><circle cx="12.4" cy="9" r="1.7" ${CUT(1.6)}/><path d="M12 8.6C8.4 3.6 4.6 2.2 1.8 4.4" ${S} stroke-width="2"/>`,
    name: "A tag",
    title: "Tags a relic",
    line: "Your newest relic without a tag is off for this fight.",
  },
  cuff: {
    family: "board",
    // Two open rings on a chain, the near one's jaw up: about to close.
    svg: `<circle cx="6.6" cy="15.4" r="4.4" ${S} stroke-width="2.6"/><path d="M21.4 10.4a4.4 4.4 0 1 1-6-2.6" ${S} stroke-width="2.6"/><path d="M10.4 14.4l3.6-1.6" ${S} stroke-width="2.2"/><path d="M15.4 7.8l3.8-4.6" ${S} stroke-width="2.6"/>`,
    name: "A cuff",
    title: "Closes a cuff",
    line: "Unless you put something on the case and play no Attack this turn.",
  },
  owed: {
    family: "reward",
    // A calling card, somebody's name on it.
    svg: `<rect x="1.8" y="5" width="20.4" height="14" rx="1.6"/><path d="M5.6 10h9M5.6 14h5.4" ${CUT(2)}/><circle cx="17.4" cy="13.6" r="1.8" ${CUT(1.6)}/>`,
    name: "Owes you one",
    title: "{who} owes you one",
    line: "Ask once, any time on your turn, for nothing.",
  },
  junk: {
    family: "board",
    // 2026-12-04 (screen look 1, defect 10): a card crossed out, a dead card put in your pile, never the lightning a crack read as.
    svg: `<g transform="rotate(-12 12 12)"><rect x="5.2" y="2.4" width="13.6" height="19.2" rx="2"/><path d="M8.6 7.8l6.8 8.4M15.4 7.8l-6.8 8.4" ${CUT(2.4)}/></g>`,
    name: "Junk",
    title: "Junk",
    line: "Puts a {card} into your {pile}. It can't be played or spent.",
  },
  gift: {
    family: "board",
    // Rule 144 (no Act 1 action uses it): a card into your hand, a card with a new card's spark at its corner.
    svg: `<rect x="2.8" y="6.4" width="12.8" height="16" rx="1.6"/><path d="M9.2 10.6l-2.2 3.4 2.2 3.4 2.2-3.4Z" ${CUT(1.4)}/><path d="M18.8 .8l1.2 3.4 3.4 1.2-3.4 1.2-1.2 3.4-1.2-3.4-3.4-1.2 3.4-1.2Z"/>`,
    name: "A card",
    title: "A card",
    line: "Puts a {card} into your hand.",
  },
  pour: {
    family: "board",
    svg: `<path fill-rule="evenodd" d="M2.8 6.4h12.4l-1.5 15H4.3Zm1.9 1.8.5 5.2h7.6l.5-5.2Z"/>${ADD}`,
    name: "Pours you one",
    title: "Pours you one",
    line: "Adds {n} to your Drunk.",
  },
  hesitate: {
    family: "board",
    svg: `<rect x="5.6" y="4.4" width="4.2" height="15.2" rx="1"/><rect x="14.2" y="4.4" width="4.2" height="15.2" rx="1"/>`,
    name: "Hesitates",
    title: "Hesitates",
    line: "Does nothing this turn.",
  },
  hidden: {
    family: "board",
    // V34f (Smoked Glasses): an enemy's intent not shown. A question mark on its own.
    svg: `<path d="M7.6 8.4a4.4 4.4 0 1 1 6.6 3.8c-1.4.8-2.2 1.6-2.2 3.4" ${S} stroke-width="3.2"/><circle cx="12" cy="20" r="2"/>`,
    name: "Hidden",
    title: "Hidden",
    line: "Your glasses hide what it will do.",
  },
  clock: {
    family: "board",
    // Teeth (gameplay-client-asks.md, 2026-12-07; rule 49: a Scene shows an intent every turn): a Scene's action that
    // does nothing yet but is coming, the loft's countdown to interest with its number, the Crowd's Bets, the chute's
    // Scratching. A dial with its hands, never the pause bars of an action that does nothing.
    svg: `<circle cx="12" cy="12.6" r="9.4" ${S} stroke-width="2.6"/><path d="M12 7v5.8l3.8 2.4" ${S} stroke-width="2.4"/><path d="M9.4 1.6h5.2" ${S} stroke-width="2.4"/>`,
    name: "Coming",
    title: "Coming",
    line: "It does nothing this turn. Its move comes later.",
  },
  justIn: {
    family: "board",
    // Rule 54 (BRIEF 5.8: those who come in "should not attack right away"): he sits this turn out. Coming in is `arrive`; a man in a door was read as leaving.
    svg: `<circle cx="10.8" cy="3.9" r="3.3"/><path d="M7.6 8.4h4.8c1.6 0 2.4.8 2.4 2.4v3h3.4c1.5 0 2.4.9 2.4 2.4v6.2h-3.4v-5H10.2c-2.2 0-3.4-1.2-3.4-3.4V9.2c0-.5.3-.8.8-.8Z"/><path d="M1.6 7.8H4v11.2h9.6v3.4h-2.4v-1H4v1H1.6Z"/>`,
    name: "Just in",
    title: "Just in",
    line: "It came in during your turn, so it sits this turn out: it doesn't act or bleed. What it does next turn stands behind this, small.",
  },
  goesFirst: {
    family: "board",
    // A man in stride toward you, his turn not waited for (core `DealRules` oneGoesFirst).
    svg: `<circle cx="9.4" cy="3.8" r="3"/><path d="M12.6 8.6 8.8 13.6l4.6 2.6-.8 5.6" ${S} stroke-width="3"/><path d="M12.2 9 6 9.6 3.6 13.4" ${S} stroke-width="2.4"/><path d="M8.4 14.6 5 20.6" ${S} stroke-width="3"/><path d="M17.4 7.4h4.8M16.8 12.4h5.4M17.4 17.4h4.8" ${S} stroke-width="2.2"/>`,
    name: "Moves early",
    title: "Moves early",
    line: "He makes his move before your cards land.",
  },
  // --- the case
  advance: {
    family: "case",
    // 2026-12-04 (screen look 1, defect 10): an arrow toward a flag, one step nearer the rival's goal, never a battery.
    svg: `<path d="M17.4 22V2.4" ${S} stroke-width="2.2"/><path d="M18.4 2.4 23.4 5.6 18.4 8.8Z"/><path d="M1.6 14h8.6" ${S} stroke-width="2.8"/><path d="M14.6 14 9.4 9.6v8.8Z"/>`,
    name: "Advance",
    title: "Advance",
    line: "Fills {n} more of the red track. When it's full: {result}.",
  },
  rewrite: {
    family: "case",
    // 2026-12-04 (screen look 1, defect 10): a pencil, so it never points the dagger's or the club's way.
    // 2026-12-04 (screen look 2, defect 4): standing on its point over the line it writes; lying level it was the bullet's
    // horizontal capsule at 15 px.
    svg: `<path d="M9.2 1.6h5.6v13.2L12 19.6l-2.8-4.8Z"/><path d="M9.4 5h5.2M9.6 14.4h4.8" ${CUT(1.3)}/><path d="M3 22.2h18" ${S} stroke-width="2"/>`,
    name: "Rewrite",
    title: "Rewrite",
    line: "{change} What you've put on it stays.",
  },
  emptied: {
    family: "case",
    // A step's full circle and the empty one it leaves: what is laid there goes, and what the step asks is the pencil's.
    svg: `<circle cx="6.8" cy="7" r="6"/><circle cx="16.6" cy="16.8" r="5.8" ${S} stroke-width="2.6"/>`,
    name: "Empties circles",
    title: "Empties circles",
    line: "What you've put on a step goes again. The step still asks for as many.",
  },
  swap: {
    family: "case",
    svg: `<path d="M4 8h14" ${S} stroke-width="2.4"/><path d="M21 8 16 4v8Z"/><path d="M20 16H6" ${S} stroke-width="2.4"/><path d="M3 16l5-4v8Z"/>`,
    name: "Changes a move",
    title: "Changes a move",
    line: "When this fills, the move {from} turns into {to}.",
  },
  hatchet: {
    family: "attack",
    svg: `<g transform="rotate(40 12 12)"><rect x="11" y="1.4" width="3.2" height="21.6" rx="1.5"/><path d="M10 3.2V10.4C7 10.8 4.4 12.2 2.6 14.4 1.4 10 1.5 5.2 2.8.8 4.6 2.4 7 3.2 10 3.2Z"/><path d="M15.2 3.6h2.4v6h-2.4Z"/></g>`,
    name: "Hatchet",
    title: "Hatchet {n}",
    line: "",
  },
  stove: {
    family: "case",
    svg: `<path d="M12 1.4c.6 3.2 5.4 5 5.4 10 0 1.2-.3 2.2-.8 3.2H7.4a7 7 0 0 1-.8-3.2c0-2.4 1.2-3.8 2.2-4.8.2 1.4.7 2.2 1.5 2.7C10 6.6 10.4 3.6 12 1.4Z"/><path d="M4 16.4h16v2.4h-1.4L17.4 23H6.6l-1.2-4.2H4Z"/>`,
    name: "Into the stove",
    title: "Into the stove",
    line: "The card on top of your draw pile is burned.",
  },
  mover: {
    family: "case",
    svg: `<path d="M1.6 9.4h11.6v11.4H1.6Z"/><path d="M4.4 13.2h6" ${CUT(1.6)}/><path d="M13.6 2.2 22.6 7l-5 8.4-.9-4.2-6-3.4 4.6-1Z"/>`,
    name: "Carried out",
    title: "Carried out",
    line: "The next thing goes to the curb.",
  },
  saw: {
    family: "case",
    svg: `<path d="M2.4 9.2 15.6 5.6l1.6 6.2-1.5 2.2-1.9-1.2-1.6 2-1.9-1.2-1.6 2-1.9-1.2-1.6 2-1.7-1.3Z"/><path d="M16.4 4.6 20.4 3.4a2 2 0 0 1 2.4 1.3l1 3.4a2 2 0 0 1-1.3 2.4l-4 1.2Z"/><path d="M19.4 6.4l1.2 2.4" ${CUT(1.6)}/>`,
    name: "Sawing",
    title: "Sawing",
    line: "The pole shakes.",
  },
  wheel: {
    family: "case",
    // The car on two wheels. The steering wheel is his who drives (Sym.tsx `at_the_wheel`).
    svg: `<g transform="translate(1.6 1.4) rotate(-17 5 20.4) scale(.9)"><path d="M7.6 2.6h8.8c.9 0 1.6.5 1.9 1.3l1.6 4.5c1.1.4 1.9 1.4 1.9 2.7v5.3H2.2v-5.3c0-1.3.8-2.3 1.9-2.7l1.6-4.5c.3-.8 1-1.3 1.9-1.3Z"/><path d="M8.3 5h7.4l1.2 3.4H7.1Z" fill="var(--cut)"/><circle cx="6.2" cy="12.2" r="1.5" fill="var(--cut)"/><circle cx="17.8" cy="12.2" r="1.5" fill="var(--cut)"/><rect x="3" y="15.6" width="4.4" height="4.8" rx="1.2"/><rect x="16.6" y="15.6" width="4.4" height="4.8" rx="1.2"/></g><path d="M1.6 22.6h20.8" ${S} stroke-width="1.8"/>`,
    name: "The wheel",
    title: "The wheel",
    line: "{n} to everyone in the car, you too.",
  },
  ko: {
    family: "case",
    // A man flat on his back. It was a burst, and so was `energy`.
    svg: `<circle cx="4.7" cy="14.1" r="3.4"/><path d="M12 15.1h3" ${S} stroke-width="5"/><path d="M15 14.9 16.6 7.7 14.2 2.5M15.6 15.5 21 9.1 20.8 2.7" ${S} stroke-width="3"/><path d="M1.6 19.9h20.8" ${S} stroke-width="2.2"/>`,
    name: "Defeat",
    title: "Defeat {name}",
    line: "Beat {name}.",
  },
  tick: {
    family: "case",
    svg: `<path d="M3.6 12.6 9.4 18.4 20.6 6.4" ${S} stroke-width="3.6"/>`,
    name: "Done",
    title: "Done",
    line: "This step is filled.",
  },
  chevron: {
    family: "case",
    svg: `<path d="M8 3.8 16.2 12 8 20.2" ${S} stroke-width="3.4"/>`,
    name: "Then",
    title: "Then",
    line: "The next steps open when these are done.",
  },
  plus: {
    family: "case",
    svg: `<path d="M12 3.8v16.4M3.8 12h16.4" ${S} stroke-width="3.6"/>`,
    name: "Together",
    title: "Together",
    line: "These steps are open at once. Do them in any order.",
  },
  or: {
    family: "case",
    // Audit 2.1 item 2 (the two-way step, rule 37): the band's slanted rule, one way on each side.
    svg: `<path d="M15.6 2.4 8.4 21.6" ${S} stroke-width="3.4"/>`,
    name: "Or",
    title: "Either way",
    line: "You can fill this step either way: {ways}.",
  },
  hat: {
    family: "case",
    // 2026-12-04 (screen look 1, defect 10): a person, one for each enemy standing; the fedora alone read as nothing.
    svg: `<circle cx="12" cy="7" r="4.8"/><path d="M3 22.4c0-5.6 3.9-9 9-9s9 3.4 9 9Z"/>`,
    name: "Standing",
    title: "Standing",
    line: "{n} left to beat.",
  },
  folder: {
    family: "case",
    // A case folder tipped on its corner with a tick cut through it, so it never reads as the open book beside it in a tile.
    svg: `<g transform="rotate(-16 12 12)"><path d="M3.2 6.4c0-.9.7-1.6 1.6-1.6h4.6l1.8 2.2h8c.9 0 1.6.7 1.6 1.6v9.8c0 .9-.7 1.6-1.6 1.6H4.8c-.9 0-1.6-.7-1.6-1.6Z"/><path d="M8 13.4l2.6 2.6 5.4-5.4" ${CUT(2.2)}/></g>`,
    name: "Case",
    title: "Case",
    line: "It closes when its last step fills.",
  },
  rout: {
    family: "case",
    // Nobody left standing: `ko` for all of them.
    svg: `<g transform="translate(.6 11.2)"><circle cx="4" cy="6.4" r="2.9"/><path d="M10.4 7.4h2.6" ${S} stroke-width="4"/><path d="M13.4 7.6h7.6M13.4 7 16.4 2.4l3 4.8" ${S} stroke-width="2.6"/></g><g transform="translate(23.4 .6) scale(-1 1)"><circle cx="4" cy="6.4" r="2.9"/><path d="M10.4 7.4h2.6" ${S} stroke-width="4"/><path d="M13.4 7.6h7.6M13.4 7 16.4 2.4l3 4.8" ${S} stroke-width="2.6"/></g><path d="M1.6 22h20.8" ${S} stroke-width="1.9"/>`,
    name: "Beat everyone",
    title: "Beat everyone",
    line: "That closes the case too. Nothing extra for it.",
  },
  meter: {
    family: "case",
    // Audit 2.1 item 3 (the rival's meter, rule 60): its boxes, three filled and one still open.
    svg: `<rect x="2.6" y="2.6" width="8.4" height="8.4" rx="1"/><rect x="13" y="2.6" width="8.4" height="8.4" rx="1"/><rect x="2.6" y="13" width="8.4" height="8.4" rx="1"/><rect x="14.2" y="14.2" width="6" height="6" rx=".6" ${S} stroke-width="2.4"/>`,
    name: "The red track",
    title: "{rival}: {filled} of {size}",
    line: "When it's full: {result}.",
  },
  coin: {
    family: "reward",
    svg: `<circle cx="12" cy="12" r="9.8"/><path d="M15 8.9c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6.2 1.7 6.2 4.8 0 1.4-1.3 2.4-3.2 2.4-1.4 0-2.6-.6-3.2-1.6M12 5.2v13.6" ${CUT(1.7)}/>`,
    name: "Money",
    title: "${n}",
    line: "Paid when this fills.",
  },
  clue: {
    family: "reward",
    // One more for the casebook (`casebook`), with the plus of all that is more.
    svg: `<path d="M1.6 9.8c0-.9.7-1.6 1.6-1.6h4.4l1.8 2.2h8c.9 0 1.6.7 1.6 1.6v8.8c0 .9-.7 1.6-1.6 1.6H3.2c-.9 0-1.6-.7-1.6-1.6Z"/>${ADD}`,
    name: "Clue",
    title: "Clue",
    // R7 (story v3 10.3, 2026-12-09): the flag's casebook meaning, as the step's own tooltip says it (band.ts partLine).
    line: "In the casebook: {meaning}",
  },
  tip: {
    family: "reward",
    // The hot tip (story v2 BUILD K6): a lead card, its two text rules cut, with a clock on its corner: one day only.
    svg: `<rect x="2.6" y="3.4" width="13.4" height="17.2" rx="1.6"/><path d="M5.4 8.4h7.8M5.4 12h5" ${CUT(1.5)}/><circle cx="16.4" cy="15.8" r="6.2"/><circle cx="16.4" cy="15.8" r="4.4" ${CUT(1.3)}/><path d="M16.4 13.2v2.8l1.8 1.2" ${CUT(1.4)}/>`,
    name: "Hot tip",
    title: "Hot tip",
    line: "Tomorrow brings a lead ringed in red, for one day only.",
  },
  // --- you
  heart: {
    family: "you",
    // Your health, whole: what you have. What goes of it is `loss`, more of it for good `maxHp`.
    svg: `<path d="${HEART}"/>`,
    name: "HP",
    title: "HP",
    line: "Your health. At 0 the run is over.",
  },
  loss: {
    family: "you",
    // The heart broken in two, its halves apart: health that goes.
    svg: `<g transform="rotate(-7 12 21)"><path d="M10.6 20.4C4.4 15.8 1.6 12.4 1.6 8.8A4.8 4.8 0 0 1 10 5.4L8.4 9l3.4 3.2-2.8 3.4Z"/></g><g transform="rotate(8 12 21)"><path d="M13.2 20.4C19.6 15.8 22.4 12.4 22.4 8.8a4.8 4.8 0 0 0-9.2-2.6L11.4 9.4l3.4 3.2-2.8 3.4Z"/></g>`,
    name: "HP you lose",
    title: "−{n} if you end now",
    line: "{sources}. Your Block takes {b}.",
  },
  maxHp: {
    family: "you",
    // A heart in the outline of a larger one: room for more of it.
    svg: `<path d="M12 21.6C4.6 16.4 1.9 12.8 1.9 8.6A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 10.1 2.6c0 4.2-2.7 7.8-10.1 13Z" ${S} stroke-width="2.2"/><path d="M12 16.9c-3.7-2.7-5.3-4.7-5.3-6.8a2.7 2.7 0 0 1 5.3-.9 2.7 2.7 0 0 1 5.3.9c0 2.1-1.6 4.1-5.3 6.8Z"/>`,
    name: "Max health",
    title: "+{n} max health",
    line: "You can have {n} more HP from now on.",
  },
  heal: {
    family: "you",
    // A heart and a plus: what you get back, in the grammar of pour and gift.
    svg: `<path d="M8.2 21.4C3.4 18 1.6 15.5 1.6 12.9a3.4 3.4 0 0 1 6.6-1.6 3.4 3.4 0 0 1 6.6 1.6c0 2.6-1.8 5.1-6.6 8.5Z"/>${ADD}`,
    name: "Heal",
    title: "Heal {n}",
    line: "You get {n} HP back.",
  },
  first: {
    family: "you",
    svg: `<path d="M4 3.6h16" ${S} stroke-width="2.8"/><path d="M12 21V10.4" ${S} stroke-width="3"/><path d="M12 6.4l5.4 5.8H6.6Z"/>`,
    name: "First",
    title: "First",
    line: "Your symbols go here first.",
    key: "O",
  },
  next: {
    family: "you",
    svg: `<path d="M4.4 5.4 10.6 12l-6.2 6.6M12.4 5.4 18.6 12l-6.2 6.6" ${S} stroke-width="3"/>`,
    name: "Next turn",
    title: "Next turn",
    line: "Happens as your next turn starts.",
  },
  // --- the table
  deck: {
    family: "table",
    svg: `<rect x="7.6" y="2.6" width="12.4" height="16" rx="1.6"/><rect x="4" y="5.6" width="12.4" height="16" rx="1.6" ${CUT(1.6)}/><rect x="4" y="5.6" width="12.4" height="16" rx="1.6"/><path d="M10.2 10.2l2.4 3.4-2.4 3.4-2.4-3.4Z" ${CUT(1.4)}/>`,
    name: "Draw pile",
    title: "Draw pile, {n}",
    line: "You don't know their order, except the cards you've seen on top.",
    key: "D",
  },
  discard: {
    family: "table",
    svg: `<rect x="3.4" y="7.4" width="11.6" height="14.6" rx="1.4" transform="rotate(-14 9.2 14.7)"/><rect x="9.6" y="4.2" width="11.6" height="14.6" rx="1.4" transform="rotate(16 15.4 11.5)" ${CUT(1.8)}/><rect x="9.6" y="4.2" width="11.6" height="14.6" rx="1.4" transform="rotate(16 15.4 11.5)"/>`,
    name: "Discard pile",
    title: "Discard pile, {n}",
    line: "Played and spent cards.",
    key: "X",
  },
  // The draw pile's own shape with its top card turned up: the cards on it you know.
  window: {
    family: "table",
    svg: `<path d="M8.2 1.6h12.4a1.6 1.6 0 0 1 1.6 1.6v14.4" ${S} stroke-width="2.2"/><path fill-rule="evenodd" d="M3.8 5.2h12A1.8 1.8 0 0 1 17.6 7v13.8a1.8 1.8 0 0 1-1.8 1.8h-12A1.8 1.8 0 0 1 2 20.8V7a1.8 1.8 0 0 1 1.8-1.8ZM4.6 7.8V14.2H15V7.8ZM9.8 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM6.8 14.2c.2-1.7 1.2-2.5 3-2.5s2.8.8 3 2.5ZM5.2 16.3v1.5h9.2v-1.5ZM5.2 19.1v1.5h6v-1.5Z"/>`,
    name: "Window",
    title: "Window, {n}",
    line: "The cards you've seen on top of your draw pile, drawn left to right.",
  },
  // The same pile with an eye on it: looking, not what has been seen.
  eye: {
    family: "table",
    svg: `<path d="M7.4 1.6H19.4a2.2 2.2 0 0 1 2.2 2.2V17.6" ${S} stroke-width="2.2"/><path fill-rule="evenodd" d="M4 5.2H15.6A1.8 1.8 0 0 1 17.4 7V21A1.8 1.8 0 0 1 15.6 22.8H4A1.8 1.8 0 0 1 2.2 21V7A1.8 1.8 0 0 1 4 5.2ZM3.8 14C5.4 11.2 7.4 10 9.8 10S14.2 11.2 15.8 14C14.2 16.8 12.2 18 9.8 18S5.4 16.8 3.8 14Z"/><circle cx="9.8" cy="14" r="2.4"/>`,
    name: "Scry",
    title: "Scry {n}",
    line: "Look at the next {n} cards of your draw pile. Put them in the order you like, or discard them.",
  },
  exhaust: {
    family: "table",
    svg: `<rect x="4.4" y="2.4" width="15.2" height="19.2" rx="1.8"/><path d="M12 7c.6 2.2 3.2 3.4 3.2 6.2a3.2 3.2 0 0 1-6.4 0c0-1.6.8-2.6 1.6-3.2.1 1 .6 1.6 1.2 1.7C11.3 10 11.5 8.6 12 7Z" fill="var(--cut)"/>`,
    name: "Exhausted",
    title: "Exhausted, {n}",
    line: "Gone until the case ends.",
  },
  spend: {
    family: "table",
    svg: `<path d="M3 13.4v6.8h18v-6.8" ${S} stroke-width="2.6"/><path d="M12 16.6V5" ${S} stroke-width="2.8"/><path d="M12 1.8 17.2 7.4H6.8Z"/>`,
    name: "Spend",
    title: "Spend",
    line: "A card here costs no energy and puts its symbols on the case when you end your turn.",
    key: "S",
  },
  moon: {
    family: "table",
    // Sleep on It: a night over the case, by the "×2" it is worth.
    svg: `<path d="M14.8 2.2a10 10 0 1 0 7 14.6A8.6 8.6 0 0 1 14.8 2.2Z"/>`,
    name: "Counts twice tomorrow",
    title: "Counts twice tomorrow",
    line: "Spend no card this turn, and what you put on the case next turn counts twice.",
  },
  bribe: {
    family: "table",
    // Every Man Has His Price: an envelope, in the slot of whoever takes any card at all.
    svg: `<path d="M1.8 4.8h20.4v14.8H1.8Z"/><path d="M2.6 5.8 12 13.6 21.4 5.8" fill="none" stroke="var(--cut)" stroke-width="2" stroke-linejoin="round"/>`,
    name: "Pay him off",
    title: "Pay him off",
    line: "Spend any card on him, and he does nothing this turn.",
  },
  undo: {
    family: "table",
    svg: `<path d="M8.2 6.8h7a5.6 5.6 0 0 1 0 11.2H8.4" ${S} stroke-width="2.8"/><path d="M3 6.8 9.2 1.8v10Z"/>`,
    name: "Undo",
    title: "Undo",
    line: "Take back your last action.",
    key: "Z",
  },
  link: {
    family: "card",
    svg: `<rect x="1.8" y="7.4" width="11.6" height="9.2" rx="4.6" ${S} stroke-width="2.6"/><rect x="10.6" y="7.4" width="11.6" height="9.2" rx="4.6" ${S} stroke-width="2.6"/>`,
    name: "Paired",
    title: "Paired",
    line: "It was drawn next to a card with the same symbol, and stays Paired while it is in your hand.",
  },
  // --- the five symbols and the wild, as the cards draw them (BRIEF 1.4)
  // --- the run screens (screen R4, 2026-12-05): a lead's facts, the days off, the Fence and the run bar, read by eye
  relic: {
    family: "run",
    // A medal on its ribbon, a star cut in it: what a relic is (the relics' frames are medallions, shields and badges).
    svg: `<path d="M5.6 1.6h4.8l3 6.2-3.2 2.4Z"/><path d="M18.4 1.6h-4.8l-1.3 2.7 1.7 3.6Z"/><circle cx="12" cy="15.4" r="7.2"/><path d="M12 10.9l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4Z" fill="var(--cut)"/>`,
    name: "A relic",
    title: "A relic",
    line: "",
  },
  sour: {
    family: "run",
    // A plant nobody looked after: left too long, the lead is worse. (A lemon was read as something it pays.)
    svg: `<path d="M6.6 16.8h11.2v2.5h-1.2L15.6 24H8.8L7.8 19.3H6.6Z"/><path d="M12.2 16.4V8.2C12.2 4.2 10.2 2 7.4 2 5 2 3.6 3.4 3.4 5.6" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3"/><path d="M3.4 5.2C5.5 5.3 6.9 6.9 6.9 9v4.6L4.8 11.9 3.4 14.5 2 11.9-.1 13.6V9C-.1 6.9 1.3 5.3 3.4 5.2Z"/><path d="M12.4 10.8c.6-3.4 2.8-5.2 5.6-5" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/><path d="M17.4 4.6c3.2.2 5.6 3.4 5.2 8.4-2.8-1-5.2-3.6-5.8-7.2Z"/>`,
    name: "Goes sour",
    title: "Goes sour",
    line: "After its last day it gets harder, with 2 fewer cards to choose from. It stays {days} more days.",
  },
  consequence: {
    family: "run",
    // A snowflake: it goes cold, and that comes back on you. Regression (a first half hour, 2026-12-24): a red warning triangle was read as "a dangerous fight".
    svg: `<path d="M12 1.6v20.8M9 3.4l3 3 3-3M9 20.6l3-3 3 3" ${S} stroke-width="2.4"/><g transform="rotate(60 12 12)"><path d="M12 1.6v20.8M9 3.4l3 3 3-3M9 20.6l3-3 3 3" ${S} stroke-width="2.4"/></g><g transform="rotate(120 12 12)"><path d="M12 1.6v20.8M9 3.4l3 3 3-3M9 20.6l3-3 3 3" ${S} stroke-width="2.4"/></g>`,
    name: "If it goes cold",
    title: "If it goes cold",
    line: "{says}",
  },
  upgrade: {
    family: "run",
    // A card with an arrow up cut through it.
    svg: `<rect x="4.6" y="2.2" width="14.8" height="19.6" rx="2"/><path d="M7.8 13.2 12 8.6l4.2 4.6M12 9.2v8.2" ${CUT(2.4)}/>`,
    name: "Upgrades",
    title: "Upgrade {n}",
    line: "Study upgrades {n} of your deck's cards.",
  },
  remove: {
    family: "run",
    // A card tipped over with a bar cut across it: one card out of the deck.
    svg: `<g transform="rotate(10 12 12)"><rect x="5" y="2.6" width="14" height="18.8" rx="1.8"/><path d="M8.4 12h7.2" ${CUT(2.6)}/></g>`,
    name: "Remove a card",
    title: "Remove a card",
    line: "Take one card out of your deck for good.",
  },
  // What a case's cards are paid as: three lying there, and as many taken up as you keep. Regression (a stranger, 2026-12-24): a
  // card with a spark and a 2 beside it was read as two cards made better, and it meant to take two.
  pickOne: {
    family: "run",
    svg: `<rect x="1" y="9" width="5.6" height="12.6" rx="1.1" ${S} stroke-width="1.5"/><rect x="17.4" y="9" width="5.6" height="12.6" rx="1.1" ${S} stroke-width="1.5"/><rect x="7.4" y="1.4" width="9.2" height="14.6" rx="1.4"/><path d="M12 6.1l-1.6 2.6 1.6 2.6 1.6-2.6Z" ${CUT(1.1)}/>`,
    name: "A card",
    title: "A card",
    line: "Pick a card for your deck.",
  },
  pickTwo: {
    family: "run",
    svg: `<rect x="17.4" y="8.6" width="5.6" height="13" rx="1.1" ${S} stroke-width="1.5"/><rect x=".6" y="2" width="7.2" height="13.4" rx="1.3"/><rect x="8.9" y="2" width="7.2" height="13.4" rx="1.3"/><path d="M4.2 6.1l-1.6 2.6 1.6 2.6 1.6-2.6Z" ${CUT(1.1)}/><path d="M12.5 6.1l-1.6 2.6 1.6 2.6 1.6-2.6Z" ${CUT(1.1)}/>`,
    name: "Two cards",
    title: "Two cards",
    line: "Pick 2 of the cards offered.",
  },
  copy: {
    family: "run",
    // The same card twice, side by side, never the plus an upgraded card wears. Regression (a first half hour, 2026-12-24): the photographer's second copy
    // of a card had a plus on its tag and was read as a card made better, for $100.
    svg: `<rect x="1.4" y="4.4" width="9.8" height="15.2" rx="1.5"/><rect x="12.8" y="4.4" width="9.8" height="15.2" rx="1.5"/><path d="M6.3 8.6 8.7 12l-2.4 3.4L3.9 12Z" ${CUT(1.2)}/><path d="M17.7 8.6 20.1 12l-2.4 3.4L15.3 12Z" ${CUT(1.2)}/>`,
    name: "A second copy",
    title: "A second copy",
    line: "One more of a card you have, just like it.",
  },
  closed: {
    family: "run",
    // A padlock: not today.
    svg: `<path d="M7.4 10.6V7.8a4.6 4.6 0 0 1 9.2 0v2.8" ${S} stroke-width="2.6"/><rect x="4.6" y="10.4" width="14.8" height="11" rx="1.6"/><circle cx="12" cy="15.4" r="1.6" fill="var(--cut)"/>`,
    name: "Closed today",
    title: "Closed today",
    line: "{why}",
  },
  dayOff: {
    family: "run",
    // A leaf of the calendar with a made bed on it: a day he does not go out.
    svg: `<path d="M3.2 3.6h17.6v17H3.2Z" ${S} stroke-width="2"/><path d="M2.2 2.2h19.6v5H2.2Z"/><path d="M6.6 10.4v7.8M6.6 15.6h10.8v2.6" ${S} stroke-width="1.8"/><path d="M9.6 11.6h5.2a2.6 2.6 0 0 1 2.6 2.6v.6H9.6Z"/>`,
    name: "Days off left",
    title: "{n} days off left",
    line: "Resting, studying and shopping take a whole day each. You can't take a day off two days running.",
  },
  casebook: {
    family: "run",
    // A case file with its band.
    svg: `<path d="M2.8 5.6c0-.9.7-1.6 1.6-1.6h5l2 2.4h8.2c.9 0 1.6.7 1.6 1.6v11.4c0 .9-.7 1.6-1.6 1.6H4.4c-.9 0-1.6-.7-1.6-1.6Z"/><path d="M2.8 10.4h18.4" ${CUT(1.6)}/>`,
    name: "Casebook",
    title: "Casebook",
    line: "What you have learned, and the open leads.",
  },
  log: {
    family: "run",
    // A typed sheet, its corner turned.
    svg: `<path d="M4.6 2.4h10.2l4.6 4.6v14.6H4.6Z"/><path d="M8 10h8M8 13.4h8M8 16.8h5.6" ${CUT(1.5)}/>`,
    name: "Log",
    title: "Log",
    line: "",
  },
  boot: { family: "symbol", svg: card("boot"), name: "Boot", title: "Boot", line: "Brute strength." },
  lens: { family: "symbol", svg: card("lens"), name: "Lens", title: "Lens", line: "Looking." },
  lips: { family: "symbol", svg: card("lips"), name: "Lips", title: "Lips", line: "Talking." },
  key: { family: "symbol", svg: card("key"), name: "Key", title: "Key", line: "Getting in." },
  book: { family: "symbol", svg: card("book"), name: "Book", title: "Book", line: "Knowing." },
  wild: { family: "symbol", svg: card("wild"), name: "Wild", title: "Wild", line: "Counts as any one symbol on a step. Nothing that counts different symbols counts it." },
  // --- a step's pips: one per symbol it asks (ui-v2 D9)
  pip: { family: "step", svg: `<circle cx="12" cy="12" r="7.4" ${S} stroke-width="2.8"/>`, name: "To place", title: "{placed} of {count}", line: "One dot for each symbol this step needs." },
  pipOn: { family: "step", svg: `<circle cx="12" cy="12" r="8.8"/>`, name: "Placed", title: "{placed} of {count}", line: "One dot for each symbol this step needs." },
  pipGhost: {
    family: "step",
    // 2026-12-04 (screen look 2, defect 4): the empty pip's ring with the disc coming into it; a dashed ring round a disc
    // read as a gear, four arcs as a gear, a sun or a lifebuoy, and a smaller disc alone as a placed pip.
    svg: `<circle cx="12" cy="12" r="7.6" ${S} stroke-width="2.6"/><circle cx="12" cy="12" r="3.6"/>`,
    name: "Placed if you end now",
    title: "+{n} if you end now",
    line: "Your spend slots put these here when you end your turn.",
  },
} as const satisfies Readonly<Record<string, SymbolDef>>;

export type SymbolName = keyof typeof SYMBOLS;

export const SYMBOL_NAMES = Object.keys(SYMBOLS) as SymbolName[];

/** The page of the game's wiki that says what a symbol stands for, its tooltip's way in; null for a control that needs none. */
export const SYMBOL_PAGE: { readonly [S in SymbolName]: string | null } = {
  fist: "t:attack", knife: "t:attack", club: "t:attack", hook: "t:attack", bite: "t:attack", bottle: "t:attack", gun: "t:attack", reach: "t:attack",
  flame: "t:scene", water: "t:scene", earth: "t:scene",
  shield: "t:block", exposed: "t:exposed", shaken: "t:shaken", bleeding: "t:bleeding", grit: "t:grit",
  drunk: "t:drunk", miss: "t:miss", sweep: "t:miss", dead: "t:dead-symbols", refused: "t:drink", pour: "t:drunk",
  arrive: "t:arrives", rises: "t:arrives", again: "t:wave", flee: "t:flee", junk: "t:junk", gift: "t:card-reward", pickOne: "t:card-reward", pickTwo: "t:card-reward",
  hesitate: "t:hesitate", cuff: "t:intent", hidden: "t:intent", clock: "t:intent", justIn: "t:just-in", goesFirst: "t:spend-limit",
  advance: "t:advance", rewrite: "t:rewrite", emptied: "t:step", swap: "t:on-fill", saw: "t:intent", hatchet: "t:intent", stove: "t:intent", mover: "t:intent", wheel: "t:optional-step", ko: "t:defeat", tick: "t:step", chevron: "t:beat", plus: "t:beat", or: "t:step",
  hat: "t:passed", folder: "t:case", rout: "t:passed", meter: "t:rival",
  coin: "t:gold", energy: "t:energy", tag: "t:relic", owed: "t:favor", clue: "t:flag", tip: "t:hot-tip", heart: "t:hp", loss: "t:incoming", maxHp: "t:hp", heal: "t:hp", first: "t:optional-step", next: "t:turn",
  deck: "t:draw-pile", discard: "t:discard-pile", window: "t:window", eye: "t:scry", exhaust: "t:exhaust", spend: "t:spend", moon: "t:spend", bribe: "t:stop-move", undo: "t:undo",
  link: "t:paired", relic: "t:relic", sour: "t:sours", consequence: "t:consequence",
  upgrade: "t:upgrade", remove: "t:removal", copy: "t:deck", closed: "t:off-duty", dayOff: "t:off-duty", casebook: "t:flag", log: null,
  boot: "t:boot", lens: "t:lens", lips: "t:lips", key: "t:key", book: "t:book", wild: "t:wild",
  pip: "t:step", pipOn: "t:step", pipGhost: "t:step",
};

/**
 * Where symbols stand side by side and are read against each other: no two in one slot may look alike at fight size
 * (e2e/symbols.spec.ts). A symbol in no two slots together with another is told apart by where it stands and the
 * colour of what it sits on (a pip on a step tile and a shield on a plate).
 */
export const SLOTS: { readonly [slot: string]: readonly SymbolName[] } = {
  /** An intent chip, its riders, a room chip, the tell, an on-fill tab. */
  intent: ["energy", "tag", "fist", "knife", "club", "hook", "bite", "bottle", "gun", "flame", "water", "earth", "reach", "hatchet", "shield", "exposed", "shaken", "bleeding", "grit", "arrive", "rises", "again", "flee", "junk", "gift", "pour", "hesitate", "cuff", "hidden", "clock", "justIn", "goesFirst", "advance", "rewrite", "emptied", "saw", "stove", "mover", "swap", "heal", "clue", "coin", "wild", "deck", "bribe"],
  /** A status row under a body, Augie's with the Drunk chip and its two marks. Block is not a status (rule 78): its shield stands at the bar's left. */
  status: ["exposed", "shaken", "bleeding", "grit", "drunk", "miss", "dead"],
  /** A step tile, its on-fill tab and the band's joins. */
  tile: ["tag", "boot", "lens", "lips", "key", "book", "wild", "ko", "tick", "or", "plus", "chevron", "hat", "folder", "rout", "meter", "coin", "clue", "tip", "arrive", "again", "flee", "swap", "rewrite", "emptied", "heal", "first", "deck", "owed", "wheel", "mover", "maxHp", "upgrade", "remove", "copy", "pickOne", "pickTwo", "relic", "exposed", "shaken", "hesitate"],
  /** Your health: what you have, what goes of it, what comes back, room for more, and the shield when all of it is stopped. */
  health: ["heart", "loss", "heal", "maxHp", "shield"],
  /** A card's face and its symbol band; the refused glass replaces the Drunk chip at ten, so it shows on drink cards, never beside it. */
  card: ["boot", "lens", "lips", "key", "book", "wild", "link", "miss", "sweep", "dead", "refused"],
  /** The table: the piles, the spend slots (an opened one's plus), what a spend holds (the chevron) or adds (the wild), a Both card's link, undo. */
  table: ["deck", "discard", "window", "exhaust", "spend", "goesFirst", "moon", "undo", "next", "first", "plus", "chevron", "link", "wild"],
  /** The words of the wiki that are looked up beside each other and stand nowhere on the table. */
  words: ["eye", "discard", "exhaust"],
  /** A step's pips. */
  pips: ["pip", "pipOn", "pipGhost"],
  /** A lead's card on the board: its hint, what it pays, what going cold does, a lead to the same case, one pushed off tomorrow (its last day is a leaf of the calendar with its number). */
  lead: ["boot", "lens", "lips", "key", "book", "coin", "pickOne", "pickTwo", "relic", "sour", "consequence", "link", "flee", "tip"],
  /** The days off: what each gives and a closed one; the calendar's past days; and the days off left. */
  duty: ["heal", "upgrade", "coin", "closed", "dayOff", "tick"],
  /** The run bar and the summary: HP, gold, the deck, the Casebook, the Log, a relic, a case's cost in HP. */
  run: ["heart", "coin", "deck", "casebook", "log", "relic", "remove", "copy", "tick"],
};

/** The weapon each hit is drawn with (ui-v2 D2): one meaning, the room's two apart. */
export const HOW_SYMBOL: { readonly [H in HowDone]: SymbolName } = { fist: "fist", knife: "knife", club: "club", hook: "hook", bite: "bite", bottle: "bottle", gun: "gun", flame: "flame", water: "water",
  // Acts 2 and 3: their own glyphs (notes/acts-client-asks.md item 5).
  earth: "earth", reach: "reach", hatchet: "hatchet" };

/** What a move or a step tells a fight's own rule (mechanics case/rooms), by the word it says it with. */
const MECH_SYMBOL: { readonly [ev: string]: SymbolName } = { sway: "saw", pot: "coin", bought: "coin", slow: "spend", crash: "wheel", hatchet: "hatchet", burn: "stove", carry: "mover", back: "mover", habit: "deck", boxed: "deck", stake: "fist", settled: "shield", turns: "fist" };

/** What is taken away, a thing or a card of yours: its number is a loss. */
const TAKEN: readonly string[] = ["carry", "habit", "boxed"];

/** The number beside it where that is no gain (`+n`): none where there is nothing to count, what you may spend next turn, what somebody else is hit for, one card burned, a thing carried out, a card of yours taken. */
export const mechNumber = (ev: string, n: number): string | null => (ev === "settled" ? null : ev === "slow" ? "1" : ev === "hatchet" || ev === "turns" ? String(n) : ev === "burn" ? (n > 1 ? String(n) : null) : TAKEN.includes(ev) ? (n === 0 ? "0" : `\u2212${n}`) : `+${n}`);

/** What of it is against you, so its sign is red: a card of yours taken, a red that costs you more. */
export const mechHarms = (ev: string): boolean => ev === "habit" || ev === "boxed" || ev === "stake";

export const STATUS_SYMBOL: { readonly [S in StatusId]: SymbolName } = { exposed: "exposed", shaken: "shaken", bleeding: "bleeding", grit: "grit" };

export const CARD_SYMBOL: { readonly [S in CardSymbol]: SymbolName } = { boot: "boot", lens: "lens", lips: "lips", key: "key", book: "book", wild: "wild" };

/** So many cards to keep of those offered, as a sign, and the number where no sign shows as many. */
export const pickSign = (n: number): { readonly sym: SymbolName; readonly n: string | null } => ({ sym: n === 1 ? "pickOne" : "pickTwo", n: n > 2 ? `${n}` : null });

/**
 * What a reward is drawn as and its number, null where it is one thing: the same picture on a step's tab, after the
 * optional step, on a move and in what a case pays (run/parts.tsx `Given`).
 * Regression (2026-12-24): everything but gold and a favor was the clipboard of the casebook, so the Night Exchange's
 * four different pays looked alike under its steps.
 */
export function grantMark(g: RewardGrant): { readonly sym: SymbolName; readonly n: string | null } {
  const many = (n: number): string | null => (n === 1 ? null : `${n}`);
  switch (g.grant) {
    case "gold":
      return { sym: "coin", n: `${g.amount}` };
    case "maxHp":
      return { sym: "maxHp", n: `+${g.amount}` };
    case "deck":
      return { sym: g.does === "upgrade" ? "upgrade" : g.does === "remove" ? "remove" : "copy", n: many(g.n) };
    case "upgraded":
      return { sym: "upgrade", n: many(g.n) };
    case "more":
      return g.of === "picks" ? pickSign(1 + g.n) : { sym: "relic", n: `+${g.n}` };
    case "card":
      return pickSign(1);
    case "favor":
      return { sym: "owed", n: null };
    case "rest":
      return { sym: "heal", n: null };
    case "nextLead":
      return { sym: "tip", n: null };
    case "exhibit":
      return { sym: "clue", n: null };
    case "relic":
    case "namedRelic":
    case "relicOf":
    case "oneOf":
    case "piece":
      return { sym: "relic", n: null };
  }
}

/** The symbol each part of an intent or an on-fill tab is drawn with (core parts.ts `PartView`); a hit with no `how` is test content's, drawn as a fist. */
export function partSymbol(p: PartView): SymbolName {
  switch (p.part) {
    case "hit":
      return p.how === null ? "fist" : HOW_SYMBOL[p.how];
    case "block":
      return "shield";
    case "status":
      return STATUS_SYMBOL[p.status];
    case "arrives":
      return p.himself === true ? "rises" : "arrive";
    case "call":
      return "arrive";
    case "flees":
      return "flee";
    case "getOut":
      return p.paid ? "coin" : "flee";
    case "cuff":
      return "cuff";
    case "energy":
      return "energy";
    case "tag":
    case "untag":
      return "tag";
    case "trade":
      return "swap";
    case "giveBack":
    case "plays":
      return "deck";
    case "junk":
      return "junk";
    case "card":
      return "gift";
    case "drinks":
      return "pour";
    case "advance":
      return "advance";
    case "fill":
      return "wild";
    // Rule 60 (Her Mark 4b, K5): the water a Scene raises hurts the kinds it names, drawn as the water's hit; a drain
    // takes boxes off the red track, drawn as its advance with a minus.
    case "harm":
      return p.how === undefined ? "water" : HOW_SYMBOL[p.how];
    case "hesitate":
      return "hesitate";
    case "drain":
      return "advance";
    case "rewrite":
      return p.upTo === undefined ? "rewrite" : "emptied";
    case "swap":
      return "swap";
    case "flag":
      return "clue";
    case "reward":
      return grantMark(p.grant).sym;
    case "tip":
      return p.gold === null ? "tip" : "coin";
    case "heal":
    case "mend":
      return "heal";
    case "mech":
      return MECH_SYMBOL[p.ev] ?? "clue";
  }
}

/** A symbol's tooltip title and line with its names filled, and its page; a name the template uses and `values` lacks throws. */
export function words(name: SymbolName, values: Readonly<Record<string, string | number>> = {}): { readonly title: string; readonly line: string; readonly page: string | null; readonly key?: string } {
  const fill = (t: string): string =>
    t.replace(/\{(\w+)\}/g, (_, k: string) => {
      const v = values[k];
      if (v === undefined) throw new Error(`symbol ${name}'s words need {${k}}`);
      return String(v);
    });
  const d: SymbolDef = SYMBOLS[name];
  return { title: fill(d.title), line: fill(d.line), page: SYMBOL_PAGE[name], ...(d.key === undefined ? {} : { key: d.key }) };
}

/** The names each template asks for, so a test can fill every one. */
export function slots(name: SymbolName): readonly string[] {
  const d: SymbolDef = SYMBOLS[name];
  return [...new Set([...`${d.title} ${d.line}`.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!))];
}

/**
 * The sizes a symbol is drawn at (ui-v2 section 4, at 1440 by 900; scaled by `u = max(0.8, min(W/1440, H/900))`
 * elsewhere, section 8): in an intent chip, a status chip, a step tile, on a card, and large for the sheet and label mode.
 */
export const SYMBOL_PX = { intent: 28, status: 19, tile: 22, card: 17, large: 52 } as const;
