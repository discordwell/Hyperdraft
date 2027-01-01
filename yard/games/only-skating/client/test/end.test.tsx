// The end of a run (end.tsx): what is counted as it is played and said of it, the ending a won one is told, who waits in the
// next one (next-up.tsx), what is kept of it, the whole road behind its map (road.tsx), and the end of an act.

import { expect, it, vi } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, NEW_PROFILE, newRun, seed } from "../../../../packages/core/src/index.ts";
import type { RunLog } from "../../../../packages/protocol/src/index.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { sendOf } from "../../../../packages/shell/src/app/store.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { tellRun } from "../../../../packages/shell/src/kept/tell.ts";
import { RunLogBox } from "../../../../packages/shell/src/session/runlog.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { LINE, LINE_EV } from "../../mechanics/types.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { art } from "../art.tsx";
import { bestOf, runSaid } from "../counted.ts";
import { DEATHS, deathKey } from "../deaths.ts";
import { NEW_DIARY, diaryAfter, endingOf } from "../diary.ts";
import { Keeps } from "../end.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { NextUp } from "../next-up.tsx";
import { nextPictures } from "../next.ts";
import { overNeeds, overPictures, pictureStands, toldAs } from "../over.tsx";
import { offerOf, readHub } from "../shape.tsx";
import { seamFromContent } from "../slice.tsx";
import { FORMS, boxAt, elements, frame, live, markup, opened, scripted, storeAt } from "./page.tsx";

const desk = boxAt("desk"), hardRun = (n: number, profile = NEW_PROFILE): GameState => newRun(game, { seed: seed(n), difficulty: "hard", profile });

it("the biggest landing is the line landed at a turn's end, and stays through a smaller one", () => {
  type Step = Parameters<typeof bestOf>[0];
  const lands = [{ foe: 1, landing: { deals: 420, fells: [] } }, { foe: 2, landing: { deals: 90, fells: [2] } }], foe = (uid: number, name: string, hp: number, maxHp: number) => ({ uid, name, hp, maxHp, enemy: name, intent: null });
  const step = (key: string): Step => ({ key, shown: [], before: { screen: { view: "encounter", case: { id: "a4_park" }, enemies: [foe(1, "Her Highness", 700, 1300), foe(2, "Bailiff 1", 20, 20)], mech: { line: { lands }, debt: {} } } }, after: { screen: { view: "encounter" } } }) as unknown as Step;
  const one = bestOf(step("endTurn:land:1"), null);
  expect(one).toEqual({ deals: 420, on: "Her Highness", of: 1300 });
  for (const key of ["endTurn:land:2", "endTurn:ride"]) expect(bestOf(step(key), one), key).toEqual(one);
});

// Regression (a player's evening on Hard, 2026-12-24): a run lost at its last fight was told no number at all, and one won had its biggest landing large.
it.each(FORMS)("a lost run is told its biggest landing in every act, and nothing of it where she never landed (%s)", (form) => {
  const lost = frame("ending-lost"), says = (act: number, best: object | null): string => markup(storeAt({ ...lost, run: { ...lost.run, act }, diary: { ...NEW_DIARY, best } } as unknown as GameState), boxAt(form));
  for (const act of [1, 2, 3, 4]) {
    expect(says(act, { deals: 41_865, on: "Her Highness", of: 9000 }).replace(/<style.*?<\/style>/gs, "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " "), `act ${act}`).toMatch(/You lost .*Your biggest landing: 41,865 on Her Highness/);
    expect(says(act, null)).not.toContain("biggest-landing");
  }
});

// Regression (2026-12-23, a fresh player): "Greedygut beat you", whose 13 had gone whole into her Block, where the trooper after him felled her.
// Regression (a reader new to it, 2026-12-27): the last page had no name but whom her biggest landing was on.
it("what beat her is whoever's blow took her last health, however much a bigger one hit her Block for, and the last page has his name", () => {
  const s = structuredClone(fightOf(game, fight("a2-trench"), ["kickflip", "kickflip", "ollie", "ollie", "ollie"]));
  s.run.hp = 1;
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const last = game.content.enemies[s.screen.enc.enemies.at(-1)!.enemy]!.name, beat: (string | undefined)[] = [], told: (string | undefined)[] = [];
  for (let block = 0; block < 90; block++) {
    const at = structuredClone(s);
    if (at.screen.screen === "encounter") at.screen.enc.player.block = block;
    const r = engine.step(at, "endTurn:ride" as Parameters<typeof engine.step>[1]);
    if (!r.ok || engine.ended(r.log) !== "lost") break;
    const end = { before: engine.observe(at), after: engine.observe(r.state), shown: engine.shown(r.log, engine.observe(at), engine.observe(r.state)) };
    beat.push(runSaid(end.after, end as unknown as Parameters<typeof runSaid>[1]).by?.name);
    const page = storeAt(at);
    page.press("endTurn:ride");
    page.settleNow();
    told.push(/data-region="beat-you"[^>]*>(?:<!-- -->)?([^<]*)/.exec(markup(page, boxAt("desk")))?.[1]);
  }
  // Each in the order they come at her, as her Block takes the ones before.
  const order = beat.filter((x, i) => x !== beat[i - 1]);
  expect([order[0], order.at(-1), order.length > 2]).toEqual(["The foes closing in", last, true]);
  // They closed in: no foe's blow, and no name.
  expect(beat.map((x, i) => (x === "The foes closing in" ? told[i] === undefined : told[i]?.startsWith(x!) === true))).toEqual(beat.map(() => true));
});

// Regression (2026-12-27): the words began at the page's left edge, and her biggest landing lay over her. Since 2026-12-31 the painting of how she died lies there.
it.each(FORMS)("the words of a lost run stand clear of the painting of how she died (%s)", (form) => {
  const s = structuredClone(fightOf(game, fight("a1-clock"), ["kickflip", "kickflip", "ollie", "ollie", "ollie"]));
  s.run.hp = 1;
  const page = storeAt(s), box = boxAt(form);
  page.press("endTurn:ride");
  page.settleNow();
  const all = elements(markup(page, box)), px = (style: string, what: string): number => Number(new RegExp(`(?:^|;)${what}:([\\d.]+)px`).exec(style)![1]);
  const print = all.find((e) => e.attrs["role"] === "img")!.up!.attrs["style"]!, words = all.find((e) => e.tag === "h1")!.up!.attrs["style"]!;
  expect(print).toContain("rotate(");
  expect(px(print, "left") + px(print, "width")).toBeLessThan(px(words, "left"));
});

// Regression (the public page on a slow line, 1 January 2027): she lay there for four seconds while her last page's pictures came.
it.each(FORMS)("what the last page of a lost run shows is on its way while she may still lose (%s)", (form) => {
  const s = structuredClone(fightOf(game, fight("a1-clock"), ["kickflip", "kickflip", "ollie", "ollie", "ollie"]));
  s.run.hp = 1;
  const page = storeAt(s), soon = nextPictures(engine.observe(s)).slice(0, 8);
  // The place is the stage's, which stands from the fight on.
  const shows = (): readonly string[] => [...new Set([...markup(page, boxAt(form)).matchAll(/ src="([^"]+)"/g)].map((m) => m[1]!))].filter((url) => !url.includes("/bg.")), before = shows();
  page.press("endTurn:ride");
  page.settleNow();
  const fresh = shows().filter((url) => !before.includes(url));
  expect(fresh.length).toBeGreaterThan(1);
  expect(fresh.filter((url) => !soon.includes(url))).toEqual([]);
});

// Whoever can fell her has his painting, but for those the gods send, who are still to be drawn: where a file is missing the page says nothing of it, and is the old one.
it("every painting of how she dies is there", () => {
  expect(DEATHS.filter((d) => art.picture(deathKey(d)) === null)).toEqual([]);
});

it("a run won at the Last Park ends on the secret page where the line skated with Velvet, else on Down at Last, and is told it each time; a scene of the road is told once in a browser", () => {
  const before = engine.observe(frame("last")), after = engine.observe(frame("ending-secret")), skated = [{ e: "mech", by: LINE, ev: LINE_EV.skated, n: 1 }], ends = (shown: readonly object[]) => endingOf({ before, after, shown } as never);
  expect([ends(skated), ends([])]).toEqual(["a4-free", "a4-down"]);
  const pictures = (id: string, told: ReadonlySet<string>) => {
    const store = storeAt(frame(id));
    client.frames.place(scripted().find((f) => f.id === id)!.tags, (i) => store.send(i));
    return overPictures({ ...store.getSnapshot().model, shell: { told } });
  };
  const none = new Set<string>(), road = pictures("scene-a1-home", none), won = pictures("ending-secret", none), told = new Set([...road, ...won].map(toldAs));
  expect([road.length > 0, won[0]?.picture]).toEqual([true, "scene/a4-free"]);
  expect([pictures("scene-a1-home", told), pictures("ending-secret", told)]).toEqual([[], won]);
});

// Regression (the pages looked at on a phone, 2026-12-31): a picture over the whole window asked React for one thing less than the one before it, and on a phone
// the game stopped on the last three pages of the good ending. Each was fine by itself: what breaks is the step from one to the next on a page that stays.
it.each(FORMS.flatMap((form) => ["ending-secret", "ending-down"].map((id) => [id, form] as const)))("%s is gone through to its last picture on a page that stays (%s)", async (id, form) => {
  for (const each of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(each, () => 0);
  vi.stubGlobal("Image", class { src = ""; });
  const page = opened(scripted().find((f) => f.id === id)!), pages = overPictures(page.getSnapshot().model).length, box = boxAt(form);
  function Over() {
    const { model } = useSnap() as unknown as ReturnType<typeof page.getSnapshot>, over = client.views.over(model);
    return over === null ? null : <over.view box={box} model={model} send={sendOf(page)} />;
  }
  const on = await live(page, form, <Over />), shows = (): string[] => on.of("button").map((x) => String(x["data-control"]));
  for (let n = 1; n < pages; n++) {
    await on.after(() => void page.send({ kind: "local", msg: { t: "scene" } }));
    expect(shows(), `picture ${n + 1} of ${pages}`).toContain("scene-continue");
  }
  expect(pages).toBeGreaterThan(3);
});

// Regression (a film of the last blow, 2026-12-31): the picture of a boss's end came down as she pressed, and he fell behind it.
it("the picture of a boss's end waits until he is seen to have fallen", () => {
  const s = structuredClone(fightOf(game, fight("a1-clock"), ["kickflip", "kickflip", "ollie", "ollie", "ollie"]));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const [boss] = s.screen.enc.enemies;
  boss!.hp = 1;
  const page = storeAt(s), stands = (): boolean => pictureStands(page.getSnapshot().model);
  page.press(page.getSnapshot().legal.find((l) => (l.key as string).startsWith("play:"))!.key as string);
  page.settleNow();
  page.setSettings({ speed: "normal" });
  page.press(`endTurn:land:${boss!.uid}`);
  expect(page.obs()!.screen.view).not.toBe("encounter");
  expect(stands()).toBe(false);
  page.settleNow();
  expect(stands()).toBe(true);
});

// The owner, 2026-12-24: "we should store run histories locally but only on demand".
it("KEEP THIS RUN keeps the run at one press, and is then the way to its page", async () => {
  const clock = new ManualClock(), storage = memoryStore(), runlog = new RunLogBox({ ns: client.ns, storage, url: null, transport: { post: () => Promise.resolve(200), beacon: () => true }, commit: null, now: () => 1, randomId: () => "0000-kept-0001", enabled: true });
  const store = storeAt(null, { clock, storage, runlog });
  store.newRun("hard", { seed: 3, intro: false });
  for (let i = 0; i < 60 && store.obs()!.screen.view !== "over"; i++) {
    store.settleNow();
    clock.advance(1_000);
    expect(store.press("endTurn:ride")).toBeNull();
  }
  store.settleNow();
  const page = await live(store, "desk", <Keeps on="kerb" box={desk} />);
  expect(store.shelf.runs()).toEqual([]);
  await page.point("data-control", "keep-run");
  await page.click();
  const [run] = store.shelf.runs();
  expect(run).toMatchObject({ result: "lost", difficulty: "hard" });
  await page.point("data-control", "kept-open");
  await page.click();
  expect(store.getSnapshot().shell.drawer).toBe(`kept:${run!.runId}`);
});

// Regression (somebody new to it, 2026-12-25): of eight gifts of the gods taken in a run only the one that heals was told.
it("a kept run tells every gift she takes where she took it, and among what she ended with", () => {
  const first = frame("rest-offer"), gifts = offerOf(engine.observe(first) as never).filter((h) => readHub(h.key as string)?.t === "take");
  expect(gifts.length).toBeGreaterThan(1);
  for (const { key, name } of gifts) {
    const header = { game: client.id, build: { schema: engine.schema, contentHash: engine.contentHash(null) }, setup: { seed: 1, difficulty: "hard" }, start: stateHash(first) };
    const steps = tellRun({ ...client, begins: () => first } as never, { header, actions: [{ t: "act", key: key as string }], footer: null } as unknown as RunLog, null);
    let told = steps.next();
    while (told.done !== true) told = steps.next();
    const { stops, relics, end } = told.value!.story, named = (ids: readonly string[] = []) => ids.map((r) => relics[r]!.name);
    expect(stops.flatMap((s) => s.parts).flatMap((p) => named(p.got?.relics))).toEqual([name]);
    expect(named(end!.relics)).toContain(name);
  }
});

// What the page promises by showing him: the next run is another one.
it("whoever waits in the next run is on the page of a lost one, is the one of the run that begins, and never the one she has just fallen to", async () => {
  const store = storeAt(frame("ending-lost"), { storage: memoryStore() }), page = await live(store, "desk", <NextUp box={desk} difficulty="hard" />);
  const shown = page.of("span").filter((k) => k["data-region"] === "next-up").map((k) => k["data-case"]);
  store.newRun("hard", { intro: false });
  expect(shown).toEqual([store.obs()!.run.map!.stops.find((s) => s.kind === LAST_STOP)!.case]);
  const act1 = (s: GameState): CaseId => s.run.deal!.places[1]!.boss!;
  for (let n = 1; n <= 20; n++) {
    const was = hardRun(n), him = act1(was), lost = { ...was, run: { ...was.run, closed: [him], lastEncounter: { case: him } }, screen: { screen: "over", result: "lost" } };
    expect(act1(hardRun(n + 900, engine.profiles.afterRun(NEW_PROFILE, lost as never, "lost") as never))).not.toBe(him);
  }
});

// Regression (a player's evening on Hard, 2026-12-24): the map of a run lost in the Last Park had two stops on it, of the thirty she had come.
it("the road behind the map of a run that has ended is every act she came through, each as she left it", () => {
  const run = hardRun(3), at = (row: number) => run.run.map!.stops.find((s) => s.row === row)!.id;
  const first = { ...run, run: { ...run.run, map: { ...run.run.map!, at: at(2), path: [at(0), at(1), at(2)] } } } as GameState, before = engine.observe(first as never), after = engine.observe({ ...first, run: { ...first.run, act: 2 } } as never);
  const walked = (b: typeof before) => diaryAfter({ key: "x", before, after: b, shown: [], chance: undefined } as never, NEW_DIARY).walked!.map((w) => [w.act, w.stops.at(-1)!.id]);
  expect([walked(before), walked(after)]).toEqual([[], [[1, at(2)]]]);
});

it("the seam between two acts is drawn over the page the step came to, a picture at a time, asks for no painting but the next, and is done once gone through", () => {
  const seam = seamFromContent(1)!, store = storeAt(frame("seam-1")), send = (msg: object) => store.send({ kind: "local", msg } as never);
  send({ t: "seamOf", act: 1 });
  for (const [i, { lines, picture }] of seam.entries()) {
    const { model } = store.getSnapshot(), Over = client.views.over(model)!, box = boxAt("desk");
    expect([Over.name, overNeeds(`over:${Over.name}`, model)]).toEqual([`scene:${i + 1}`, filesOf(art, picture!)]);
    expect(elements(markup(store, box, <Over.view box={box} model={model} send={() => {}} />)).some((e) => e.text.includes(lines[0]!.text))).toBe(true);
    send({ t: "scene" });
  }
  expect([seam.length > 1, store.getSnapshot().model.seam]).toEqual([true, null]);
});
