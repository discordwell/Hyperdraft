// Every page of the game: that it is drawn, that what it asks can be pressed, and that its words can be read.

import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import type { Gesture } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { thingOf } from "../road/skin/relief/things.ts";
import { sheet } from "../sprites.ts";
import { stopPage, thingPage } from "../wiki.tsx";
import { FORMS, onPage, sheets, tagsWith } from "./on-page.tsx";

const frames = client.frames.scripted();
/** The pages of a run between its fights, and one fight of each kind of question; the fights are swept with every card. */
const stops = frames.flatMap(({ id, save }) => (save === null || id.startsWith("encounter-") ? [] : [{ id, state: save as GameState }]));

// KEEP 12, 7 (2026-12-22)
it("draws every card in hand, laid and offered, and says of it only what the engine's step does", { timeout: 60_000 }, () => {
  const out = sweep(client, game, { expand: 2 });
  expect([out.blind, ...[...out.renders, ...out.says].map((f) => `${atLine(f)}: ${f.message}`)]).toEqual([null]);
  expect(Math.min(out.pages, out.claims.read)).toBeGreaterThan(0);
});

// KEEP 12 (2026-12-22)
it("draws every other page there is, on a desk and on a phone", () => {
  const blank: string[] = [];
  for (const frame of frames) {
    if (frame.id.startsWith("encounter-")) continue;
    const p = onPage(frame.save as GameState | null);
    client.frames.place(frame.tags, (input) => p.store.send(input));
    p.store.settleNow();
    for (const on of FORMS) {
      const html = p.html(on);
      if (!html.includes("data-region=") || html.replace(/<style>.*?<\/style>|<[^>]*>/gs, "").trim() === "") blank.push(`${frame.id} on a ${on}`);
    }
  }
  expect(blank).toEqual([]);
});

// KEEP 12 (2026-12-22)
it("has a picture and a page of the wiki for every card, relic, foe and stop", () => {
  const { cards, relics, enemies, map } = game.content, wants: string[] = [], picture = (key: string): string => client.art.picture(key) ?? "undefined";
  // What nobody has painted is drawn from its name as a stretch of coast, and a card by what it does.
  const painted = (key: string) => picture(key).includes(".webp");
  for (const { id, name } of Object.values(cards)) if (/NaN|undefined/.test(decodeURIComponent(picture(`card/${id}`))) || ![`c:${id}`, `t:${name.toLowerCase()}`].includes(thingPage(`Play ${name}`) ?? "")) wants.push(name);
  for (const { id, name } of Object.values(relics)) if (!painted(`relic/${id}`) || thingPage(name) !== `r:${id}`) wants.push(name);
  for (const { id, name } of Object.values(enemies)) if (sheet(`enemy/${id}`) === null || !thingPage(name)?.startsWith("e:")) wants.push(name);
  // The map names two of a kind, and that led to the page of dark water (2026-12-24).
  if (thingPage("Ambush: 2 Dewbells") !== thingPage("Dewbell")) wants.push("Ambush: 2 Dewbells");
  for (const kind of Object.keys(map!.kinds)) if (stopPage(kind) === null || (kind !== "fight" && thingOf(kind) === thingOf("fight"))) wants.push(kind);
  expect(wants).toEqual([]);
});

/** A tag that a selector of attributes, `[a="b"][c="d"]`, finds. */
const finds = (html: string, selector: string): boolean => {
  const asks = [...selector.matchAll(/\[([^\]]+)\]/g)].map(([, one]) => ` ${one}`);
  return tagsWith(html, asks[0]!.trim()).some((tag) => asks.every((one) => tag.includes(one)));
};
const steps = (g: Gesture): readonly string[] => (g.kind === "drag" ? [g.from, g.to] : g.kind === "click" ? [...(g.via ?? []), g.at] : []);
// KEEP 10 (2026-12-22)
it.each(FORMS)("has every action of every page under a finger on a %s, and on a phone nothing is taken before it is read", (on) => {
  const wrong: string[] = [], kinds = new Set<string>();
  for (const { id, state } of stops) {
    const p = onPage(state), { obs } = p.store.getSnapshot().model, html = p.html(on);
    // It asks the page itself whether it is a phone's.
    vi.stubGlobal("document", { querySelector: () => (on === "phone" ? {} : null) });
    const gestures = client.engine.legal(obs!).map((l) => ({ l, gesture: client.gestures!(l, obs!) }));
    vi.unstubAllGlobals();
    for (const { l, gesture } of gestures) {
      const [first = "", second] = steps(gesture);
      kinds.add(l.action.t);
      // A drag's two ends are there at once; of a press that another brings, the first.
      if (gesture.kind === "drag" ? !finds(html, first) || !finds(html, second!) : !steps(gesture).some((at) => finds(html, at))) wrong.push(`${id}, ${l.key}: nothing at ${first}`);
      if (on === "phone" && /^(buy|take|removeCard|upgrade|travel|chooseCard)/.test(l.key) && finds(html, `[data-action-key="${l.key}"]`)) wrong.push(`${id}, ${l.key}: taken at the first press`);
    }
  }
  expect(wrong).toEqual([]);
  for (const kind of ["play", "endTurn", "chooseCard", "takeCard", "takeRelic", "buyCard", "removeCard", "offDuty", "mech", "travel"]) expect([...kinds]).toContain(kind);
});

// KEEP 51 (2026-12-24): what stands still is fitted to a card or lies in a drawing.
it("lets every size of its own sheets follow the player's size of the words", () => {
  const css = new Set([...sheets(), ...stops.flatMap(({ state }) => FORMS.flatMap((on) => [...onPage(state).html(on).matchAll(/<style>(.*?)<\/style>/gs)].map((m) => m[1]!)))]);
  const sizes = [...css].flatMap((one) => [...one.replace(/\/\*.*?\*\//gs, "").matchAll(/([^{}]*)\{([^{}]*)\}/g)]).flatMap(([, on, says]) => [...says!.matchAll(/font-size: ?([^;]+)/g)].map(([, size]) => ({ on: on!.trim(), size: size! })));
  const follow = sizes.filter(({ size }) => /--text-more|--fs-|em\b|%|inherit/.test(size)), still = sizes.filter((x) => !follow.includes(x) && !/card|\.ph-(cost|name)|\.lights-n|\.quay-n|data-fx|\.tip /.test(x.on));
  expect(still).toEqual([]);
  expect(follow.length).toBeGreaterThan(sizes.length / 2);
});

// KEEP 22 (2026-12-23): which card is pointed at is the browser's to say; at rest it is the first.
it("shows a card of a list large in one place beside the list, and at an upgrade what it becomes", () => {
  const cove = stops.find(({ state }) => client.engine.legal(client.engine.observe(state as never)).some((l) => l.key === "offDuty:study"))!, p = onPage(cove.state);
  p.press("offDuty:study");
  const html = p.html("desk"), listed = tagsWith(html, "data-listed"), from = html.indexOf('data-region="beside"'), place = html.slice(from, html.indexOf("data-listed", from));
  expect(listed.length).toBeGreaterThan(3);
  expect(tagsWith(html, 'data-region="beside"')).toHaveLength(1);
  const large = [...place.matchAll(/transform:scale\(([\d.]+)\)/g)].map((m) => Number(m[1]));
  expect(large).toHaveLength(2);
  expect(Math.min(...large)).toBeGreaterThan(1);
  expect(place.match(/data-tier="(\d)"/g)).toEqual(['data-tier="0"', 'data-tier="1"']);
});
