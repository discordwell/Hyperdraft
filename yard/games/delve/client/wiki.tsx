// What delve gives the shell's in-game wiki (packages/shell/src/game.ts `WikiParts`, `upgradesOf`, `TutorialStep`; the
// YARD kit's design 2.2 and 2.5, GRAMMAR.md): its cards' faces as its own pages draw them (`cardFace`, and each card's
// faces a tier up, `upgradesOf`), their pictures for the built wiki (`cardPicture`), the fight as a refused action's Why
// sends it (`why`), the first fight's guide (`tutorial`). The page each of its own things opens is things.tsx's.

import type { CardDef, Observation } from "../../../packages/core/src/index.ts";
import { tierMark } from "../../../packages/core/src/index.ts";
import type { CardFace, TutorialSeen, TutorialStep, WhyState } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import { raisesFrom } from "../mechanics/course/forge.ts";
import { faceTiers } from "../mechanics/course/keepsakes.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { cardText } from "../mechanics/course/words.ts";
import { keptData } from "../mechanics/course/keepsakes.ts";
import { look } from "./art.tsx";
import { hintNow, hintsAfter } from "./hints.tsx";
import { sayFor } from "./phone/words.tsx";
import type { HintId, Model, Shape } from "./shape.tsx";
import { CONTROL } from "./shape.tsx";
import { pinnedOf } from "./skin.tsx";
import { pictured } from "./skin/still.ts";
import { TAKES } from "./skin/takes.ts";
import type { Raster } from "./skin/voxels.ts";
import { wordsNow } from "./face-words.ts";
import { encounterOf, pageObs, playedGame, windowGlyph } from "./table.tsx";

type Game = typeof game;
const defOf = (g: Game, id: string): CardDef | undefined => (g.content.cards as Readonly<Record<string, CardDef | undefined>>)[id];

/**
 * A card of the pack at `tier` as an offer draws it (table.tsx `faceOf`, with nothing laid and no fight): its line of
 * glyphs at the tier it fires at under the keepsakes `held`, its width its only cost.
 */
function packFace(g: Game, def: CardDef, tier: number, held: readonly string[]): CardFace {
  const printed = cardData(g, def.id);
  const data = printed === null ? null : keptData(held, printed, def.id);
  const t = courseTuning(g);
  const shown = tier + (data === null ? 0 : faceTiers(held, def.id, data));
  const words = data === null ? null : wordsNow({ name: def.name, data, tier: shown, t, own: tier, rise: 0, counted: undefined, dealt: undefined, guards: undefined, dug: 0 });
  return { uid: 0, id: def.id, tier, title: def.name, plus: tierMark(g, def, tier).plus, ...(words === null ? { first: "", text: cardText(g, def, tier) ?? "" } : { first: words.first, text: words.rest.join("\n") }), kind: def.type, rarity: def.rarity, art: look.cardArt(def.id), glyph: windowGlyph(data), cost: null, upgraded: false, ...(data === null ? {} : { pinned: pinnedOf(shown) }) };
}

/** A card's face by its pack id at the starter's tier, as an offer draws it: the wiki's page `c:<id>`. */
export function cardFace(id: string): CardFace | null {
  const def = defOf(game, id);
  return def === undefined ? null : packFace(game, def, game.content.tuning.starterTier ?? 0, []);
}

/** The same at a tier of its own, by the page of the last fight's packs (king-page.tsx) and where a sentence says its metal (named.tsx), as the keepsakes `held` leave it. */
export function cardFaceAt(id: string, tier: number, held: readonly string[] = []): CardFace | null {
  const def = defOf(game, id);
  return def === undefined ? null : packFace(game, def, tier, held);
}

/** A card's picture as its face wears it (skin/still.ts), for the wiki's pages; null for one with none yet, which shows its sign there too. */
export function cardPicture(id: string, w: number, h: number): Raster | null {
  if (TAKES[id] === undefined) return null;
  for (const parts = pictured(id, w, h);;) {
    const next = parts.next();
    if (next.done) return next.value;
  }
}

/**
 * The faces the forge makes of a card, a raise at a time up to the game's top (the owner, LN528, 2026-12-19: "right
 * clicking on a card selection should show upgrades"; GRAMMAR.md rule 7), as the keepsakes held leave them. The card is
 * the face's pack id and its own tier (table.tsx `faceOf` gives both); [] for junk, a card at the top and one no forge
 * raises (Struck Lode showed three, each the card it was; 2026-12-22); null for a face the pack does not hold.
 */
export function upgradesOf(face: CardFace, m: Model | null): readonly CardFace[] | null {
  const o: Observation | null = m === null ? null : (pageObs(m)?.inner ?? null);
  const g = o === null ? game : playedGame(o);
  const def = face.id === undefined ? undefined : defOf(g, face.id);
  if (def === undefined || face.tier === undefined) return null;
  if (def.type === "junk") return [];
  const held = o?.run.relics.map((r) => r.relic as string) ?? [];
  return raisesFrom(g, def.id, face.tier).map((tier) => packFace(g, def, tier, held));
}

/** The fight as a refused action's Why sends it: the hand's cards by name, Wren, the foes and what stands on the course. */
export function why(m: Model): WhyState | null {
  const o = pageObs(m);
  const enc = encounterOf(o?.inner ?? null);
  if (o === null || enc === null) return null;
  return {
    hand: enc.hand.map((c) => c.name),
    table: {
      wren: { health: o.inner.run.hp, most: o.inner.run.maxHp, guard: enc.block },
      foes: enc.enemies.map((e) => ({ name: e.name, health: e.hp, most: e.maxHp, guard: e.block })),
      laid: o.row.map((l) => ({ block: l.at + 1, card: o.inner.run.deck.find((d) => (d.uid as unknown as number) === l.uid)?.card ?? null })),
    },
  };
}

/** Where each step of the guide points: the course's first block, Work, the seam's chip over its face. */
const GUIDE_AT: Readonly<Record<HintId, string>> = { lay: '[data-block="0"]', work: `[data-control="${CONTROL.work}"]`, dig: "[data-seam-row]" };

/**
 * What the guide's words keep off: the belt, the rock's edge and its stones, every figure, its plate and marks, the line spoken over the
 * field, the course, who sleeps in the rock at its end, and the lamp on Work, which its own step lay over (2026-12-23). The first one lay over Wren's own marks (the owner's fresh player, 2026-12-22), and on a phone
 * over her line.
 */
const GUIDE_CLEAR = "[data-region=belt], [data-region=depth], [data-region=stone], [data-figure-tip], [data-plate-of], [data-marks-of], [data-stage-line] > *, [data-block], [data-den], [data-work-lamp]";

/**
 * The guide waits for the table: while a step plays it is unseen, and it comes half a second after, once its box has its
 * place. Regression (played by finger on a phone, 2026-12-23): as the first fight opened it stood under the fight's name,
 * lay on the first foe's plate as he came in, and jumped to its place a second or two later.
 */
export const GUIDE_CSS = `[data-region="guide"], [data-guide-ring] { transition: visibility 0s .5s; }
body[data-busy="true"] :is([data-region="guide"], [data-guide-ring]) { visibility: hidden !important; transition: none; }
`;

/**
 * The first fight's guide (the YARD kit's design 2.5), from the first-time hints (hints.tsx `HINTS`): lay a card, press
 * Work, dig the seam. Each step shows at the hint's own moment (`hintNow`: the run's first fight, the step's moment, not
 * done on this device) and is done by the player's own act (`hintsAfter` over the step they took), never by a Next. A
 * player whose device has done a step (`Local.hintsDone`, kept across runs) is not shown it: one who Continues a saved
 * run has played before, and the guide stays off for them unasked. Asked for again (`again`), any fight shows them all.
 * Its words follow the input (`sayFor`).
 */
export const tutorial: readonly TutorialStep<Shape>[] = (["lay", "work", "dig"] as const).map((id) => ({
  id,
  says: (s: TutorialSeen<Shape>) => sayFor(s.input, hintNow(s.model, s.again)?.words ?? ""),
  at: GUIDE_AT[id],
  clear: GUIDE_CLEAR,
  when: (s: TutorialSeen<Shape>) => hintNow(s.model, s.again)?.id === id,
  done: (s: TutorialSeen<Shape>) => (!s.again && (s.model.hintsDone ?? []).includes(id)) || (s.step !== null && hintsAfter(s.step, []).includes(id)),
}));
