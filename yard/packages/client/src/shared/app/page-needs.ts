// Which page a snapshot draws, and what of it he sees first (hold.ts): the pictures it stands on, each by its small copy where
// it has one (assets/small-copy.ts), and its parts of the script.

import type { CaseId, Content } from "@yard/core";
import { leadBringers } from "@yard/content-noir";
import { face, filesOf, homeAt, inHand, sceneKeys, shopAt } from "../assets/next.ts";
import { knowsAll } from "../assets/resolve.ts";
import BLOCK from "../ui/his/block.webp";
import LEAF from "../ui/his/leaf.webp";
import type { Needs } from "./hold.ts";
import { room9Scene, sitsIn } from "../../run/room9-scenes.ts";
import { stockNext } from "./fetch-ahead.ts";
import { BETWEEN, FIGHT, PICTURES, STAGE } from "./parts.ts";
import type { Snapshot, Store } from "./store.ts";

/** Whoever waits for an answer this morning, where he is met (run/hub/Hub.tsx). */
const callerOf = (s: Snapshot) => (s.obs?.screen.view === "board" && !["close", "walk"].includes(s.hub.at) ? s.obs.screen.caller : undefined);

/** The page a snapshot draws; what opens over it and what it tells are the page's own. */
export const nameOf = (s: Snapshot): string =>
  JSON.stringify([s.session, s.screen, s.screen === "board" ? [s.hub.at, s.ask, s.resting, callerOf(s)?.name] : null, s.screen === "encounter" ? s.encounter?.case.id : null, s.drawer !== null && BETWEEN.got() === null]);

const NOTHING: Needs = { parts: [], files: () => [] };
/** The tables that know every picture, for a run that goes on past the opening's. */
const tables = () => (knowsAll() ? [] : [PICTURES]);
const small = (keys: readonly string[]): string[] => keys.map((k) => `small/${k}`);
/** Bodies come with the stage that draws them. */
const drawnByStage = (k: string): boolean => /^(?:bodies|relief|char|person)\//.test(k);

/** A case's fight, before it is dealt or as it stands: its place, the faces on the plates, and the cards he may hold. */
export function fightNeeds(content: Content, act: number, id: string, cards: readonly string[]): Needs {
  const plate = content.cases[id as CaseId]?.place.plate;
  return { parts: [FIGHT, STAGE, ...tables()], files: () => filesOf([...(plate === undefined ? [] : [plate]), ...inHand(cards), ...sceneKeys(content, id).opens.filter((k) => !drawnByStage(k))], act) };
}

/**
 * What the page of a snapshot needs. The run's opening and the pictures between two acts wait for themselves (ready.ts
 * `useStanding`), and what a won fight pays is waited for over the fight (App.tsx).
 */
export function needsOf(store: Store, s: Snapshot): Needs {
  const { obs } = s;
  if (s.screen === "title" || obs === null) return s.drawer === null ? NOTHING : { parts: [BETWEEN], files: () => [] };
  if (s.prologue !== null || s.seam !== null || s.cutscene !== null || s.actCard !== null || s.beatPanel !== null) return NOTHING;
  const act = obs.run.act;
  const fight = () => (s.encounter === null ? NOTHING : fightNeeds(store.game.content, act, s.encounter.case.id, s.encounter.hand.map((c) => c.card)));
  // A lesson is a fight and nothing else.
  if (s.mode === "guided") return fight();
  if (s.mode !== "run") return NOTHING;
  const board = obs.screen.view === "board" ? obs.screen : null;
  /** A page between two fights: his pad and his deck lie on every one of them (ui/His.tsx). */
  const page = (keys: () => readonly string[]): Needs => ({ parts: [BETWEEN, ...tables()], files: () => [LEAF, BLOCK, ...filesOf(keys(), act)] });
  const deck = () => inHand(obs.run.deck.map((c) => c.card));
  const stock = () => stockNext(store.currentSession()).map((k) => (k.startsWith("card/") ? `small/${k}` : k));
  const { office, map } = homeAt(act), [room, host] = shopAt(act);
  /** The shop, and what goes for good there with the papers that burn (run/Fence.tsx). */
  const shop = () => [...small([room, host, "card/up_in_smoke"]), ...stock()];
  switch (s.screen) {
    case "encounter":
      return fight();
    case "study":
      return page(() => [...small(["duty/study"]), ...deck()]);
    case "fence":
      return page(shop);
    case "board": {
      if (s.ask === "study") return page(() => [...small(["duty/study"]), ...deck()]);
      if (s.ask === "fence") return page(shop);
      if (s.hub.at === "close") return page(() => (s.toldPlace == null ? [] : [s.toldPlace]));
      const caller = callerOf(s);
      if (caller?.at !== undefined) return page(() => small([caller.at!]));
      if (caller !== undefined || s.hub.at === "office" || s.hub.at === "file") return page(() => office);
      const leads = (board?.leads ?? []).map((l) => leadBringers[l.lead] as string | undefined), ahead = board?.ahead?.people;
      const awaited = [ahead?.midpoint, ahead?.boss].flatMap((p) => (p?.who == null ? [] : face(p.who.enemy)));
      return page(() => [...map, ...small(leads.filter((by) => by?.startsWith("bust/") === true) as string[]), ...awaited]);
    }
    // Who sits there after a loss, and what lies before him; after a win on Hard, the room (run/end/after.ts).
    case "room9": {
      const scene = room9Scene(s.profile);
      return { parts: [BETWEEN], files: () => filesOf([sitsIn(scene), ...(scene === null ? [] : [`panel/room9.${scene.thing}`])], act) };
    }
    case "over":
      return { parts: [BETWEEN], files: () => (obs.run.difficulty === "hard" ? filesOf(["panel/room9"], act) : []) };
    default:
      return { parts: [BETWEEN], files: () => [] };
  }
}
