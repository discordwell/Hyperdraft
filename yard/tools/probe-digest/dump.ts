// Probe tool (probe/beast-balance, the digest of the owner's runs): replays Everybody Back In run logs through the
// beast engine of a build copy (tools/probe-digest/copy-build.ts) and writes, for each run, every step with the screen
// after it, as the engine observes it: the hand, the piles, each thing's Fright, nerve, panic, push and place, the
// cage's bars, push and Hype, his health and Block, the offers, the shop and the deck. The digest (a Python reader in
// the scratch folder) groups it into fights and turns. Nothing here changes a run; it reads logs and writes JSON.
//
//   node <this file> <copy's yard folder> <out folder> <run log>...
//
// The replay is the shell's own (packages/shell/node/replay.ts): a run whose schema or content hash is not the copy's
// is refused, and the refusal is written in place of the run.

const [copy, out, ...files] = process.argv.slice(2) as [string, string, ...string[]];
if (copy === undefined || out === undefined || files.length === 0) throw new Error("usage: dump.ts <copy yard> <out> <run log>...");
process.chdir(copy);
const { readFileSync, writeFileSync, mkdirSync } = await import("node:fs");
const { basename, join } = await import("node:path");
const { readManifest } = await import(`${copy}/packages/core/node/manifest.ts`);
const { loadShellClient } = await import(`${copy}/packages/shell/node/load.ts`);
const { replayShellRun } = await import(`${copy}/packages/shell/node/replay.ts`);
const { readRunLog } = await import(`${copy}/packages/protocol/src/index.ts`);

type Any = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const client = await loadShellClient(readManifest("beast"));
const engine = client.engine;
mkdirSync(out, { recursive: true });


/** Card texts seen, by card id and tier, gathered from every observation (the deck, offers, the shop, the hand). */
const texts: Record<string, Record<string, { name: string; text: string; type: string; rarity: string }>> = {};
function noteCard(c: Any): void {
  if (c === null || c === undefined || typeof c.card !== "string") return;
  const t = String(c.tier ?? 0);
  (texts[c.card] ??= {})[t] ??= { name: c.name, text: c.text, type: c.type, rarity: c.rarity };
  if (c.upgrade?.to?.text !== undefined) (texts[c.card] ??= {})[String((c.tier ?? 0) + 1)] ??= { name: c.name, text: c.upgrade.to.text, type: c.type, rarity: c.rarity };
}
const relicNames: Record<string, { name: string; text: string }> = {};

/** The plan's stop he stands on: its id, row, kind and the name the plan gives it. */
function stopOf(map: Any): Any {
  if (map === undefined || map === null || map.at === null || map.at === undefined) return null;
  const st = (map.stops ?? []).find((x: Any) => x.id === map.at);
  return st === undefined ? { id: map.at } : { id: st.id, row: st.row, kind: st.kind, kindName: map.kinds?.[st.kind] ?? null, name: st.name ?? null, marks: st.marks ?? [] };
}

function snap(o: Any): Any {
  const run = o.run;
  for (const c of run.deck ?? []) noteCard(c);
  for (const r of run.relics ?? []) if (typeof r === "object" && r !== null && r.id !== undefined) relicNames[r.id] ??= { name: r.name, text: r.text };
  const s = o.screen;
  const base: Any = {
    view: s.view,
    act: run.act,
    hp: run.hp,
    maxHp: run.maxHp,
    gold: run.gold,
    relics: (run.relics ?? []).map((r: Any) => (typeof r === "object" && r !== null ? r.name ?? r.id : r)),
    deckSize: (run.deck ?? []).length,
    deck: (run.deck ?? []).map((c: Any) => `${c.name}${(c.tier ?? 0) > 0 ? "+".repeat(c.tier) : ""}`),
    at: run.map?.at ?? null,
    stop: stopOf(run.map),
  };
  if (s.view === "encounter") {
    for (const c of [...(s.hand ?? []), ...(s.discard ?? []), ...(s.exhausted ?? [])]) noteCard(c);
    const cage = s.mech?.cage ?? null;
    return {
      ...base,
      fight: { id: s.case?.id, name: s.case?.name },
      turn: s.turn,
      block: s.block,
      hand: (s.hand ?? []).map((c: Any) => ({ uid: c.uid, card: c.card, name: c.name, tier: c.tier ?? 0, playable: c.playable })),
      drawPile: s.unseenCount ?? null,
      window: (s.window ?? []).map((c: Any) => (typeof c === "object" ? c.name : c)),
      discard: (s.discard ?? []).length,
      usedUp: (s.exhausted ?? []).length,
      pending: s.pending ?? null,
      enemies: (s.enemies ?? []).map((e: Any) => ({ uid: e.uid, name: e.name, enemy: e.enemy, intent: e.intent === null ? null : { name: e.intent.name, text: e.intent.text, hesitate: e.intent.hesitate } })),
      incoming: s.incoming === undefined ? null : { total: s.incoming.total, afterBlock: s.incoming.afterBlock },
      cage:
        cage === null
          ? null
          : {
              bars: cage.bars,
              push: cage.push,
              door: cage.door,
              hype: cage.hype,
              noise: cage.noise,
              fight: cage.fight,
              turn: cage.turn,
              cells: cage.cells,
              caged: cage.caged,
              waiting: cage.waiting ?? [],
              things: (cage.things ?? []).map((t: Any) => ({ uid: t.uid, name: t.name, cls: t.cls, nerve: t.nerve, fright: t.fright, panic: t.panic, push: t.push, inCage: t.inCage, out: t.out, marks: (t.marks ?? []).map((m: Any) => (m.n === undefined ? m.id ?? m.name : `${m.id ?? m.name} ${m.n}`)) })),
            },
      dare: s.mech?.dare ?? null,
      mechLines: s.mechLines ?? [],
      hype: o.hype ?? null,
      cellHeads: o.cellHeads ?? [],
    };
  }
  if (s.view === "reward") {
    const ch = s.choice ?? null;
    for (const c of ch?.options ?? []) if (typeof c === "object") noteCard(c);
    return { ...base, choice: ch === null ? null : { choice: ch.choice, options: (ch.options ?? []).map((c: Any) => (typeof c === "object" ? { card: c.card ?? c.id, name: c.name, tier: c.tier ?? null, text: c.text, rarity: c.rarity } : c)) }, paid: o.paid ?? null, wonLast: o.wonLast ?? null };
  }
  if (s.view === "fence") {
    for (const x of s.stock?.cards ?? s.cards ?? []) noteCard(x.offer ?? x.card ?? x);
    return { ...base };
  }
  return { ...base, screen: s.view === "study" || s.view === "over" || s.view === "board" ? { view: s.view, left: s.left ?? null, result: s.result ?? null } : { ...s } };
}

const index: Any[] = [];
for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const read = readRunLog(raw);
  const log = read.log;
  const h = log.header;
  const steps: Any[] = [];
  let start: Any = null;
  const r = replayShellRun({ id: client.id, engine }, log, h.build.commit, (v: Any) => {
    if (start === null) start = snap(engine.observe(v.before));
  });
  if (!r.ok) {
    const rec = { file: basename(file), runId: h.runId, header: h, refused: r.refusal };
    writeFileSync(join(out, `${h.runId}.json`), JSON.stringify(rec));
    index.push({ file: basename(file), runId: h.runId, refused: r.refusal.reason, at: r.refusal.at });
    console.log(`${basename(file)}: refused (${r.refusal.reason}) at ${r.refusal.at}`);
    continue;
  }
  for (const st of r.run.steps) {
    const after = snap(st.after);
    steps.push({
      n: st.entry.n,
      key: st.entry.key,
      name: st.name,
      options: st.options,
      ms: st.entry.ms ?? null,
      wait: st.entry.wait ?? null,
      look: st.entry.look ?? [],
      undo: st.entry.undo ?? null,
      lines: st.lines,
      marks: st.marks,
      after,
    });
  }
  const rec = { file: basename(file), runId: h.runId, header: h, footer: log.footer, problems: read.problems, result: r.run.result, opening: r.run.opening, start, steps, readOn: { commit: process.env["DIGEST_BUILD"] ?? null } };
  writeFileSync(join(out, `${h.runId}.json`), JSON.stringify(rec));
  index.push({ file: basename(file), runId: h.runId, result: r.run.result, steps: steps.length });
  console.log(`${basename(file)}: ${r.run.result}, ${steps.length} steps`);
}
writeFileSync(join(out, "cards.json"), JSON.stringify({ texts, relics: relicNames }));
writeFileSync(join(out, "index.json"), JSON.stringify(index, null, 1));
