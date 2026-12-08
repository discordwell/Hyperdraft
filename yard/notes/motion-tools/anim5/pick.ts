// Picks the recorded fights this stage captures (art top-up 5's poses on the stage): a blow by each figure with a new
// contact painting (the Chorister, the Bookkeeper, the Professor, Penhallow, Dunne), a kill of each with a new fall (the
// Bouncer, the Picket Captain, Gus, Penhallow, the Sandhog), and Augie's blow on each with a recover painting (the Goon,
// the Mugger, the Pickpocket) that leaves it standing. From loops/frames.jsonl (pnpm game:frames); a kill sets the
// figure's HP to 1 and finds the play that kills it, a hit sets it to 99 and finds the play aimed at it that hits it.
// Writes notes/motion-tools/saves/anim5-<name>.json and the scenes capture.ts plays (anim5/scenes.json:
// YARD_MOTION_SCENES). Run from yard/: node notes/motion-tools/anim5/pick.ts
import { writeFileSync } from "node:fs";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe, step } from "../../../packages/core/src/index.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { readFrames } from "../../../packages/client/gfx/frames.ts";

type Ev = { readonly e?: string; readonly block?: string; readonly children?: readonly Ev[]; readonly [k: string]: unknown };
type Act = { readonly t: "end" } | { readonly t: "play"; readonly card: string; readonly target: string };
type Scene = { readonly name: string; readonly savePath: string; readonly acts: readonly Act[] };

const frames = readFrames(["loops/frames.jsonl"]);
const flat = (xs: readonly Ev[], within: readonly Ev[] = []): { readonly ev: Ev; readonly within: readonly Ev[] }[] => xs.flatMap((x) => (x.block !== undefined ? flat(x.children ?? [], [...within, x]) : [{ ev: x, within }]));
const endOf = (o: ReturnType<typeof observe>) => o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
const clone = (s: GameState): GameState => JSON.parse(JSON.stringify(s)) as GameState;
const enc = (s: GameState) => (s as unknown as { screen: { enc: { enemies: { uid: number; enemy: string; hp: number }[] } } }).screen.enc;
const run = (s: GameState) => (s as unknown as { run: { hp: number; maxHp: number } }).run;

function events(s: GameState, action: unknown): ReturnType<typeof flat> | null {
  const r = step(noir, s as never, action as never, { events: true }) as { ok: boolean; events?: readonly Ev[] };
  return r.ok ? flat(r.events ?? []) : null;
}

const names = (e: { readonly enemy: string; readonly cast?: string | null }) => [noir.content.enemies[e.enemy as keyof typeof noir.content.enemies]?.name.toLowerCase(), e.cast?.toLowerCase()].filter((n) => n !== undefined);

/** Whether the end of turn from `s` has a blow by the enemy named `e` that gets through to Augie. */
function strikes(s: GameState, e: { readonly enemy: string; readonly cast?: string | null }): boolean {
  const o = observe(noir, s as never);
  const end = endOf(o);
  const evs = end === undefined ? null : events(s, end.action);
  return (evs ?? []).some(({ ev, within }) => {
    const act = [...within].reverse().find((b) => b.block === "enemyAct");
    const target = ev["target"] as { unit: string } | undefined;
    return ev.e === "hit" && target?.unit === "player" && act !== undefined && names(e).includes(String(act["label"]).toLowerCase()) && (ev["amount"] as number) > (ev["absorbed"] as number);
  });
}

const scenes: Scene[] = [];
const save = (name: string, s: GameState, acts: readonly Act[], from: string) => {
  const savePath = `notes/motion-tools/saves/anim5-${name}.json`;
  writeFileSync(savePath, JSON.stringify(s));
  scenes.push({ name, savePath, acts });
  console.log(`${name}: ${from}`);
};

const atStart = frames.filter((f) => f.tags.includes("turn-start")).map((f) => ({ f, o: observe(noir, f.save as never) })).filter((x) => x.o.screen.view === "encounter" && endOf(x.o) !== undefined);
const standing = (o: ReturnType<typeof observe>, id: string) => (o.screen.view === "encounter" ? o.screen.enemies.find((x) => x.enemy === id && !x.justIn) : undefined);

// Each new contact painter's blow on Augie: in a recorded turn, else after empty ends of turn (Augie's HP kept full).
for (const id of ["chorister", "bookkeeper", "professor", "penhallow", "dunne"]) {
  let got: { s: GameState; from: string } | null = null;
  for (const { f, o } of atStart) {
    const e = standing(o, id);
    if (e === undefined || got !== null) continue;
    let s = clone(f.save as GameState);
    for (let turn = 0; turn < 5 && got === null; turn++) {
      run(s).hp = run(s).maxHp;
      const os = observe(noir, s as never);
      const end = os.screen.view === "encounter" ? endOf(os) : undefined;
      if (end === undefined) break;
      if (strikes(s, e)) got = { s, from: `${f.id} +${turn} turns` };
      const r = step(noir, s as never, end.action) as { ok: boolean; state?: GameState };
      if (!r.ok || r.state === undefined) break;
      s = r.state;
    }
  }
  if (got === null) console.log(`contact-${id}: no blow`);
  else save(`contact-${id}`, got.s, [{ t: "end" }], got.from);
}

/** The first recorded turn start with `id` standing whose HP set to `hp` has an aimed play that does `want` to it. */
function aimed(id: string, hp: number, want: (evs: ReturnType<typeof flat>, uid: number) => boolean): { s: GameState; card: string; from: string } | null {
  for (const { f, o } of atStart) {
    const e = standing(o, id);
    if (e === undefined) continue;
    const s = clone(f.save as GameState);
    enc(s).enemies.find((x) => x.uid === e.uid)!.hp = hp;
    const os = observe(noir, s as never);
    if (os.screen.view !== "encounter") continue;
    const play = os.legal.find((l) => l.action.t === "play" && (l.action as { target: number | null }).target === e.uid && want(events(s, l.action) ?? [], e.uid));
    if (play === undefined) continue;
    const card = os.screen.hand.find((h) => h.uid === (play.action as { card: number }).card)!.card;
    return { s, card, from: `${f.id} (${card})` };
  }
  return null;
}

// Kills of each figure with a new fall painting.
for (const id of ["bouncer", "picket_captain", "gus", "penhallow", "sandhog"]) {
  const got = aimed(id, 1, (evs, uid) => evs.some(({ ev }) => ev.e === "defeated" && ev["enemy"] === uid));
  if (got === null) console.log(`kill-${id}: none`);
  else save(`kill-${id}`, got.s, [{ t: "play", card: got.card, target: id }], got.from);
}

// Augie's blow on each figure with a recover painting, leaving it standing.
for (const id of ["goon", "mugger", "pickpocket"]) {
  const got = aimed(id, 99, (evs, uid) => evs.some(({ ev }) => ev.e === "hit" && (ev["target"] as { uid?: number } | undefined)?.uid === uid && (ev["amount"] as number) > (ev["absorbed"] as number)));
  if (got === null) console.log(`hit-${id}: none`);
  else save(`hit-${id}`, got.s, [{ t: "play", card: got.card, target: id }], got.from);
}

writeFileSync("notes/motion-tools/anim5/scenes.json", `${JSON.stringify(scenes, null, 1)}\n`);
