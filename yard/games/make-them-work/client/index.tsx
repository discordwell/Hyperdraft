/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The game as the shell takes it: its rules, its look, its pages, and which page the run is on. Its id, title and hook
// are the manifest's, which the build hands in.

import type { ActionKey, Gesture, Route } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import { pickThen } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { FRIDGE, OPENING, PATIENCE } from "../content/index.ts";
import { CITIES, cityOf } from "../content/cities.ts";
import { GROUP_NAMES, KINDS, WAY, words } from "../content/words.ts";
import { dropOf } from "../fight/board.tsx";
import { ALL, whoOf } from "../fight/joins.ts";
import type { Fight } from "../fight/rules.ts";
import { terms } from "../wiki/terms.ts";
import { art, stage } from "./art.tsx";
import { CREDITS } from "./credits.ts";
import { cues } from "./cues.ts";
import type { Model, Shape } from "./engine.ts";
import { FIGHT, engine } from "./engine.ts";
import { FightPage } from "./fight.tsx";
import { glyphs } from "./glyphs.tsx";
import { DeckDrawer, EndPage, FirstMorning, MapDrawer, MapPage, OfferPage, PickPage, RestPage, SeamPage, ShopPage, TitlePage, mapIn, mapOf, pileOf } from "./pages.tsx";
import { answers, lookAt } from "./kept.ts";
import { beside, names, together } from "../content/goes.ts";
import { DressPage } from "./dress.tsx";
import { EncounterPage } from "./encounter.tsx";
import { ChairsPage } from "../fight/chairs.tsx";
import { JoinsPage } from "../fight/joins-page.tsx";
import { coached } from "../fight/lesson.ts";
import { linesOf } from "./says.ts";
import { RunCorner, addsOf, faceOf, uidOf } from "./parts.tsx";
import { leadsTo, seenBy } from "./seen.ts";
import { skins } from "./skin.tsx";
import { audio } from "./sound.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
const id = env["VITE_YARD_GAME"] ?? "ground";

function route({ obs, view }: Model): Route {
  const page = obs?.page;
  if (page === undefined || view === null) return { view: "run" };
  if ("ask" in page) return page.ask === "offer" ? { view: "reward" } : { view: "service", service: page.ask === "gear" ? "dress" : page.ask === "chairs" || page.ask === "joins" ? page.ask : "pick" };
  return page.at === "chart" ? { view: "run" } : page.at === "fight" ? { view: "fight" } : page.at === "end" ? { view: "ending" } : page.at === "rest" ? { view: "rest" } : { view: "service", service: page.at };
}

/** What a hand does on the page for an action: a card dragged to its place, a pick out of the deck, a press. */
function gesture(at: string, o: Pick<NonNullable<Model["obs"]>, "deck" | "own" | "page">): Gesture {
  const play = at.startsWith(FIGHT) ? ((k) => dropOf(k, ((c) => c !== undefined && whoOf(c.id) !== null)(o.deck.find((c) => c.uid === k.split(":")[1]))))(at.slice(FIGHT.length)) : null;
  if (play !== null) return play.first === null ? { kind: "drag", from: `[data-card-uid="${uidOf(play.uid)}"]`, to: `[data-drop="${play.at}"]` } : { kind: "steps", steps: [play.first, play.at].map((to) => ({ kind: "drag", from: `[data-card-uid="${uidOf(play.uid)}"]`, to: `[data-drop="${to}"]` })) };
  if (at.startsWith(`${FIGHT}seat:`) && "at" in o.page && o.page.at === "fight") {
    const [, , id, to] = at.split(":"), side = (o.page.fight as Fight).crew.some((m) => m.id === Number(id)) ? 0 : 1;
    return { kind: "drag", from: `[data-man="${id}"]`, to: `[data-seat="${side}:${to}"]` };
  }
  if (at.startsWith("come:")) return { kind: "drag", from: `[data-comes="${at.slice(5).split("@")[0]}"]`, to: `[data-drop="chair:${at.split("@")[1]}"]` };
  if (at.startsWith("move:")) return { kind: "drag", from: `[data-chair="${at.slice(5).split("@")[0]}"]`, to: `[data-drop="chair:${at.split("@")[1]}"]` };
  if (at.startsWith("wear:")) return { kind: "drag", from: `[data-gear="${at.slice(5)}"]`, to: '[data-drop="him"]' };
  const press = `[data-action-key="${at}"]`;
  if (at.startsWith("pick:") && "ask" in o.page && o.page.ask === "pick") {
    const { cards } = o.page;
    // Equal cards stand on one line, by the first of them.
    const line = linesOf(o.deck, [], o.own.started).find((l) => l.uids.includes(at.slice(5)));
    if (line !== undefined && cards.includes(line.uid)) return pickThen(uidOf(line.uid), `pick:${line.uid}`);
  }
  return { kind: "click", at: at === "back" ? `[data-control="${WAY_BACK}"]` : press };
}

export default defineGame<Shape>({
  id,
  ns: namespaceOf(id),
  words: {
    title: env["VITE_YARD_TITLE"] ?? "Ground",
    hook: env["VITE_YARD_HOOK"] ?? null,
    intro: { who: OPENING[0]!, doing: OPENING[1]!, screens: [{ picture: "panel/opening", lines: OPENING }, { picture: "panel/fridge", lines: FRIDGE }], draw: FirstMorning },
    drawers: { deck: "Your list", map: WAY.name, draw: "Draw pile", gone: "Discard pile" },
    keywords: {},
    terms,
    kinds: KINDS,
    hard: `You have ${PATIENCE.hard} patience, and ${PATIENCE.regular} on Regular. From the third city on there are more of them, whoever sits at the top is a step higher, and whoever worked in a fight has the day off in the next.`,
    starts: { regular: `You have ${PATIENCE.regular} patience`, hard: `You have ${PATIENCE.hard} patience` },
    // The fight's own band says how it ended (fight/page.tsx).
    over: { won: null, lost: null },
    turn: "day",
    upgraded: "underlined",
    credits: CREDITS,
  },
  engine,
  fillsWindow: true,
  forms: ["desk", "phone"],
  skin: skins,
  glyphs,
  art,
  stage,
  audio,
  hooks: null,
  coached,
  upgradesOf: ({ id: card, tier }, m) => (card === undefined || ALL[card] === undefined ? null : words.more(card, tier ?? 0) ? [faceOf(card, (tier ?? 0) + 1, 0, addsOf(m?.obs ?? null))] : []),
  // His list shows it: the line is underlined and gets its plus (list.tsx).
  better: "own",
  worksWith: { together, names, beside },
  wiki: { cardFace: (card) => (ALL[card] === undefined ? null : faceOf(card, 0)), thingPage: leadsTo, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
  // Of core's look at the draw pile there is none here: by this the wiki hears whom he has met, and how hard the run is.
  sort: { observation: seenBy },
  goesOn: (o) => `${o.difficulty === "hard" ? "Hard, act" : "Act"} ${o.act}, ${(CITIES[cityOf(o.chart)]?.name ?? "").split(",")[0]}: ${o.health} patience`,
  runSaid: (obs, end) => ((page) => ({ where: null, by: "at" in page && page.at === "fight" ? { name: GROUP_NAMES[page.group] ?? page.group, foe: null } : null }))((end?.before ?? obs).page),
  kept: { look: (o) => lookAt(o, mapIn(o)), answers },
  slice: {
    init: () => ({ up: null, first: null }),
    model: (i): Model => ({ obs: i.shown ?? i.obs, view: i.view, legal: new Set<string>(i.legal.map((l) => l.key)), local: i.local, shell: i.shell }),
    update: (_local, msg) => msg,
    onStep: () => ({ up: null, first: null }),
    cancel: (local) => (local.up === null ? null : local.first === null ? { up: null, first: null } : { ...local, first: null }),
  },
  cues,
  gestures: (l, o) => gesture(l.key, o),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: (o) => ({ health: o.health, gold: o.gold, deck: o.deck.length }), reach: [], pending: ({ page }) => ("ask" in page ? page.ask : null) },
  views: {
    title: TitlePage,
    run: MapPage,
    fight: FightPage,
    reward: OfferPage,
    rest: RestPage,
    services: { dress: DressPage, chairs: ChairsPage, joins: JoinsPage, pick: PickPage, shop: ShopPage, encounter: EncounterPage, seam: SeamPage },
    ending: EndPage,
    corner: RunCorner,
    full: ["map"],
    wide: ["deck", "draw", "gone"],
    drawers: { deck: DeckDrawer, map: MapDrawer, draw: pileOf("draw"), gone: pileOf("gone") },
    route,
    layer: (m) => ((map) => ({ passed: [], open: [], ...(map === undefined ? {} : { map }) }))(mapOf(m)),
    over: () => null,
    stage: () => null,
    keys(e, m, send) {
      const end = { e: "end", o: "ot" }[e.key.toLowerCase()];
      if (end === undefined || !m.legal.has(`${FIGHT}${end}`)) return false;
      send({ kind: "act", key: `${FIGHT}${end}` as ActionKey });
      return true;
    },
  },
});
