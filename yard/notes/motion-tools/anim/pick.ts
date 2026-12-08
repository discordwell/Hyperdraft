// Picks the recorded fights the paintings stage captures (art top-up 4's poses on the stage): each raise painter's
// blow on Augie, a hit of 15 or more that gets through, a loss, and kills of the figures with a fall painting (a Goon
// beside them for a fall without one), Ashworth's blows, all from loops/frames.jsonl (pnpm game:frames). A kill is made
// by setting the figure's HP to 1 in the recorded state and finding the play that kills it; a loss by setting Augie's
// HP so the enemy turn takes it. Writes notes/motion-tools/saves/anim-<name>.json and the scenes capture.ts plays
// (notes/motion-tools/anim/scenes.json: YARD_MOTION_SCENES).
// Run from yard/: node notes/motion-tools/anim/pick.ts
import { writeFileSync } from "node:fs";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { readFrames } from "../../../packages/client/gfx/frames.ts";

type Ev = { readonly e?: string; readonly block?: string; readonly actor?: unknown; readonly children?: readonly Ev[]; readonly [k: string]: unknown };
type Scene = { readonly name: string; readonly savePath: string; readonly acts: readonly ({ readonly t: "end" } | { readonly t: "play"; readonly card: string; readonly target: string })[] };

const frames = readFrames(["loops/frames.jsonl"]);
const flat = (xs: readonly Ev[], within: readonly Ev[] = []): { readonly ev: Ev; readonly within: readonly Ev[] }[] => xs.flatMap((x) => (x.block !== undefined ? flat(x.children ?? [], [...within, x]) : [{ ev: x, within }]));
const endOf = (o: ReturnType<typeof observe>) => o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
const clone = (s: GameState): GameState => JSON.parse(JSON.stringify(s)) as GameState;
type Enc = { player: unknown; enemies: { uid: number; enemy: string; hp: number }[] };
const enc = (s: GameState) => (s as unknown as { screen: { enc: Enc } }).screen.enc;
const run = (s: GameState) => (s as unknown as { run: { hp: number; maxHp: number } }).run;

function events(s: GameState, action: unknown): ReturnType<typeof flat> | null {
  const r = step(noir, s as never, action as never, { events: true }) as { ok: boolean; events?: readonly Ev[] };
  return r.ok ? flat(r.events ?? []) : null;
}

/** Blows on Augie in an end of turn, by the acting enemy's act's label (its name): the amount and what got through. */
function blows(s: GameState): { readonly by: string; readonly amount: number; readonly through: number }[] | null {
  const o = observe(noir, s as never);
  const end = endOf(o);
  if (end === undefined) return null;
  const evs = events(s, end.action);
  if (evs === null) return null;
  return evs.flatMap(({ ev, within }) => {
    const act = [...within].reverse().find((b) => b.block === "enemyAct");
    const target = ev["target"] as { unit: string } | undefined;
    if (ev.e !== "hit" || target?.unit !== "player" || act === undefined) return [];
    return [{ by: String(act["label"]).toLowerCase(), amount: ev["amount"] as number, through: (ev["amount"] as number) - (ev["absorbed"] as number) }];
  });
}

/** Whether an act's label names this enemy: its kind's name or the name it is cast as. */
const names = (e: { readonly enemy: string; readonly cast?: string | null }) => [noir.content.enemies[e.enemy as keyof typeof noir.content.enemies]?.name.toLowerCase(), e.cast?.toLowerCase()].filter((n) => n !== undefined);

const scenes: Scene[] = [];
const save = (name: string, s: GameState, acts: Scene["acts"]) => {
  const savePath = `notes/motion-tools/saves/anim-${name}.json`;
  writeFileSync(savePath, JSON.stringify(s));
  scenes.push({ name, savePath, acts });
};

const atStart = frames.filter((f) => f.tags.includes("turn-start")).map((f) => ({ f, o: observe(noir, f.save as never) })).filter((x) => x.o.screen.view === "encounter" && endOf(x.o) !== undefined);

/**
 * The state, from a recorded one with the enemy `id` standing, after empty ends of turn (Augie's HP kept full so he
 * stands) up to the one in which that enemy's blow on Augie gets through: for a figure no recorded turn start shows
 * striking. Null when none does within four turns.
 */
function untilBlow(id: string): { readonly s: GameState; readonly from: string } | null {
  for (const { f, o } of atStart) {
    const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => x.enemy === id && !x.justIn) : undefined;
    if (e === undefined) continue;
    let s = clone(f.save as GameState);
    for (let turn = 0; turn < 4; turn++) {
      run(s).hp = run(s).maxHp;
      const os = observe(noir, s as never);
      if (os.screen.view !== "encounter") break;
      if ((blows(s) ?? []).some((x) => names(e).includes(x.by) && x.through > 0)) return { s, from: `${f.id} +${turn} turns` };
      const end = endOf(os);
      const r = end === undefined ? null : (step(noir, s as never, end.action) as { ok: boolean; state?: GameState });
      if (r === null || !r.ok || r.state === undefined) break;
      s = r.state;
    }
  }
  return null;
}

// Each raise painter's blow on Augie in an end of turn: the first recorded, else the first a recorded fight comes to.
for (const id of ["yard_bull", "flatfoot", "benny_lusk", "picket_captain", "sandhog", "bootlegger", "hale"]) {
  const hit = atStart.find(({ f, o }) => {
    const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => x.enemy === id && !x.justIn) : undefined;
    if (e === undefined) return false;
    const b = blows(f.save as GameState);
    return b !== null && b.some((x) => names(e).includes(x.by) && x.through > 0);
  });
  const got = hit !== undefined ? { s: hit.f.save as GameState, from: hit.f.id } : untilBlow(id);
  if (got === null) console.log(`contact-${id}: no blow`);
  else {
    save(`contact-${id}`, got.s, [{ t: "end" }]);
    console.log(`contact-${id}: ${got.from}`);
  }
}

// A hit of 15 or more that gets through, and Augie standing after the turn.
{
  const hit = atStart.find(({ f }) => {
    const b = blows(f.save as GameState);
    const total = (b ?? []).reduce((n, x) => n + x.through, 0);
    return b !== null && b.some((x) => x.through >= 15) && total < run(f.save as GameState).hp;
  });
  if (hit === undefined) console.log("stagger: no recorded hit of 15 or more");
  else {
    save("stagger", hit.f.save as GameState, [{ t: "end" }]);
    console.log(`stagger: ${hit.f.id}`);
  }
}

// A loss: the first recorded enemy turn with a blow that gets through, with Augie's HP set to what it takes.
{
  const hit = atStart.find(({ f }) => (blows(f.save as GameState) ?? []).some((x) => x.through >= 6));
  if (hit !== undefined) {
    const s = clone(hit.f.save as GameState);
    run(s).hp = 1;
    save("loss", s, [{ t: "end" }]);
    console.log(`loss: ${hit.f.id}`);
  }
}

// Kills: a figure set to 1 HP and the first aimed play that kills it.
for (const id of ["big_sal", "peacoat", "ashworth", "ragman", "goon"]) {
  let done = false;
  for (const { f, o } of atStart) {
    if (o.screen.view !== "encounter") continue;
    const e = o.screen.enemies.find((x) => x.enemy === id && !x.justIn);
    if (e === undefined) continue;
    const s = clone(f.save as GameState);
    enc(s).enemies.find((x) => x.uid === e.uid)!.hp = 1;
    const os = observe(noir, s as never);
    if (os.screen.view !== "encounter") continue;
    const hand = os.screen.hand;
    const play = os.legal.find((l) => l.action.t === "play" && (l.action as { target: number | null }).target === e.uid && (events(s, l.action) ?? []).some(({ ev }) => ev.e === "defeated" && ev["enemy"] === e.uid));
    if (play === undefined) continue;
    const card = hand.find((h) => h.uid === (play.action as { card: number }).card)!.card;
    save(`kill-${id}`, s, [{ t: "play", card, target: id }]);
    console.log(`kill-${id}: ${f.id} (${card})`);
    done = true;
    break;
  }
  if (!done) console.log(`kill-${id}: none`);
}

// Ashworth's blows: from a recorded fight with him standing, the empty ends of turn from his first blow to his second
// (his Glass Edge comes twice in his cycle), with Augie's HP set to 500 so he stands through a room that kills him in
// three turns.
{
  let got: { s: GameState; from: string; ends: number } | null = null;
  for (const { f, o } of atStart) {
    const e = o.screen.view === "encounter" ? o.screen.enemies.find((x) => x.enemy === "ashworth" && !x.justIn) : undefined;
    if (e === undefined || got !== null) continue;
    let s = clone(f.save as GameState);
    run(s).maxHp = 500;
    run(s).hp = 500;
    let first: GameState | null = null;
    let ends = 0;
    for (let turn = 0; turn < 8 && got === null; turn++) {
      const os = observe(noir, s as never);
      const end = os.screen.view === "encounter" ? endOf(os) : undefined;
      if (end === undefined) break;
      const struck = (blows(s) ?? []).some((x) => names(e).includes(x.by) && x.through > 0);
      if (struck && first === null) first = clone(s);
      if (first !== null) ends++;
      if (struck && ends > 1) got = { s: first!, from: `${f.id}, his blows ${ends - 1} turns apart`, ends };
      const r = step(noir, s as never, end.action) as { ok: boolean; state?: GameState };
      if (!r.ok || r.state === undefined || run(r.state).hp <= 0) break;
      s = r.state;
    }
  }
  if (got === null) console.log("ashworth: no two blows");
  else {
    save("ashworth", got.s, Array.from({ length: got.ends }, () => ({ t: "end" as const })));
    console.log(`ashworth: ${got.from}`);
  }
}

writeFileSync("notes/motion-tools/anim/scenes.json", `${JSON.stringify(scenes, null, 1)}\n`);
