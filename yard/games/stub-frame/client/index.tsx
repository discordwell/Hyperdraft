/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The frame's fixture (ask T6-video-bar; games/stub-frame): the client template's game on the scaffold's pack, its
// screen dressed as loudly as the shell's frame lets a game dress it, as a video its hero hosts: the host's face at the
// bar's left, three dress items (two jokes and one count of the run's state), the act as the video's chapter, a Route
// line of three parts under the bar, every page standing in a rounded window on a pale page, a line said over the
// stage, the run's introduction drawn in the window, END TURN beside a play disc, and a few sounds and beds drawn in code
// (audio.ts). It passes the screen checks.
//
// Opened with `?dress=over`, the same screen dressed one step past the line, which `screen.dress` stops: a Subscribe
// item that is a button, END TURN's words hidden behind its disc, and the line said over the stage moved onto the
// enemy's intent.

import type { ActionCardDef, CardDef, Observation, Op } from "../../../packages/core/src/index.ts";
import type { DressItem, Drawn, Frame, GameClient } from "../../../packages/shell/src/game.ts";
import { defineGame } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { laterTheatre } from "../../../packages/shell/src/cinema/later.tsx";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { clientWith } from "../../../harness/scaffold/client/index.tsx";
import type { Dress } from "../../../harness/scaffold/client/dress.tsx";
import type { Model, Shape } from "../../../harness/scaffold/client/engine.tsx";
import { encounterOf } from "../../../harness/scaffold/client/table.tsx";
import { game } from "../../../harness/scaffold/content/index.ts";
import { audioOf } from "./audio.ts";
import { FACE, skins } from "./skin.tsx";

const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

/** The dress's glyphs, beside the template's. */
const GLYPHS = {
  watching: { svg: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9.5a2.5 2.5 0 1 0 .01 0Z"), title: "Watching" },
  liked: { svg: line("M7 11v9H3v-9ZM7 11l4-8a2 2 0 0 1 3 2l-1 5h6a2 2 0 0 1 2 2.3l-1.5 6A2 2 0 0 1 17.6 20H7"), title: "Liked" },
  kept: { svg: line("M6 17V10a6 6 0 0 1 12 0v7l2 2H4ZM10 21h4"), title: "Kept" },
  play: { svg: `<path d="M8 5v14l11-7Z" fill="currentColor"/>`, title: "Play" },
};

/** The host's face, drawn in code: a round of fur, two eyes and a grin. */
const hostFace: Drawn = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(size.w)}" height="${Math.round(size.h)}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="${FACE.fur}"/><circle cx="8.5" cy="10" r="2.6" fill="${FACE.eye}"/><circle cx="15.5" cy="10" r="2.6" fill="${FACE.eye}"/><circle cx="9" cy="10.4" r="1.1" fill="${FACE.pupil}"/><circle cx="16" cy="10.4" r="1.1" fill="${FACE.pupil}"/><path d="M7 15.5q5 4 10 0" fill="none" stroke="${FACE.eye}" stroke-width="1.6" stroke-linecap="round"/><rect x="15" y="3" width="3" height="2" rx="1" fill="${FACE.mark}"/></svg>`;

/** The run's share done, by act: the acts before this one whole, this one by its days, three parts as the video's Route. */
function route(o: Observation): readonly number[] {
  const days = game.content.economy.daysPerAct;
  return [1, 2, 3].map((act) => (act < o.run.act ? 1 : act > o.run.act ? 0 : Math.min(1, Math.max(0, (o.run.day - 1) / days))));
}

/** The window every page stands in: under the bar and its Route line, a gutter round it. */
const frame: Frame = { window: (box) => ({ x: 8, y: 64, w: box.size.w - 16, h: box.size.h - 72 }), radius: 14 };

const items = (o: Observation): readonly DressItem[] => [
  { glyph: "watching", n: 214, word: "watching" },
  { glyph: "liked", n: 1, word: "liked" },
  { glyph: "kept", n: o.run.relics.length, word: "kept", field: "relics" },
];

/** The line said over the stage: the foe's, at a fight's first turn. */
function caption(m: Model) {
  const enc = encounterOf(m.shown ?? m.obs);
  if (enc === null || enc.enemies.length === 0) return null;
  const name = game.content.enemies[enc.enemies[0]!.enemy as keyof typeof game.content.enemies]?.name ?? "It";
  return { by: name, text: "No. You were meant to hide." };
}

const loud: Dress = {
  frame,
  bar: (o) => ({ face: "face/host", items: items(o), progress: { word: "Route", parts: route(o) } }),
  middle: (o) => <span style={{ display: "flex", whiteSpace: "nowrap" }}>Act {o.run.act}</span>,
  caption,
  endTurn: <Glyph name="play" size={26} />,
};

/**
 * One step past the line (`?dress=over`): a Subscribe item that is a button in a button's fill and frame, END TURN's
 * words hidden behind its disc by the skin's own rule, and the line said over the stage moved down onto the enemy's
 * intent. Each is a fault of `screen.dress`.
 */
const over: Dress = {
  ...loud,
  middle: (o) => (
    <>
      <span style={{ display: "flex", whiteSpace: "nowrap" }}>Act {o.run.act}</span>
      <button type="button" data-dress="item" style={{ minHeight: 0, height: 26, fontSize: "var(--fs-sm)" }}>
        Subscribe
      </button>
      <style>{'[data-control="end-turn"] span > span { display: none; } [data-region="captions"] { left: 50% !important; width: 50% !important; top: calc(100% - 640px) !important; }'}</style>
    </>
  ),
};

const params = typeof location === "undefined" ? null : new URLSearchParams(location.search);
const dress = params?.get("dress") === "over" ? over : loud;

// The template dressed (its views in the window, the window handed to the shell), with the dress's own skin, glyphs,
// face and count.
const dressed = clientWith(dress);
/** What the fixture credits: its sound, which it makes in code (audio.ts). */
const CREDITS = [{ title: "Sound", lines: [{ line: "Every sound and every bed of music is made in the game's own code. No recording is used.", page: null }] }];
const client: GameClient<Shape> = {
  ...dressed,
  words: { ...dressed.words, credits: CREDITS },
  // The credits page, as the template scripts it for a game that credits what it takes.
  frames: { ...dressed.frames, scripted: (v) => [...dressed.frames.scripted(v), { id: "title-credits", tags: ["drawer:credits"], save: null }] },
  skin: skins,
  glyphs: { ...dressed.glyphs, ...GLYPHS },
  art: { ...dressed.art, standIn: (key) => (key === "face/host" ? hostFace : dressed.art.standIn(key)) },
  facts: { ...dressed.facts, truth: (o) => ({ ...dressed.facts.truth(o), relics: o.run.relics.length }) },
  // A few sounds and a bed for each kind of place, drawn in code, for the heard check and the browser's sound spec.
  audio: audioOf(game),
  // The dress spec reads this fixture's own dress and its step past the line (packages/shell/gfx/input/dress.spec.ts).
  // The stage contract spec reads the 3D stages its page opens by `?theatre=` and the plant it must catch
  // (packages/shell/gfx/input/stage-contract.spec.ts; theatre.tsx).
  hooks: () => ({ dressPlants: true, stageTheatres: ["boxes"], stagePlant: "wobble" }),
};

// ---------------------------------------------------------------------------
// The page made wrong on purpose, for the page checks' plants (harness/plants/page/): each a page that keeps a rule of
// its own instead of the engine's. Opened with `?says=own` or `?ops=own`, the page draws them; the plants load
// `planted/<name>.tsx`, each of which hands one of them to the generated sweep.

/** The hand as the page's own rule would face it: each card's cost read off its base face in the pack's data. */
function ownCosts(o: Observation | null): Observation | null {
  if (o === null || o.screen.view !== "encounter") return o;
  const cards = game.content.cards as Readonly<Record<string, CardDef>>;
  const hand = o.screen.hand.map((h) => {
    const d = cards[h.card];
    return d === undefined || d.type === "junk" ? h : { ...h, cost: d.base.cost };
  });
  return { ...o, screen: { ...o.screen, hand } };
}

/**
 * `?says=own` (the plant `page.says-own-rule`): the hand's cost marks drawn by the page's own rule, a card's base face
 * from the pack's data. The engine plays a card raised to its upgraded face at that face's cost, so an upgraded Scaffold
 * Look's mark says 1 and its play takes 0, as the second game's page said a light would leave its block and the engine
 * kept it there.
 */
const ownCost: GameClient<Shape> = {
  ...client,
  views: { ...client.views, fight: (props) => <client.views.fight {...props} model={{ ...props.model, obs: ownCosts(props.model.obs), shown: ownCosts(props.model.shown) }} /> },
};

/** A card's operation as the page's own table words it: a line for a hit and a guard, and none for any other. */
function opLine(op: Op): string {
  switch (op.op) {
    case "damage":
      return `hit ${typeof op.amount === "number" ? op.amount : "?"}`;
    case "block":
      return `guard ${typeof op.amount === "number" ? op.amount : "?"}`;
    default:
      throw new Error(`the page's table has no line for the operation ${op.op}`);
  }
}

/**
 * `?ops=own` (the plant `page.card-throws`): the fight page words each hand card's operations from a table of its own,
 * which has no line for a draw, so the page throws and draws nothing while a card that draws is in hand, as the second
 * game's page went blank whenever its starter's scaler was in hand after an engine operation was renamed.
 */
const ownOps: GameClient<Shape> = {
  ...client,
  views: {
    ...client.views,
    fight: (props) => {
      const o = props.model.shown ?? props.model.obs;
      const cards = game.content.cards as Readonly<Record<string, CardDef>>;
      if (o !== null && o.screen.view === "encounter") for (const h of o.screen.hand) for (const op of cards[h.card]?.type === "junk" ? [] : ((cards[h.card] as ActionCardDef | undefined)?.base.effect ?? [])) opLine(op);
      return <client.views.fight {...props} />;
    },
  },
};

/** The planted pages by name. */
export const planted = { "own-cost": ownCost, "own-ops": ownOps } as const;

/** The fixture's 3D stages, a part of the script that comes behind the title as a game's does. */
const IN_3D = later(() => import("./theatre.tsx"));

/**
 * `?theatre=boxes`: the fight drawn on a 3D stage of the fixture's own (theatre.tsx), as a game whose stage was built
 * outside its round draws it; the stage's contract is held there (packages/shell/gfx/input/stage-contract.spec.ts).
 */
const boxes: GameClient<Shape> = { ...client, stage: { ...client.stage, renderer: laterTheatre(IN_3D, (m) => m.BoxTheatre) } };
/** `?theatre=wobble`: the contract's plant, the boxes turned by the browser's own clock (theatre.tsx). */
const wobble: GameClient<Shape> = { ...client, stage: { ...client.stage, renderer: laterTheatre(IN_3D, (m) => m.WobbleTheatre) } };
const THEATRES: Readonly<Record<string, GameClient<Shape>>> = { boxes, wobble };

const plantedByAddress = params?.get("says") === "own" ? ownCost : params?.get("ops") === "own" ? ownOps : (THEATRES[params?.get("theatre") ?? ""] ?? null);

export default defineGame<Shape>(plantedByAddress ?? client);
