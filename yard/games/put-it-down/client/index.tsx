/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The game as the shell takes it: its rules, its look, its pages, and which page the run is on. Its id, title and hook
// are the manifest's, which the build hands in.

import type { ActionKey, Beat, Gesture, MotionLevel, Route, Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { ACTS } from "../content/house.ts";
import { TO_AN_ACT } from "../content/says.ts";
import { GROUP_NAMES, KINDS, WAY, words } from "../content/words.ts";
import { playOf } from "../fight/board.tsx";
import type { Fight } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { terms } from "../wiki/terms.ts";
import { streetNeeds } from "./begins.tsx";
import { NEXT, art, figureOf, painted, stage, whole } from "./art.tsx";
import type { Model, PageEvent, Shape } from "./engine.ts";
import { FIGHT, engine, losesRun } from "./engine.ts";
import { FightPage } from "./fight.tsx";
import { glyphs } from "./glyphs.tsx";
import { Costs, Key } from "./key.tsx";
import { lesson } from "./lesson.ts";
import { audio } from "./music.ts";
import { DeckDrawer, EndPage, EventPage, MapDrawer, MapPage, OfferPage, PickPage, RestPage, SeamPage, ShopPage, mapIn, mapOf, pileOf } from "./pages.tsx";
import { names, together } from "../content/goes.ts";
import { keptOf } from "./kept.ts";
import { RunCorner, clock, faceOf, floorNow, landingNow, uidOf } from "./parts.tsx";
import { SettingsPage } from "./settings.tsx";
import { skins } from "./skin.tsx";
import { cueOf } from "./sound.ts";
import { TitlePage } from "./title.tsx";
import { stood } from "./way-back.ts";
import cover from "../cover.webp";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
const id = env["VITE_YARD_GAME"] ?? "ground";

function route({ obs, view }: Model): Route {
  const page = obs?.page;
  if (page === undefined || view === null) return { view: "run" };
  if ("ask" in page) return page.ask === "offer" ? { view: "reward" } : { view: "service", service: "pick" };
  return page.at === "chart" ? { view: "run" } : page.at === "fight" ? { view: "fight" } : page.at === "end" ? { view: "ending" } : page.at === "rest" ? { view: "rest" } : { view: "service", service: page.at };
}

const onPhone = (): boolean => globalThis.document?.querySelector?.('[data-region="app"][data-form="phone"]') != null;

/** What a hand does on the page for an action: a card dragged to its place, a pick out of the deck, a press. */
function gesture(at: string): Gesture {
  const play = at.startsWith(FIGHT) ? playOf(at.slice(FIGHT.length)) : null;
  if (play !== null) return { kind: "drag", from: `[data-card-uid="${uidOf(play.uid)}"]`, to: `[data-drop="${play.at}"]` };
  const press = `[data-action-key="${at}"]`;
  // On a phone the rungs of an end are laid out for a thumb by a press on its ladder (rungs.tsx).
  const lifts = /^lift:([01])=/.exec(at.startsWith(FIGHT) ? at.slice(FIGHT.length) : "");
  if (lifts !== null && onPhone()) return { kind: "click", at: press, via: [`[data-control="rungs-${lifts[1]}"]`] };
  if (at.startsWith("pick:")) return { kind: "click", at: press, via: [`[data-control="${TAKE_OUT.pick(uidOf(at.slice(5)))}"]`] };
  return { kind: "click", at: at === "back" ? `[data-control="${WAY_BACK}"]` : press };
}

/** Somebody by the name the shell's own pages ask for him: as he stands on the landing. The lift one meets at every stop is the open one, and the corner is as the map has it. */
const figure = (key: string): string | null => ((id) => (id === "cage" ? whole("lift.open") : id === "corner" ? whole("map.corner") : (figureOf(id, "stands", "sits")?.url ?? whole(`foe.${id}`))))(key.replace(/^enemy\//, ""));

const fightOf = (o: Shape["obs"] | null): Fight | null => (o !== null && "at" in o.page && o.page.at === "fight" ? (o.page.fight as Fight) : null);
const urls = (of: readonly (string | null | undefined)[]): readonly string[] => of.filter((url) => url != null);
/** What a landing can't be seen without as they come to it: itself, the piano, the two as they carry it in, and whoever gets on, in each way he does, or lies there asleep (one whose picture came later stood on it wide awake, 12-28). On a slow line they stand at the door on the map till it is here. */
const landingNeeds = (o: Shape["obs"], f: Fight): readonly string[] =>
  urls([...[landingNow(o).replaceAll("/", "."), "grand", "grand.leg", "mover.0.shoulder", "mover.1.shoulder"].map(whole), ...f.who.flatMap(({ id, nap }) => (nap === undefined ? ["walks", "climbs", "stands", "sits"] : ["sleeps", "stands"]).map((way) => painted(`foe.${id}.${way}`)?.url))]);
/** The keys are dealt once everybody stands: their pictures come right behind. */
const handOf = (f: Fight | null): readonly string[] => urls((f?.hand ?? []).map((uid) => whole(`card.${f!.cards.find((c) => c.uid === uid)!.id}`)));

/** How long a key that was taken is seen to go down before the page goes on. */
const SINKS_MS = 170;
const sinks = (e: PageEvent, level: MotionLevel = "light"): readonly Beat[] => (level !== "off" && ((e.e === "card" && e.what === "added") || e.e === "artifact") ? [{ beat: "hold", ms: SINKS_MS }] : []);

/** Wherever the shell draws a card itself, in the wiki and in a held explanation, it is a key of the piano too. */
const look: Skin = { ...skins.skins[0], card: { cost: (face) => <Costs face={face} />, whole: ({ face, w, h, zone, narrow, inSight, playable, selected, tips }) => <Key face={face} w={w} h={h} zone={zone ?? "page"} playable={playable} selected={selected} tips={tips} sight={narrow ? inSight : undefined} /> } };
const skin: SkinSet = { skins: [look], pick: () => look };

export default defineGame<Shape>({
  id,
  ns: namespaceOf(id),
  words: {
    title: env["VITE_YARD_TITLE"] ?? "Ground",
    hook: env["VITE_YARD_HOOK"] ?? null,
    cards: "keys",
    // 2026-12-27: what the last fight's page says before any other opens. ("You put it down." was taken for a piano that has arrived, and "You got past them all." for the whole house, with so many floors still over them, 12-28.)
    over: { won: `You carried it up ${ACTS * TO_AN_ACT} floors.`, lost: "It was too heavy." },
    purse: clock,
    drawers: { deck: "Deck", map: WAY.name, draw: "Draw pile", gone: "Discard pile" },
    keywords: {},
    terms,
    kinds: KINDS,
    hard: "Everybody wants it more.",
    starts: { hard: "Everybody wants it more.", tutorial: "Two minutes, with your own hands." },
  },
  engine,
  fillsWindow: true,
  nextPictures: (obs) => [...handOf(fightOf(obs)), ...NEXT],
  needs: (page, obs) => ((f) => (page === "fight" && f !== null ? landingNeeds(obs!, f) : page === "run" && obs?.chart.at === null ? streetNeeds() : null))(fightOf(obs)),
  forms: ["desk", "phone"],
  // The picture of the site's front page.
  cover: { picture: cover, wide: 1200 / 750, keeps: [0, 1] },
  skin,
  glyphs,
  art: { ...art, figure },
  stage,
  audio,
  lesson,
  hooks: null,
  upgradesOf: ({ id: card, tier }) => (card === undefined || CARDS[card] === undefined ? null : words.more(card, tier ?? 0) ? [faceOf(card, (tier ?? 0) + 1)] : []),
  better: "own",
  worksWith: { together, names },
  wiki: { cardFace: (card) => (CARDS[card] === undefined ? null : faceOf(card, 0)), frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
  runSaid: (obs, end) => ((o) => ({ where: `on floor ${floorNow(o)}`, by: "at" in o.page && o.page.at === "fight" ? { name: GROUP_NAMES[o.page.group] ?? o.page.group, foe: null } : null }))(end?.before ?? obs),
  stood,
  sort: { observation: (o) => keptOf(o, mapIn(o)) },
  // A line of the way back in one row: the place, its floor and what was still to do there.
  wayBack: { desk: { wide: 440, tall: 30 }, phone: { wide: 380, tall: 44 } },
  slice: {
    init: () => ({ up: null }),
    model: (i): Model => ({ obs: i.shown ?? i.obs, newest: i.obs, view: i.view, legal: new Set<string>(i.legal.map((l) => l.key)), local: i.local, shell: i.shell }),
    update: (_local, msg) => msg,
    onStep: () => ({ up: null }),
    cancel: (local) => (local.up === null ? null : { up: null }),
  },
  // The fight's moments stand as long as they say, and each asks for its sounds; everything else is there at once.
  cues: { panels: () => [], beats: (cue, at) => (cue.t === "event" ? [...cueOf(cue.event, at.before ?? null, at.level), ...sinks(cue.event, at.level)] : []) },
  // The one press that loses the run is asked once more, so a hand presses twice (fight.tsx `useLastPress`).
  gestures: (l, { page }) => ((g): Gesture => (l.key === `${FIGHT}end` && g.kind === "click" && "at" in page && page.at === "fight" && losesRun(page.fight as Fight) ? { ...g, via: [g.at] } : g))(gesture(l.key)),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: (o) => ({ health: o.health, gold: o.gold, deck: o.deck.length }), reach: [], pending: ({ page }) => ("ask" in page ? page.ask : null) },
  views: {
    title: TitlePage,
    run: MapPage,
    fight: FightPage,
    reward: OfferPage,
    rest: RestPage,
    services: { pick: PickPage, shop: ShopPage, event: EventPage, seam: SeamPage },
    ending: EndPage,
    settings: SettingsPage,
    drawers: { deck: DeckDrawer, map: MapDrawer, draw: pileOf("draw"), gone: pileOf("gone") },
    full: ["map"],
    corner: RunCorner,
    route,
    layer: (m) => ((map) => ({ passed: [], open: [], ...(map === undefined ? {} : { map }) }))(mapOf(m)),
    over: () => null,
    stage: () => null,
    keys(e, m, send) {
      if (e.key.toLowerCase() !== "e" || !m.legal.has(`${FIGHT}end`)) return false;
      send({ kind: "act", key: `${FIGHT}end` as ActionKey });
      return true;
    },
  },
});
