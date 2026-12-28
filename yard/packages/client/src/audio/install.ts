// Wires the audio engine to the page (SPEC §8): it hears every timeline cue, and the swing before every blow; the hand on
// the page (hand.ts), the pages as they turn (pages.ts) and what a picture tells (door.ts); it follows the
// presented page for its beds and the presented Drunk for the music's pitch, obeys the settings, hears a skip, and starts
// on the first press. Under ?hooks=1 it installs `window.__yardAudio` for the e2e run.

import type { CardId, Content, EnemyId } from "@yard/core";
import { noirCity } from "@yard/content-noir";
import { pairsMatter } from "../encounter/pairs.ts";
import { faceOf } from "../shared/app/face.ts";
import type { Snapshot, Store } from "../shared/app/store.ts";
import { ahead } from "../shared/assets/ahead.ts";
import { plateKeyOf, plateOf, rainsOn } from "../shared/assets/resolve.ts";
import { STAGGER_AT } from "../shared/theme/weight.ts";
import { endsOnStamp } from "../shared/timeline/blows.ts";
import type { Delivered } from "../shared/timeline/cue.ts";
import { speedFactor } from "../shared/timeline/durations.ts";
import { onFoot } from "../run/on-foot.ts";
import { roomHeard } from "../stage/room-blow.ts";
import { stageReach, stageStands, wayIn } from "../stage/reach.ts";
import type { Doer } from "./sounds/blows.ts";
import type { Where } from "./beds.ts";
import { airOf, bedsFor } from "./beds.ts";
import type { Heard, SoundCtx } from "./cues.ts";
import type { Floor } from "./door.ts";
import { listen } from "./door.ts";
import type { EngineState, Meter, SoundLog } from "./engine.ts";
import { AudioEngine } from "./engine.ts";
import { installHand } from "./hand.ts";
import { isShop, pageOf, pageSounds } from "./pages.ts";
import { swingsFor } from "./swings.ts";
import type { Already } from "./told.ts";
import { SAME, toldSounds } from "./told.ts";

/** What `window.__yardAudio` offers a test. */
export type AudioHooks = {
  /** Every sound asked for since the last drain, and what became of it. */
  drain(): SoundLog[];
  state(): EngineState;
  /** The output's peak in dBFS and the music's deepest duck in dB since the last call. */
  meter(): Meter;
  /** Beds that failed to load or play, and any fault in handling a cue. */
  errors(): readonly string[];
};

/** Rain on a page of the city between two cases: on a district's own plate, and on the map where the act's rain is drawn. */
function rainsThere(s: Snapshot): boolean {
  if (s.screen !== "board" || s.obs === null) return false;
  if (s.hub.at === "district") return rainsOn(`bg/district/${s.hub.district}`);
  return s.hub.at === "map" && (noirCity.acts[s.obs.run.act]?.rain.districts.length ?? 0) > 0;
}

export function whereOf(s: Snapshot, content: Content): Where {
  const act = s.obs?.run.act ?? null, there = s.screen === "encounter" ? (s.encounter?.case.id ?? null) : null;
  // The room of the case just closed is known by its picture's name.
  const caseId = there ?? (s.room?.startsWith("bg/case/") === true ? s.room.slice("bg/case/".length) : null);
  return {
    screen: s.screen,
    act,
    tier: there === null ? null : (content.cases[there]?.tier ?? null),
    caseId,
    hub: s.hub.at,
    shop: isShop(s),
    raining: there !== null ? rainsOn(plateKeyOf(there, act ?? 1)) : rainsThere(s),
  };
}

/** Out of doors, under the ground and on the quay he stands on stone; anywhere else on boards. */
const STONE: ReadonlySet<string> = new Set(["air.street", "air.dock", "air.cellar", "air.fire", "air.works", "air.hall"]);

const floorOf = (caseId: string | undefined): Floor => (caseId !== undefined && STONE.has(airOf(caseId)) ? "stone" : "wood");

/** What a cue's sound may read of the page: who strikes with what, what is being played, who still stands. */
function reads(store: Store): (d: Delivered) => Omit<SoundCtx, "nth" | "within" | "actor" | "blow"> {
  const { content } = store.game;
  let playing: CardId | null = null;
  const kind = (uid: number): string | null => store.getSnapshot().knownEnemies.get(uid)?.enemy ?? null;
  const how = (uid: number | "scene"): Doer | null => {
    const now = store.getSnapshot().intents.get(uid === "scene" ? uid : `e${uid}`)?.parts.find((p) => p.part === "hit")?.how;
    if (now !== undefined) return now;
    if (uid === "scene") {
      const s = store.getSnapshot(), id = s.encounter?.case.id, there = id === undefined ? undefined : content.cases[id];
      return there === undefined ? null : roomHeard(plateOf(there.place.plate, there.id, s.obs?.run.act ?? 1));
    }
    // One who hits though his bubble said nothing of it hits as his kind does.
    const def = content.enemies[(kind(uid) ?? "") as EnemyId];
    return (def?.pattern.actions ?? []).find((a) => a.how !== undefined)?.how ?? null;
  };
  const lampsAt = (d: Delivered): number => {
    const ends = endsOnStamp(store.timeline.pending());
    return ends?.how !== "won" ? 0 : (d.view.encounter?.enemies ?? []).filter((e) => !ends.goes.has(e.uid)).length;
  };
  let knelt = false;
  return (d) => {
    const s = store.getSnapshot(), { cue } = d;
    if (cue.t === "event" && cue.event.e === "hit") knelt = cue.blow?.fells === "augie" && cue.event.amount - cue.event.absorbed >= STAGGER_AT;
    if (cue.t === "event" && cue.event.e === "cardMoved" && cue.event.from === "hand" && cue.event.to === "resolving") playing = (faceOf(store, cue.event.card)?.card ?? null) as CardId | null;
    if (cue.t === "block" && cue.block === "play" && cue.edge === "end") playing = null;
    const within = cue.t === "event" || cue.t === "block" ? cue.within : [];
    return {
      content,
      card: within.includes("play") && !within.includes("trigger") ? playing : null,
      how,
      kind,
      ...(cue.t === "event" && cue.event.e === "stepFilled" ? { lamps: lampsAt(d) } : {}),
      knelt,
      gone: (stageReach(store).get()?.foot("augie") ?? null) !== null,
      standing: (d.view.encounter?.enemies.length ?? 0) + (s.stage?.waiting.length ?? 0),
      pairs: s.obs !== null && pairsMatter(content, s.obs.run),
      floor: floorOf(s.encounter?.case.id),
      ...(cue.t === "event" && cue.event.e === "encounterStarted" && !d.snap && s.obs !== null && onFoot(s.obs, content) ? { laid: true as const } : {}),
      screen: s.screen,
    };
  };
}

export function installAudio(store: Store, opts: { readonly hooks: boolean }): AudioEngine {
  const content = store.game.content;
  const tl = store.timeline;
  const engine = new AudioEngine(store.getSnapshot().settings);
  const read = reads(store);
  const last: Record<Already, number> = { hand: Number.NEGATIVE_INFINITY, page: Number.NEGATIVE_INFINITY, gain: Number.NEGATIVE_INFINITY };
  // A card gained is told by its event and by the picture of it that flies: the first of the two is heard.
  let flew = Number.NEGATIVE_INFINITY;
  const hear = (what: Already | "picture", { sound, ...more }: Heard) => {
    if (what !== "picture") last[what] = performance.now();
    engine.hear({ id: sound, ...more }, what);
  };
  // A fault in sound must never stop the replay the other listeners draw: it is reported, and the cue goes on.
  tl.subscribe((d) => {
    try {
      const rate = tl.playRate(), gained = d.cue.t === "event" && d.cue.event.e === "cardGained", c = { ...read(d), flown: performance.now() - flew < SAME.gain };
      if (gained) last.gain = performance.now();
      const played = d.cue.t === "event" && d.cue.event.e === "cardMoved" ? (faceOf(store, d.cue.event.card)?.card ?? null) : null;
      const swings = swingsFor(d, tl.pending(), rate, { how: c.how, kind: c.kind, role: (uid) => content.enemies[(c.kind(uid) ?? "") as EnemyId]?.role ?? "", card: played });
      if (d.cue.t === "block" && d.cue.block === "endTurn" && d.cue.edge === "start" && !d.snap) hear("hand", { sound: "turn.end" });
      engine.onCue(d, c, (tl.progress().t - d.at) / rate, speedFactor[tl.speed] / rate, swings);
    } catch (e) {
      engine.noteError(`cue ${d.seq}: ${String(e)}`);
      console.error("audio:", e);
    }
  });
  listen((name, told) => {
    const heard = toldSounds(name, { floor: floorOf(store.getSnapshot().encounter?.case.id), ...told }, (what) => performance.now() - last[what]);
    if (name === "fly") flew = performance.now();
    for (const h of heard) hear("picture", h);
  });
  installHand(store, document, (h) => hear("hand", h));
  let settings = store.getSnapshot().settings;
  let rate = 1;
  let page = pageOf(store.getSnapshot());
  // What is heard is the page on the glass, and while that one waits for the next (shared/app/hold.ts) the next one's music has not begun:
  // its 190 KB lay before the pictures it was to be heard under.
  let drawn = store.drawn;
  const follow = () => {
    const s = drawn.getSnapshot();
    if (s.settings !== settings) {
      settings = s.settings;
      engine.setSettings(settings);
    }
    const now = pageOf(s, wayIn(store).get() === "outside");
    for (const h of pageSounds(page, now)) hear("page", h);
    page = now;
    engine.setBeds(bedsFor(whereOf(s, content)));
    engine.setDrunk(s.view?.encounter?.drunk ?? 0);
    // A first press during a replay runs the rest at 4 times speed: that is a skip too (SPEC §6.10, §8.7).
    const r = tl.playRate();
    if (r > rate) engine.skip();
    rate = r;
  };
  let leaves = drawn.subscribe(follow);
  store.subscribe(() => {
    if (store.drawn === drawn) return;
    leaves();
    drawn = store.drawn;
    leaves = drawn.subscribe(follow);
    follow();
  });
  follow();
  // A page may open on a fight (a door its address names, a run begun on a newer build), and its first press lift a card: its
  // sounds are drawn while the hand is dealt, once nothing the page shows is still on its way.
  const stands = stageStands(store);
  stands.heard(() => {
    if (stands.get()) void ahead.settled().then(() => engine.draw());
  });
  // SPEC §7.9: the first press starts the context; later presses resume one the system suspended.
  // iOS Safari counts a touch's end, not its start, as the gesture that may start sound.
  const unlock = () => engine.unlock();
  for (const type of ["pointerdown", "pointerup", "touchend", "keydown"] as const) window.addEventListener(type, unlock, { capture: true });
  document.addEventListener("visibilitychange", () => engine.shown(document.visibilityState !== "hidden"));
  if (opts.hooks) {
    const hooks: AudioHooks = { drain: () => engine.drain(), state: () => engine.state(), meter: () => engine.meter(), errors: () => engine.errors() };
    (window as unknown as { __yardAudio: AudioHooks }).__yardAudio = hooks;
  }
  return engine;
}
