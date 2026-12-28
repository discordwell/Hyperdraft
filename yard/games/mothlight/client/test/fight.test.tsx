// What the page of a fight says before a press, held against what the press does.

import { expect, it } from "vitest";
import type { ActNo, GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { LIGHT_TRIAL, lanternOf, spendGives, wickOf } from "../../mechanics/wick.ts";
import { begin, enc, fight, legal, page, play, withEnergy } from "../../test/table.ts";
import { RecordingWorld } from "../../../../packages/shell/node/audio-world.ts";
import { installAudio } from "../../../../packages/shell/src/audio/install.ts";
import type { Beat } from "../../../../packages/shell/src/game.ts";
import { playable } from "../../../../packages/shell/src/game.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import type { Shape } from "../engine.tsx";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { On } from "./on-page.tsx";
import { outcomeOf } from "../outcome.tsx";
import { flat, turnEndOf } from "../turn-end.ts";
import { FORMS, onPage } from "./on-page.tsx";

const text = (html: string): string => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
/** What the page says a card would do to one: `e1`, or `hero` for Pip. */
function saidOver(html: string, id: string) {
  const [, all = ""] = new RegExp(`data-outcome="${id}"[^>]*>(.*?)</span></span>`).exec(html) ?? [], words = text(all.split("<span data-")[0]!);
  const of = (what: string): number | null => { const m = new RegExp(`${what}[^>]*>(?:(?!</span>).)*?([−+]?)(\\d+)(?:</span>|$)`).exec(all); return m === null ? null : Number(m[2]) * (m[1] === "−" ? -1 : 1); };
  return { lost: Number(/−(\d+)/.exec(words)?.[1] ?? 0), falls: words.endsWith("falls"), up: of("data-gets-up"), block: of("data-block-left"), gets: (glyph: string) => of(`data-gets="${glyph}"`) ?? 0, goesOn: [...all.matchAll(/data-goes-on="([^"]*)"/g)].map((m) => m[1]!) };
}
/** What stands over a foe: the signs of its next move. */
const signOver = (html: string, id: string): string => {
  const from = html.indexOf(`data-intent-of="${id}"`), row = html.slice(from, html.indexOf("data-plate-of=", from));
  return [...row.matchAll(/data-chip-glyph="[^"]+"(?: data-chip-(?:n|times|misses)="[^"]*")*/g)].map((m) => m[0]).join(" ");
};
const endButton = (html: string): string => /<button[^>]*data-control="end-turn".*?<\/button>/.exec(html)?.[0] ?? "";
const endWords = (html: string): string => text(endButton(html));
const energyOn = (html: string): number => Number(/data-value-of="energy">(\d+)/.exec(html)?.[1]);
/** The lantern on the page is lit: a win now keeps it so. */
const keepsLight = (html: string): boolean => /data-region="lantern"[^>]*data-lit/.test(html);
const stillLit = (won: GameState): boolean => lanternOf(won.run).last !== "out" && lanternOf(won.run).lit > 0;

/** What a press does, by the engine alone; `unsure` from the first card on that nobody has seen. */
function done(state: GameState, key: string) {
  const r = step(game, state, legalAction(game, state, key)!.action);
  if (!r.ok) throw new Error(`${key} is refused`);
  const events: readonly GameEvent[] = flat(r.events), unseen = events.findIndex((e) => e.e === "cardMoved" && e.from === "unseen"), ends = events.findIndex((e) => e.e === "encounterEnded");
  return { after: r.state, log: r.events, unsure: unseen >= 0 && (ends < 0 || unseen < ends) };
}

/** Where the page with this card held says something else than playing it does. */
function heldAgainstPlayed(on: On, state: GameState, key: string, rest: string): { readonly wrong: readonly string[]; readonly after: GameState; readonly page: string; readonly known: boolean } {
  const [, uid, at = "stage"] = key.split(":"), was = page(state), { after, unsure } = done(state, key), won = after.screen.screen !== "encounter", held = onPage(state).held(Number(uid), at, on), html = won ? "" : onPage(after).html(on);
  const wrong: string[] = [], check = (what: string, says: unknown, does: unknown) => { if (says !== does) wrong.push(`${what}: says ${says}, does ${does}`); };
  if (unsure) return { wrong, after, page: html, known: false };
  if (won) {
    if (after.run.hp > 0) { check("wins", endWords(held).includes("You win"), true); check("the light after the win", keepsLight(held), stillLit(after)); }
    return { wrong, after, page: html, known: true };
  }
  const is = page(after), pip = saidOver(held, "hero");
  check("Pip's health", pip.gets("health") - pip.lost, after.run.hp - state.run.hp);
  check("Pip's Block", pip.gets("guard"), Math.max(0, is.block - was.block));
  check("Pip's Flame", pip.gets("grit"), (is.statuses["grit"] ?? 0) - (was.statuses["grit"] ?? 0));
  for (const e of was.enemies) {
    const says = saidOver(held, `e${e.uid}`), left = is.enemies.find((x) => x.uid === e.uid);
    check(`${e.name} falls`, says.falls || says.up !== null, left === undefined);
    if (says.up !== null) check(`${e.name} gets up again`, is.enemies.some((x) => x.hp === says.up), true);
    if (left === undefined) continue;
    check(`${e.name}'s health`, says.gets("health") - says.lost, left.hp - e.hp);
    if (says.block !== null || !(says.lost > 0 && left.block === 0)) check(`${e.name}'s Block`, says.block ?? e.block + says.gets("guard"), left.block);
    for (const mark of ["bleeding", "exposed", "shaken"] as const) check(`${e.name}'s ${mark}`, says.gets(mark), Math.max(0, (left.statuses[mark] ?? 0) - (e.statuses[mark] ?? 0)));
    check(`${e.name}'s sign`, signOver(held, `e${e.uid}`), signOver(html, `e${e.uid}`));
  }
  // Who comes for the ones it fells stands on no page yet: what goes on into them is said over the last to fall (KEEP 80).
  const came = is.enemies.filter((e) => !was.enemies.some((x) => x.uid === e.uid) && !was.enemies.some((x) => saidOver(held, `e${x.uid}`).up === e.hp));
  const onto = was.enemies.flatMap((e) => saidOver(held, `e${e.uid}`).goesOn).at(-1);
  if (came.some((e) => e.hp < e.maxHp) || onto !== undefined) check("what goes on into who comes", onto, came.map((e) => e.maxHp - e.hp).join(" "));
  if (is.pending !== null) return { wrong, after, page: html, known: true };
  check("End turn", endWords(held), endWords(html));
  check("End turn goes by the card", / data-would=""/.test(endButton(held)), endWords(held) !== endWords(rest));
  check("energy", energyOn(held), is.energy);
  return { wrong, after, page: html, known: true };
}
/** Where End turn says something else than ending the turn does. */
function endAgainstEnded(state: GameState, html: string): readonly string[] {
  const says = endWords(html), { after, unsure } = done(state, "endTurn:"), lost = state.run.hp - after.run.hp, n = Number(/−(\d+)/.exec(says)?.[1] ?? 0);
  if (unsure && after.screen.screen !== "encounter") return [];
  const right = after.screen.screen === "over" || after.run.hp <= 0 ? says.includes("You will fall") : after.screen.screen !== "encounter" ? says.includes("You win") && keepsLight(html) === stillLit(after) : /or more|unknown/.test(says) ? lost >= n : says.includes(n > 0 ? "health" : "No damage") && lost === n;
  return right ? [] : [`End turn: says ${says}, and the turn's end costs ${lost} and leads to ${after.screen.screen}`];
}

const ROOMS = Object.keys(game.content.cases).map((id) => id.replace("moth_", ""));
const CARDS = Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [c.id as string] : [c.id as string, `${c.id}+`])).map((id) => id.replace("moth_", ""));
/** How the foes of a room stand: whole, and Pip rich; or one blow from falling, and Pip short of everything. */
const STANDS = { whole: { energy: 30, hp: 500 }, low: { energy: 4, hp: 25 } } as const;
let dealt = 0;
function laid(room: string, stand: keyof typeof STANDS): GameState {
  const { energy, hp } = STANDS[stand], cards = Array.from({ length: 6 }, () => CARDS[dealt++ % CARDS.length]!);
  const state = withEnergy(fight([...cards, "twins", "stream", ...Array.from({ length: 6 }, () => "fold")], { room, foes: [], lit: 1, hp }), energy);
  if (stand === "low") for (const [i, e] of enc(state).enemies.entries()) { e.hp = 1 + 8 * i; e.statuses["bleeding"] = 4 * ((dealt / 6 + i) % 2); }
  else enc(state).player.statuses["bleeding"] = (dealt / 6) % 3;
  return state;
}

// KEEP 7, 8, 43 (2026-12-23): End turn said the cost without the card held, or a cost though the card held wins.
it.each(FORMS)("on a %s, in every room, a card held says what playing it does, and End turn what ending the turn does", (on) => {
  const wrong: string[] = [], told = new Set<string>();
  let plays = 0;
  for (const [i, room] of ROOMS.entries()) {
    let state = laid(room, (i % 2 === 0) === (on === "desk") ? "whole" : "low"), html = onPage(state).html(on);
    for (let n = 0; n < 6 && state.screen.screen === "encounter"; n++) {
      const { pending, hand } = page(state), keys = legal(state);
      if (pending !== null) {
        state = play(state, keys[0]!);
        html = state.screen.screen === "encounter" ? onPage(state).html(on) : "";
        continue;
      }
      wrong.push(...endAgainstEnded(state, html).map((what) => `${room}, ${hand.map((c) => c.name).join(", ")}: ${what}`));
      told.add(endWords(html).replace(/[\d−]+/g, "N"));
      const can = keys.filter((k) => k.startsWith("play:")), key = can[(n * 7 + i) % can.length];
      if (key === undefined) break;
      const r = heldAgainstPlayed(on, state, key, html), { name } = hand.find((c) => String(c.uid) === key.split(":")[1])!;
      wrong.push(...r.wrong.map((what) => `${room}, ${name} (${key}): ${what}`));
      if (r.known) plays++;
      [state, html] = [r.after, r.page];
    }
  }
  expect(wrong).toEqual([]);
  expect(plays).toBeGreaterThan(2 * ROOMS.length);
  for (const words of ["N health", "No damage", "You will fall", "You win"]) expect([...told].join("; ")).toContain(words);
});

// KEEP 80 (2026-12-28).
it.each(FORMS)("on a %s, a card held over the last to fall says what goes on into each who comes next", (on) => {
  for (const [room, left] of [["2_beacon", 6], ["2_shore", 2], ["2_organ", 9], ["3_beacon", 9]] as const) {
    const state = withEnergy(fight(["sluice+", "beam", "bow+", "wake", "fold", "fold", "fold", "fold"], { room, foes: [left], lit: 1, relics: ["clock"] }), 5), html = onPage(state).html(on);
    enc(state).enemies.splice(1);
    for (const key of ["play:1", "play:2:e1", "play:3:e1"]) {
      const [, uid, at = "stage"] = key.split(":");
      expect(saidOver(onPage(state).held(Number(uid), at, on), "e1").goesOn, `${room}, ${key}`).not.toEqual([]);
      expect(heldAgainstPlayed(on, state, key, html).wrong, `${room}, ${key}`).toEqual([]);
    }
  }
});

// KEEP 43 (2026-12-28): a win that leaves the lantern dark did not say what the next fight pays for it.
it("a win says beforehand whether the dark after it costs something, by a card and by the turn's end", () => {
  for (const [room, next] of [["1_deep", "1_beacon"], ["2_mast", "2_beacon"], ["1_beacon", "2_mast"]] as const) for (const key of ["play:1:e1", "endTurn:"]) {
    const state = withEnergy(fight(["firefly", "fold", "fold", "fold", "fold"], { room, lit: 1 }), 3), foes = enc(state).enemies;
    foes.splice(1);
    Object.assign(foes[0]!, { hp: 1, block: 0 }).statuses["bleeding"] = 5;
    const says = key === "endTurn:" ? turnEndOf(state)?.wins?.lantern : outcomeOf(engine.observe(state), key)?.won, after = done(state, key).after;
    after.run.act = Number(next[0]) as ActNo;
    expect(says?.costs ?? false, `${room}, ${key}`).toBe(wickOf(page(begin(after, next)))!.dark);
  }
});

// KEEP 36 (2026-12-24): the Choir Gull showed 13 and hit for 22, the last card having been an attack.
it.each(FORMS)("on a %s, a foe that answers your last card shows both of its blows", (on) => {
  for (const room of ["1_deep", "2_mast", "2_beacon"]) {
    const struck = play(fight(["firefly", "fold", "firefly", "fold", "fold"], { room }), "play:1:e1"), turned = play(struck, "play:2");
    const [after, other] = [struck, turned].map((s) => signOver(onPage(s).html(on), `e${page(s).enemies[0]!.uid}`).split(/ ?data-chip-glyph="last-(?:other|attack)"(?: data-chip-[a-z]+="\d*")* ?/));
    expect(after![0], room).not.toBe(other![0]);
    expect(after, room).toEqual([...other!].reverse());
  }
});

// KEEP 66 (2026-12-22): one read "When dusk, if spark is exactly 1".
it("says of every Power in play what it goes on doing, in its card's own words", () => {
  for (const c of Object.values(game.content.cards)) if (c.type === "habit") {
    let s = withEnergy(fight([c.id.replace("moth_", ""), "fold", "fold", "fold", "fold"]), 9);
    const { text: card } = page(s).hand[0]!;
    s = play(s, "play:1");
    while (page(s).pending) s = play(s, legal(s)[0]!);
    const [, said = ""] = /aria-label="[^"]*, in play: ([^"]*)"/.exec(onPage(s).html("desk")) ?? [];
    expect(said, c.name).not.toBe("");
    expect(said.replace(/ \(\d+ now\)/, "").split(/(?<=\.) /).filter((line) => !card.includes(line)), c.name).toEqual([]);
  }
});

// KEEP 14 (2026-12-24): "falls" was said of the Buoy King on the blow after which he stood there again.
it.each(FORMS)("on a %s, the Buoy King is said to get up again where he does, by a card and by the turn's end", (on) => {
  const by = { card: [] as boolean[], end: [] as boolean[] };
  for (const energy of [1, 2, 3, 4]) {
    const king = withEnergy(fight(["ember", ...Array.from({ length: 6 }, () => "fold")], { foes: [1], hp: 90 }), energy), bled = structuredClone(king), key = "play:1:e1";
    enc(bled).enemies[0]!.statuses["bleeding"] = 4;
    if (legal(king).includes(key)) {
      const after = play(king, key), again = after.screen.screen === "encounter", says = saidOver(onPage(king).held(1, "e1", on), "e1");
      expect([says.falls, says.up], `${energy} energy`).toEqual(again ? [false, page(after).enemies[0]!.hp] : [true, null]);
      by.card.push(again);
    }
    const again = play(bled, "endTurn:").screen.screen === "encounter", html = onPage(bled).html(on);
    expect(endWords(html).includes("You win"), `${energy} energy`).toBe(!again);
    expect(signOver(html, "e1").includes("foe-rights"), `${energy} energy`).toBe(again);
    by.end.push(again);
  }
  for (const all of Object.values(by)) expect(all.filter(Boolean)).toHaveLength(1);
});

/** Presses `key` on the page and collects what `look` sees on it until the step has been shown. */
function seenDuring(p: ReturnType<typeof onPage>, key: string, look: (html: string) => string | undefined, on: On): readonly string[] {
  const seen = new Set<string>();
  expect(p.store.press(key as never)).toBeNull();
  while (p.store.getSnapshot().shell.busy) {
    const s = look(p.html(on));
    if (s !== undefined) seen.add(s);
    p.clock.advance(80);
  }
  return [...seen];
}

// KEEP 43 (2026-12-24): let go of, a card is still to be seen to land, and End turn went back to what it said before.
it.each(FORMS)("on a %s, End turn says of a card let go of what it said of it held, until it has landed", (on) => {
  const state = withEnergy(fight(["fold", "salt"], { room: "1_shore", foes: [1] }), 4), rest = endWords(onPage(state).html(on));
  for (const [key, over] of [["play:1", "stage"], ["play:2:e1", "e1"]] as const) {
    const p = onPage(state, { speed: "normal" }), held = endWords(p.held(Number(key.split(":")[1]), over, on));
    expect(held, key).not.toBe(rest);
    expect(seenDuring(p, key, (html) => endWords(html) || undefined, on), key).toEqual([held]);
  }
});

// KEEP 46 (2026-12-23)
it.each(FORMS)("on a %s, names the card the Everburning Lamp burns, and says of a full hand how many cards it could not take", (on) => {
  const p = onPage(withEnergy(fight(["everlamp", "beam", "fold", "fold", "beam", "comet", "red", "wake"]), 5), { speed: "normal" }), burnt = (html: string) => /data-region="burnt" aria-label="([^"]+)"/.exec(html)?.[1];
  const { name } = game.content.cards["moth_comet" as never] as { readonly name: string };
  expect(["play:1", "play:3", "play:4"].map((key) => seenDuring(p, key, burnt, on))).toEqual([[], [], [`${name} burned.`]]);

  const full = withEnergy(fight(["dance", ...Array.from({ length: 9 }, () => "fold")]), 5), { piles } = enc(full);
  piles.hand = Array.from({ length: game.content.economy.handCap }, (_, i) => ({ uid: (i + 1) as never, paired: false }));
  [piles.window, piles.unseen] = [[], []];
  const made = Number(/(\d+) Firefl/.exec(page(full).hand[0]!.text)?.[1] ?? 1), crowded = (html: string) => /data-region="hand-full" data-crowded="(\d+)"/.exec(html)?.[1];
  const q = onPage(full, { speed: "normal" });
  expect(crowded(q.html(on))).toBeUndefined();
  expect(seenDuring(q, "play:1", crowded, on)).toEqual([String(made - 1)]);
});

/** The beats a step is shown in. */
function beatsOf(state: GameState, key: string): readonly Beat[] {
  const { after, log } = done(state, key), before = client.engine.observe(state), obs = client.engine.observe(after);
  return layoutReplay<Shape>(client.engine.present(state as Shape["state"]), { shown: client.engine.shown(log, before, obs), panels: [] }, { engine: client.engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal").cues.flatMap(({ beats }) => beats);
}

// KEEP 50 (2026-12-23): a foe that died of its Bleeding was counted out of the row, so the next stood still and the last struck twice.
it("has each foe strike in its own turn, whoever dies of Bleeding as its own comes", () => {
  for (const dies of [0, 1, 2, 3]) {
    const state = fight(["fold"], { room: "1_market" });
    if (dies > 0) Object.assign(enc(state).enemies[dies - 1]!, { hp: 1, statuses: { ...enc(state).enemies[dies - 1]!.statuses, bleeding: 3 } });
    expect(beatsOf(state, "endTurn:").flatMap((b) => (b.beat === "attack" ? [b.who] : [])), `e${dies} dies`).toEqual(["e1", "e2", "e3"].filter((id) => id !== `e${dies}`));
  }
});

// KEEP 53 (2026-12-22): of three eels brought in by one frame two were heard; at Fast each sound came in half its time.
it.each(["normal", "fast"] as const)("lets each of three that come in together be heard, at %s too, though one slow frame brings them all", async (speed) => {
  const last = fight(Array.from({ length: 5 }, () => "wake"), { room: "2_organ", foes: [1], lit: 1 });
  const { audio } = client;
  if (!playable(audio!)) throw new Error("the game has no sound");
  const names = new Map<unknown, string>(Object.entries(audio.sounds).map(([id, x]) => [x, id])), world = new RecordingWorld(), p = onPage(last, { speed });
  let begin = (): void => undefined;
  installAudio(p.store, world, (fn) => ((begin = fn), () => undefined));
  begin();
  p.store.press("play:1:e1" as never);
  while (p.store.getSnapshot().shell.busy) {
    p.clock.advance(2000);
    for (let i = 0; i < 20; i++) await Promise.resolve();
    world.now += 2;
  }
  const heard = new Map<string, Set<number>>();
  for (const { heard: loud, drawn, at } of world.started) {
    const name = loud && drawn !== null && "sound" in drawn ? names.get(drawn.sound) : undefined;
    if (name?.startsWith("voice.")) heard.set(name, (heard.get(name) ?? new Set()).add(at));
  }
  // The eels have one voice between them, and he who falls has his own.
  expect([...heard.values()].map((times) => times.size).sort()).toEqual([1, 3]);
});

// KEEP 81 (2026-12-28): on trial.
it("the press under Pip's lantern says how much energy and how many cards its lights are, and so much comes; only the trial has it", () => {
  const full = (html: string): string => text(/data-region="hand-full".*?<\/div>/.exec(html)?.[0].replace(/^[^>]*>/, "") ?? "").trim(), cap = game.content.economy.handCap;
  const button = (html: string): string => text(/<button[^>]*data-control="spend-lights".*?<\/button>/.exec(html)?.[0] ?? "");
  const cards = (html: string): number => new Set([...html.matchAll(/data-card-uid="(\d+)"/g)].map(([, uid]) => uid)).size;
  for (const on of FORMS) {
    for (const lit of [1, 3, 5, 7]) {
      const s = fight(["beam", "fold", "fold", "fold", ...Array<string>(12).fill("wake")], { room: "1_quay", lit }), { energy, cards: more } = spendGives(lit);
      expect(button(onPage(s).html(on))).toBe("");
      const p = onPage({ ...s, run: { ...s.run, tuning: LIGHT_TRIAL } }), was = p.html(on);
      expect(button(was).match(/\+\d+/g)).toEqual([`+${energy}`, `+${more}`]);
      p.press("mech:wick:spend");
      const is = p.html(on), waits = Math.max(0, cards(was) + more - cap);
      expect([energyOn(is) - energyOn(was), cards(is) - cards(was), button(is), /data-on="win"/.test(is)]).toEqual([energy, more - waits, "", false]);
      expect(full(is)).toBe(waits > 0 ? `${cap}/${cap} +${waits}` : cards(is) === cap ? `${cap}/${cap}` : "");
    }
  }
});
