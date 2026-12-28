/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The client template (docs/yard/harness/X5-shell.md section 3): a game drawn by the shell, on the harness's chassis,
// with the game's pack (../content/index.ts). `pnpm yard new` copies this folder to yard/games/<id>/client/, which its
// manifest names as its `client`; every path here reaches the same files from there.
// The shell's build reaches this module as `virtual:yard-game`. Its id, title and hook are the manifest's, which the
// build hands in (packages/shell/vite.config.ts), so the copy needs no edit.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { art, stage } from "./art.tsx";
import { audio } from "./audio.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { cues } from "./beats.tsx";
import { placeOf } from "./choose.tsx";
import { CREDITS } from "./credits.ts";
import type { Shape, Tried } from "./engine.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { endTurnKey } from "./fight.tsx";
import { glyphs } from "./glyphs.tsx";
import { hardLine } from "./hard.ts";
import { game } from "../content/index.ts";
import { RULES } from "../content/levels.ts";
import { pickThen } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { INTRO } from "./intro.ts";
import { KEEPS } from "./keeps.tsx";
import { coached } from "./lesson.ts";
import { meantBy } from "./meant.ts";
import { heardIn } from "./music/heard.ts";
import { numbers } from "./numbers.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { UprightNight } from "./upright.tsx";
import { tileOf, viewsOf } from "./views.tsx";
import { cardFace, cardPicture, terms, upgradesOf } from "./pack.tsx";
import { faceOf } from "./table.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of; a test outside a build reads the template's own name. */
const id = env["VITE_YARD_GAME"] ?? "scaffold";

/**
 * The client with its pages dressed as `dress` says (dress.tsx): the views drawn in its window and under its bar, and the
 * window handed to the shell (`GameClient.frame`), which draws the page round it, clips the stage to it and stands the
 * run's introduction in it. A game fills `DRESS` in its copy of dress.tsx and gets both; with none, no frame.
 */
export const clientWith = (dress: Dress | null): GameClient<Shape> => ({
  ...client,
  views: viewsOf(dress),
  ...(dress === null ? {} : { frame: dress.frame }),
});

const client: Omit<GameClient<Shape>, "views" | "frame"> = {
  id,
  ns: namespaceOf(id),
  words: {
    // The run's introduction (L109), in intro.ts: the game's story stage writes it; the intro question reads it.
    intro: INTRO,
    title: env["VITE_YARD_TITLE"] ?? "Scaffold",
    hook: env["VITE_YARD_HOOK"] ?? null,
    // The page that follows says it, on the same roof (won.tsx).
    over: { won: null, lost: null },
    drawers: { deck: "Deck", map: "Map", draw: "Draw pile", discard: "Discard pile" },
    keywords: {},
    terms,
    // What each kind of card means, its kind tag's tooltip (ask T7-kind-tip): never the card's name again.
    kinds: { attack: "You play it to deal damage.", skill: "You play it for what it says, and then you discard it.", habit: "Once you have played it, it works for the rest of the fight.", junk: "You cannot play it. It takes a place in your hand." },
    // What the game takes from elsewhere (credits.ts): the shell's credits page, reached from the title and the settings.
    credits: CREDITS,
    // What Hard does, from the pack's economy (hard.ts), said by the title's button.
    hard: hardLine(game.content.economy),
    starts: { hard: "Harder fights, less health back." },
  },
  engine,
  // The page is as wide as the window (his is 1728 by 934): no plain band at its sides.
  fillsWindow: true,
  // His list grows by a line when a night is won on Hard with every line it has, and each line is one rule harder.
  harder: RULES,
  forms: ["desk", "phone"],
  cover: { scene: UprightNight, early: true },
  upgradesOf,
  wiki: { cardFace, cardPicture, meant: meantBy, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
  coached,
  stopGlyphs: () => ({ fight: "house", hard: "tall", rest: "office", shop: "machine", event: "skylight", last: "last" }),
  goesOn: (o) => `Act ${o.run.act}, ${o.run.hp} health`,
  sort: { face: (c) => faceOf(c as never) },
  skin: skins,
  art,
  glyphs,
  slice,
  cues: heardIn(cues),
  stage,
  // A card is dragged onto its target, or onto the stage where it has none (a deliberate drop: no press or touch alone
  // plays a card); END TURN and every other action clicked.
  gestures: (l, obs) => {
    const a = l.action, asked = obs.screen.view === "encounter" ? obs.screen.pending : null, listed = asked !== null && asked.choice !== "scryPlace" ? asked.list : undefined;
    if (a.t === "play") return { kind: "drag", from: `[data-card-uid="${a.card}"]`, to: `[data-drop="${placeOf(obs.legal, a)}"]` };
    // A card of a pile is picked in its list, and the button beside it takes it.
    if (a.t === "chooseCard" && listed !== undefined) return ((of) => pickThen(of, `chooseCard:${of}`))(tileOf(listed.cards.map((x) => x.card), a.card as unknown as number));
    if (a.t === "endTurn" && l.key === endTurnKey(obs.legal.map((x) => ({ key: x.key as never, action: x.action })))) return { kind: "click", at: '[data-control="end-turn"]' };
    // A card that is to stay goes to Fable's place, and back into the row. A present is taken up first; a card for the dog is asked for by its button.
    if (a.t === "mech" && a.payload.startsWith("hold:")) return ((uid) => ({ kind: "drag" as const, from: `[data-card-uid="${uid}"]`, to: (obs as Tried).rule?.holds === uid ? '[data-zone="hand"]' : `[data-drop="${KEEPS}"]` }))(Number(a.payload.slice(5)));
    const asks = a.t === "mech" ? ({ open: "present", feed: "feed", up: "up" } as const)[a.payload.split(":")[0]!] : undefined;
    if (asks !== undefined) return { kind: "click", at: `[data-action-key="${l.key}"]`, via: [`[data-control="${asks}"]`, ...(asks === "present" ? [] : [`[data-hand-card="${`${l.key}`.slice(`${l.key}`.lastIndexOf(":") + 1)}"] [data-control="pick"]`])] };
    // Goods are taken up first, and the button beside them pays.
    if (a.t === "buyCard" || a.t === "buyRelic") return { kind: "click", at: `[data-action-key="${l.key}"]`, via: [`[data-goods="${l.key}"]`] };
    // A card of a list is picked, and the button by the large one does it.
    if ((a.t === "removeCard" || a.t === "copyCard") && obs.screen.view === "study") return ((of) => pickThen(of, `${a.t}:${of}`))(tileOf(obs.run.deck, a.card as unknown as number));
    if (`${l.key}`.includes("desk:first:")) return pickThen(Number(`${l.key}`.slice(`${l.key}`.lastIndexOf(":") + 1)), l.key);
    // The deck opens on its own button, and the card is picked before it is taken.
    if (a.t === "removeCard") return ((of) => ({ kind: "click", at: `[data-action-key="removeCard:${of}"]`, via: [TAKE_OUT.open, TAKE_OUT.pick(of)].map((c) => `[data-control="${c}"]`) }))(tileOf(obs.run.deck, a.card as unknown as number));
    // Like cards stand once, in the place of the first, which is picked before it is upgraded.
    if (a.t === "upgrade" && obs.screen.view === "study") return ((of) => pickThen(of, `upgrade:${of}`))(tileOf(obs.screen.upgrades, a.card as unknown as number));
    // A house of the map is marked first, and the same press once more goes in (marks.ts).
    if (a.t === "travel") return { kind: "click", at: `[data-action-key="${l.key}"]`, via: [`[data-goods="${l.key}"]`] };
    return { kind: "click", at: `[data-action-key="${l.key}"]` };
  },
  frames,
  facts,
  audio,
  numbers,
  hooks: null,
};

export default defineGame<Shape>(clientWith(DRESS));
