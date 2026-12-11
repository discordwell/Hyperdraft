// The portrait busts drawn in code until their art exists (SPEC §10): head and
// shoulders on a paper card, facing screen-right, each person told apart by
// the hat, hair or prop the story gives them (story §7, §8). Packet A: ink and
// paper, and the act's spot only on the one small thing that carries it.

import type { Inks, Pt } from "./ink.ts";
import { circle, cut, ellipse, inksFor, line, path, poly, rect, svgDoc } from "./ink.ts";
import type { Hat } from "./figures.ts";
import { hat, head } from "./figures.ts";
import type { ALT_FIGURES, FIGURES, PersonId, SpeakerId } from "./cast.ts";

type Hair = "short" | "hacked" | "bun" | "waves" | "bald" | "slick" | "silver";

type Bust = {
  readonly hat: Hat | null;
  readonly hair: Hair;
  /** Shoulder half-width, so a thick neck or a narrow man reads. */
  readonly shoulders: number;
  readonly collar: "coat" | "suit" | "dress" | "uniform" | "apron" | "rags";
  readonly extra: (k: Inks, c: Pt, r: number) => string;
  readonly specs?: boolean;
  readonly beard?: boolean;
};

const none = (): string => "";

/** One entry per person (cast.ts PEOPLE and SPEAKERS), from the story's description. */
const BUSTS: { readonly [P in PersonId | SpeakerId]: Bust } = {
  // Broken nose, gray stubble, a crushed fedora, an overcoat a size too big.
  augie: { hat: "crushed", hair: "short", shoulders: 46, collar: "coat", extra: (k, [x, y], r) => line([[x + r * 0.2, y + r * 0.9], [x + r * 0.9, y + r * 0.7]], 2, k.ink) },
  // Small, self-hacked red hair, a boy's tweed coat; a cigarette tin of lockpicks.
  dot: { hat: null, hair: "hacked", shoulders: 34, collar: "coat", extra: (k, [x, y]) => rect(x + 18, y + 34, 22, 14, k.spot, ` stroke="${k.ink}" stroke-width="2"`) },
  // A man's cardigan; the knotted handkerchief.
  ida: { hat: null, hair: "bun", shoulders: 38, collar: "dress", extra: (k, [x, y]) => poly([[x + 14, y + 40], [x + 34, y + 34], [x + 30, y + 50]], k.spot, ` stroke="${k.ink}" stroke-width="1.6"`) },
  // Eyepatch, army greatcoat; yellow chalk behind his ear.
  tuesday: { hat: "shapeless", hair: "short", shoulders: 44, collar: "rags", beard: true, extra: (k, [x, y], r) => line([[x - r * 0.1, y - r * 0.15], [x + r * 1.0, y - r * 0.05]], 2.4, k.ink) + ellipse([x + r * 0.62, y - r * 0.06], r * 0.2, r * 0.16, k.ink) + line([[x - r * 0.3, y - r * 0.6], [x - r * 0.1, y + r * 0.1]], 3, k.spot) },
  // Narrow, gray suit, rimless spectacles; a fountain pen.
  strand: { hat: null, hair: "slick", shoulders: 34, collar: "suit", specs: true, extra: (k, [x, y]) => line([[x + 24, y + 34], [x + 27, y + 54]], 3, k.spot) },
  // Marcel waves, green beaded dress; a bar towel on one shoulder.
  rosa: { hat: null, hair: "waves", shoulders: 36, collar: "dress", extra: (k, [x, y]) => poly([[x - 36, y + 30], [x - 18, y + 27], [x - 15, y + 56], [x - 32, y + 58]], k.paper, ` stroke="${k.ink}" stroke-width="2"`) },
  // Round, a rubber apron; a flask he calls formaldehyde.
  doc: { hat: null, hair: "bald", shoulders: 48, collar: "apron", specs: true, extra: (k, [x, y]) => rect(x + 22, y + 36, 14, 20, k.ink, ` stroke="${k.paper}" stroke-width="1.6"`) },
  // Thick neck, tight uniform, gold tooth; an envelope half out of his pocket.
  benny: { hat: "peaked", hair: "short", shoulders: 50, collar: "uniform", extra: (k, [x, y], r) => circle([x + r * 0.95, y + r * 0.6], 2.4, k.spot) + rect(x - 32, y + 40, 20, 12, k.paper, ` stroke="${k.ink}" stroke-width="1.4"`) },
  // Silver hair, perfect teeth; the sash and a white carnation.
  hale: { hat: null, hair: "silver", shoulders: 42, collar: "suit", extra: (k, [x, y]) => line([[x - 36, y + 30], [x + 30, y + 62]], 9, k.spot) + circle([x + 22, y + 36], 6, k.paper, ` stroke="${k.ink}" stroke-width="1.4"`) },
  // A witness who saw Dot run.
  june: { hat: "cloche", hair: "short", shoulders: 34, collar: "dress", extra: (k, [x, y]) => circle([x - 8, y + 38], 3, k.spot) },
  // A Mack: pinstripes and pomade.
  leon: { hat: null, hair: "slick", shoulders: 40, collar: "suit", extra: (k, [x, y]) => [-20, -8, 4, 16].map((d) => cut([[x + d, y + 32], [x + d - 2, y + 60]], k, 1.2)).join("") + rect(x + 18, y + 34, 6, 8, k.spot) },
  // Boards at 112 Tar Street; the last friend of Dot's.
  lottie: { hat: null, hair: "bun", shoulders: 32, collar: "dress", extra: (k, [x, y]) => ellipse([x + 4, y + 34], 8, 4, k.spot) },
  // A bantamweight with a glass jaw, nineteen.
  stanley: { hat: "newsboy", hair: "short", shoulders: 40, collar: "rags", extra: (k, [x, y], r) => line([[x + r * 0.4, y + r * 0.75], [x + r * 0.95, y + r * 0.5]], 2, k.spot) },
  // Pawnbroker since 1903.
  sorkin: { hat: null, hair: "bald", shoulders: 36, collar: "suit", specs: true, beard: true, extra: (k, [x, y]) => rect(x + 16, y + 36, 16, 20, k.paper, ` stroke="${k.ink}" stroke-width="1.4"`) + line([[x + 18, y + 42], [x + 30, y + 42]], 1.6, k.spot) },
  // The Ashworths' maid.
  bridget: { hat: null, hair: "bun", shoulders: 32, collar: "dress", extra: (k, [x, y], r) => path(`M${x - r} ${y - r * 0.7} Q ${x} ${y - r * 1.5} ${x + r} ${y - r * 0.7} L ${x + r * 0.8} ${y - r * 0.5} L ${x - r * 0.8} ${y - r * 0.5} Z`, k.paper, ` stroke="${k.ink}" stroke-width="1.6"`) + poly([[x - 20, y + 32], [x + 20, y + 32], [x + 14, y + 58], [x - 14, y + 58]], k.paper) },
  // A Goon: flat cap.
  haller: { hat: "flat", hair: "short", shoulders: 50, collar: "coat", extra: (k, [x, y]) => rect(x - 12, y + 30, 5, 28, k.spot) },
  // The landlady: a hair net, an apron, a ring of keys at her collar.
  landlady: { hat: null, hair: "bun", shoulders: 44, collar: "apron", extra: (k, [x, y]) => circle([x - 16, y + 40], 6, "none", ` stroke="${k.spot}" stroke-width="2.4"`) },
  // The drifter: a cap, stubble, a wet greatcoat.
  drifter: { hat: "watch", hair: "short", shoulders: 42, collar: "rags", beard: true, extra: none },
  // The desk sergeant: a peaked cap, a walrus moustache, a pencil at his ear.
  desk_sergeant: { hat: "peaked", hair: "silver", shoulders: 48, collar: "uniform", extra: (k, [x, y], r) => line([[x - r * 1.1, y - r * 0.2], [x - r * 1.4, y + r * 0.8]], 2.4, k.spot) },
  // The housekeeper: an iron-grey bun, a high collar, keys.
  housekeeper: { hat: null, hair: "bun", shoulders: 34, collar: "suit", extra: (k, [x, y]) => rect(x - 6, y + 30, 12, 6, k.paper) + circle([x + 20, y + 44], 4, k.spot) },
  // The brakeman: a hickory cap, an oily jacket.
  brakeman: { hat: "flat", hair: "short", shoulders: 44, collar: "coat", extra: (k, [x, y]) => [-24, -12, 0, 12, 24].map((d) => cut([[x + d, y - 22], [x + d + 2, y - 16]], k, 1.2)).join("") },
  // The super: bald, an undershirt and braces.
  super: { hat: null, hair: "bald", shoulders: 46, collar: "dress", extra: (k, [x, y]) => line([[x - 18, y + 30], [x - 14, y + 60]], 4, k.spot) + line([[x + 18, y + 30], [x + 14, y + 60]], 4, k.spot) },
  // The motorman: a grey cap and uniform, a changer strap.
  motorman: { hat: "peaked", hair: "short", shoulders: 42, collar: "uniform", extra: (k, [x, y]) => line([[x - 34, y + 30], [x + 26, y + 62]], 4, k.ink) + rect(x + 18, y + 52, 14, 10, k.spot) },
  // Act 2's union chairman: grey, a gavel's handle at his shoulder.
  chairman: { hat: null, hair: "silver", shoulders: 44, collar: "suit", specs: true, extra: (k, [x, y]) => rect(x + 20, y + 30, 6, 26, k.spot) },
  // Act 2's shift boss: a hard hat, a lamp on it.
  shift_boss: { hat: "watch", hair: "short", shoulders: 50, collar: "rags", extra: (k, [x, y], r) => circle([x + r * 0.2, y - r * 1.1], 4, k.spot) },
  // Emil Ostrow, the tunnel inspector: thin, a bow tie.
  ostrow: { hat: "fedora", hair: "slick", shoulders: 32, collar: "suit", extra: (k, [x, y]) => poly([[x - 8, y + 30], [x + 8, y + 36], [x - 8, y + 36], [x + 8, y + 30]], k.spot) },
  // Harlan Dunne (Her Mark 4b): broad, a walrus moustache, a green suit and a watch chain. A stand-in: no bust is painted
  // (`bust/dunne`, for the art run), and his face beside his line is cut from his figure where it is painted (Face.tsx).
  dunne: { hat: null, hair: "silver", shoulders: 52, collar: "suit", beard: true, extra: (k, [x, y]) => path(`M${x - 30} ${y + 44} q 14 10 28 0`, "none", ` stroke="${k.spot}" stroke-width="2.4"`) },
  // Alderman Ashworth at the Ball (Her Mark 4c, C8): silver hair, a white tie, a dove-grey glove at his lapel. A
  // stand-in: no bust is painted (`bust/ashworth`, for the art run); his face beside his two lines at the lectern is cut
  // from his lectern figure (Face.tsx, heads.ts PERSON_FACE_FIGURE; Her Mark 4d, item 1).
  ashworth: { hat: null, hair: "slick", shoulders: 40, collar: "suit", extra: (k, [x, y]) => poly([[x - 7, y + 28], [x + 7, y + 34], [x - 7, y + 34], [x + 7, y + 28]], k.paper) + rect(x + 16, y + 38, 12, 8, k.spot) },
};

function hairOf(kind: Hair, c: Pt, r: number, k: Inks): string {
  const [x, y] = c;
  switch (kind) {
    case "hacked":
      return path(`M${x - r * 1.1} ${y + r * 0.2} L ${x - r * 1.2} ${y - r * 0.6} L ${x - r * 0.6} ${y - r * 1.25} L ${x} ${y - r * 1.05} L ${x + r * 0.5} ${y - r * 1.3} L ${x + r * 1.15} ${y - r * 0.5} L ${x + r * 0.7} ${y - r * 0.55} L ${x + r * 0.3} ${y - r * 0.3} L ${x - r * 0.4} ${y - r * 0.4} L ${x - r * 0.7} ${y + r * 0.4} Z`, k.ink);
    case "bun":
      return circle([x - r * 0.9, y - r * 0.6], r * 0.45, k.ink) + path(`M${x - r * 1.05} ${y + r * 0.1} C ${x - r * 1.2} ${y - r * 1.3} ${x + r * 1.1} ${y - r * 1.4} ${x + r * 1.0} ${y - r * 0.4} L ${x + r * 0.3} ${y - r * 0.35} Z`, k.ink);
    case "waves":
      return path(`M${x - r * 1.15} ${y + r * 0.6} C ${x - r * 1.5} ${y - r * 1.4} ${x + r * 1.3} ${y - r * 1.6} ${x + r * 1.05} ${y - r * 0.35} Q ${x + r * 0.5} ${y - r * 0.6} ${x + r * 0.2} ${y - r * 0.2} Q ${x - r * 0.3} ${y + r * 0.2} ${x - r * 0.6} ${y + r * 0.9} Z`, k.ink) + [0.2, 0.55, 0.9].map((t) => path(`M${x - r * 1.0} ${y - r * (1.2 - t)} q ${r * 0.4} ${-r * 0.3} ${r * 0.8} 0 t ${r * 0.8} 0`, "none", ` stroke="${k.paper}" stroke-width="1.4"`)).join("");
    case "silver":
      return path(`M${x - r * 1.05} ${y + r * 0.1} C ${x - r * 1.2} ${y - r * 1.45} ${x + r * 1.0} ${y - r * 1.5} ${x + r * 1.0} ${y - r * 0.45} L ${x + r * 0.2} ${y - r * 0.55} Z`, k.paper, ` stroke="${k.ink}" stroke-width="2"`);
    case "slick":
      return hat("slick", c, r, 1, k);
    case "short":
      return path(`M${x - r * 1.0} ${y + r * 0.1} C ${x - r * 1.1} ${y - r * 1.25} ${x + r * 0.9} ${y - r * 1.3} ${x + r * 0.95} ${y - r * 0.5} L ${x + r * 0.2} ${y - r * 0.45} Z`, k.ink);
    case "bald":
      return path(`M${x - r * 0.4} ${y - r * 0.85} q ${r * 0.5} ${-r * 0.2} ${r} 0`, "none", ` stroke="${k.paper}" stroke-width="2"`);
  }
}

function collarOf(kind: Bust["collar"], x: number, w: number, k: Inks): string {
  const top = 74;
  const body = path(`M${x - w} 120 Q ${x - w} ${top} ${x - 12} ${top - 4} L ${x + 12} ${top - 4} Q ${x + w} ${top} ${x + w} 120 Z`, k.ink);
  switch (kind) {
    case "coat":
      return body + poly([[x - 14, top - 6], [x - 4, top + 26], [x - 22, top + 10]], k.ink, ` stroke="${k.paper}" stroke-width="1.6"`) + poly([[x + 14, top - 6], [x + 4, top + 26], [x + 22, top + 10]], k.ink, ` stroke="${k.paper}" stroke-width="1.6"`);
    case "suit":
      return body + poly([[x - 8, top - 4], [x + 8, top - 4], [x, top + 30]], k.paper) + line([[x, top - 2], [x, top + 24]], 3, k.ink);
    case "dress":
      return body + path(`M${x - 12} ${top - 4} Q ${x} ${top + 14} ${x + 12} ${top - 4}`, k.paper);
    case "uniform":
      return body + [0, 14, 28].map((d) => circle([x, top + 8 + d], 2.2, k.paper)).join("") + cut([[x - w + 6, top + 8], [x - w + 18, top + 6]], k, 2) + cut([[x + w - 6, top + 8], [x + w - 18, top + 6]], k, 2);
    case "apron":
      return body + rect(x - 18, top + 4, 36, 50, k.paper, ` stroke="${k.ink}" stroke-width="1.6"`) + line([[x - 18, top + 4], [x - 10, top - 6]], 2, k.paper) + line([[x + 18, top + 4], [x + 10, top - 6]], 2, k.paper);
    case "rags":
      return body + cut([[x - 20, top + 6], [x - 12, top + 30]], k) + cut([[x + 22, top + 4], [x + 16, top + 34]], k) + cut([[x - 2, top + 12], [x + 6, top + 40]], k);
  }
}

/** A person's bust, as SVG text, in the act's spot. Unknown names fall back to Augie's build. */
export function personBustSvg(person: string, act: number): string {
  const b = BUSTS[person as PersonId | SpeakerId] ?? BUSTS.augie;
  const k = inksFor(act);
  const c: Pt = [50, 44];
  const r = 18;
  return svgDoc(
    100,
    100,
    [
      rect(0, 0, 100, 100, k.paper),
      collarOf(b.collar, 50, b.shoulders, k),
      rect(44, 56, 12, 16, k.ink),
      head(c, r, 1, k, { beard: b.beard === true, specs: b.specs === true }),
      hairOf(b.hair, c, r, k),
      b.hat === null ? "" : hat(b.hat, c, r, 1, k),
      b.extra(k, c, r),
    ].join(""),
  );
}

/**
 * How each bystander's full figure is drawn until its art exists (rule 184; tools/art/people.ts): the bust whose head
 * it wears (the landlady has none, so she wears Ida's build with a hair net), and what the body wears. Drawn facing
 * screen-right; a figure that faces left is drawn mirrored here, as code drawings are (nothing painted is mirrored).
 */
const FIGURE_LOOK: { readonly [P in (typeof FIGURES)[number] | (typeof ALT_FIGURES)[number]]: { readonly bust: PersonId | SpeakerId; readonly dress: "dress" | "coat"; readonly apron: boolean; readonly seated: boolean; readonly stout: number } } = {
  bridget: { bust: "bridget", dress: "dress", apron: true, seated: false, stout: 1 },
  landlady: { bust: "ida", dress: "dress", apron: true, seated: false, stout: 1.3 },
  lottie: { bust: "lottie", dress: "dress", apron: false, seated: false, stout: 0.95 },
  june: { bust: "june", dress: "coat", apron: false, seated: true, stout: 1 },
  tuesday: { bust: "tuesday", dress: "coat", apron: false, seated: false, stout: 1.15 },
  sorkin: { bust: "sorkin", dress: "coat", apron: true, seated: false, stout: 1.05 },
  drifter: { bust: "tuesday", dress: "coat", apron: false, seated: false, stout: 1 },
  driver: { bust: "benny", dress: "coat", apron: false, seated: false, stout: 1.1 },
  dot: { bust: "dot", dress: "coat", apron: false, seated: false, stout: 0.85 },
  rosa: { bust: "rosa", dress: "dress", apron: false, seated: false, stout: 1 },
  inspector: { bust: "ostrow", dress: "coat", apron: false, seated: false, stout: 0.9 },
  men_in_the_forms: { bust: "shift_boss", dress: "coat", apron: false, seated: false, stout: 1.4 },
  hale: { bust: "hale", dress: "coat", apron: false, seated: false, stout: 1.05 },
  foreman: { bust: "brakeman", dress: "coat", apron: true, seated: false, stout: 1.1 },
  // Act 2's (Her Mark 4b): each told apart by its bust and build until its figure is drawn from its painting.
  strand: { bust: "strand", dress: "coat", apron: false, seated: false, stout: 0.92 },
  nell: { bust: "ida", dress: "coat", apron: false, seated: false, stout: 0.97 },
  dunne: { bust: "dunne", dress: "coat", apron: false, seated: false, stout: 1.3 },
  strikers: { bust: "shift_boss", dress: "coat", apron: false, seated: false, stout: 1.6 },
  company_guard: { bust: "desk_sergeant", dress: "coat", apron: false, seated: false, stout: 1.12 },
  coffee_wagon: { bust: "super", dress: "coat", apron: true, seated: true, stout: 1.5 },
  chairman_seated: { bust: "chairman", dress: "coat", apron: false, seated: true, stout: 1.2 },
  dot_clerk: { bust: "dot", dress: "coat", apron: false, seated: true, stout: 0.85 },
  old_miner: { bust: "shift_boss", dress: "coat", apron: false, seated: false, stout: 1.18 },
  // The old miner's own figure is his painting's (cast.ts FIGURE_FILE), drawn as that painting is until it is synced.
  old_sandhog: { bust: "shift_boss", dress: "coat", apron: false, seated: false, stout: 1.18 },
  // Dot behind the Ragman's bars, his wire and in the last pigeon loft, one painting for each boss form (W13).
  dot_vault: { bust: "dot", dress: "dress", apron: false, seated: false, stout: 0.9 },
  dot_cage: { bust: "dot", dress: "dress", apron: false, seated: false, stout: 0.9 },
  dot_loft: { bust: "dot", dress: "dress", apron: false, seated: false, stout: 0.9 },
  landlady_word: { bust: "ida", dress: "dress", apron: true, seated: false, stout: 1.3 },
  // Act 3's (Her Mark 4c, W13): each told apart by its bust and build until its painting is synced.
  ashworth_lectern: { bust: "hale", dress: "coat", apron: false, seated: false, stout: 1.14 },
  hale_crepe: { bust: "hale", dress: "coat", apron: false, seated: true, stout: 1.07 },
  laundry_driver: { bust: "benny", dress: "coat", apron: true, seated: false, stout: 1.08 },
  marked_man: { bust: "drifter", dress: "coat", apron: false, seated: false, stout: 0.96 },
  black_candle: { bust: "super", dress: "dress", apron: false, seated: true, stout: 0.6 },
  dot_ledgers: { bust: "dot", dress: "dress", apron: false, seated: true, stout: 0.88 },
};

/** A bystander's full figure, as SVG text, in the act's spot: a still body, arms in, no stance a fighter would take. */
export function personFigureSvg(person: (typeof FIGURES)[number] | (typeof ALT_FIGURES)[number], facing: "left" | "right", act: number): string {
  const look = FIGURE_LOOK[person];
  const b = BUSTS[look.bust];
  const k = inksFor(act);
  const c: Pt = [50, 30];
  const r = 11;
  const hem = look.seated ? 150 : 186;
  const body = [
    look.seated ? rect(18, 150, 64, 10, k.ink) + rect(22, 160, 6, 40, k.ink) + rect(72, 160, 6, 40, k.ink) : "",
    // Legs: two plain posts to the floor line, feet together.
    rect(40, hem - 4, 7, 200 - hem + 4, k.ink),
    rect(53, hem - 4, 7, 200 - hem + 4, k.ink),
    // The body: a coat or a dress from the shoulders to the hem, the arms folded in against it; a stout build is wider.
    `<g transform="translate(50 0) scale(${look.stout} 1) translate(-50 0)">`,
    poly(look.dress === "coat" ? [[32, 46], [68, 46], [76, hem], [24, hem]] : [[36, 46], [64, 46], [78, hem], [22, hem]], k.ink),
    look.apron ? poly([[40, 70], [60, 70], [64, hem - 8], [36, hem - 8]], k.paper, ` stroke="${k.ink}" stroke-width="1.6"`) : "",
    poly([[34, 50], [42, 50], [52, 92], [46, 96]], k.ink, ` stroke="${k.paper}" stroke-width="1.4"`),
    poly([[66, 50], [58, 50], [50, 92], [56, 96]], k.ink, ` stroke="${k.paper}" stroke-width="1.4"`),
    "</g>",
    rect(45, 38, 10, 10, k.ink),
    head(c, r, 1, k, { beard: b.beard === true, specs: b.specs === true }),
    hairOf(b.hair, c, r, k),
    b.hat === null ? "" : hat(b.hat, c, r, 1, k),
  ].join("");
  return svgDoc(100, 200, facing === "left" ? `<g transform="translate(100 0) scale(-1 1)">${body}</g>` : body);
}
