// Lockstep: rebuild the Node game from a reference start and the keys found so far; match the page's observation
// to one legal action; compare what the page shows (read from visible text) with the Node observation; print the
// text game's screen. Usage: node lock.ts <ref> <keysfile> <domfile>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const ref = await import(`${C}/client/src/shared/hooks/reference.ts`);
const core = await import(`${C}/core/src/index.ts`);
const proto = await import(`${C}/protocol/src/index.ts`);

const [id, keysFile, domFile] = process.argv.slice(2);
const g = ref.referenceGame(id);
let state = ref.referenceState(id);
const keys: string[] = existsSync(keysFile) ? JSON.parse(readFileSync(keysFile, "utf8")) : [];
for (const k of keys) {
  const l = core.observe(g, state).legal.find((x: { key: string }) => x.key === k);
  if (!l) throw new Error(`replay: ${k} not legal`);
  const r = core.step(g, state, l.action, { events: false });
  if (!r.ok) throw new Error(`replay: ${k} refused`);
  state = r.state;
}
const dom = JSON.parse(readFileSync(domFile, "utf8"));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
let obs = core.observe(g, state);
let took: string | null = null;
if (!same(obs, dom.obs)) {
  // Search up to three actions deep for the page's observation.
  type Node = { st: unknown; path: string[] };
  let frontier: Node[] = [{ st: state, path: [] }];
  let found: Node | null = null;
  for (let depth = 0; depth < 3 && !found; depth++) {
    const next: Node[] = [];
    for (const n of frontier) {
      for (const l of core.observe(g, n.st).legal) {
        const r = core.step(g, n.st, l.action, { events: false });
        if (!r.ok) continue;
        const nn = { st: r.state, path: [...n.path, l.key] };
        if (same(core.observe(g, r.state), dom.obs)) { found = nn; break; }
        next.push(nn);
      }
      if (found) break;
    }
    frontier = next.length > 400 ? next.slice(0, 400) : next;
  }
  if (!found) {
    console.log("MISMATCH: the page's observation follows from no sequence of up to three legal actions of the Node copy");
    process.exit(2);
  }
  took = found.path.join(" then ");
  state = found.st;
  keys.push(...found.path);
  writeFileSync(keysFile, JSON.stringify(keys));
  obs = core.observe(g, state);
}
console.log(`took: ${took ?? "(none)"}  keys: ${keys.length}`);
const s = obs.screen;
const problems: string[] = [];
if (s.view === "encounter") {
  const shown = dom.shown;
  // Augie
  if (shown.hp !== `${obs.run.hp}/${obs.run.maxHp}` && shown.hp?.replace(/\s/g, "") !== `${obs.run.hp}/${obs.run.maxHp}`) problems.push(`Augie HP shown ${shown.hp}, is ${obs.run.hp}/${obs.run.maxHp}`);
  const inc = s.incoming;
  const unk = Array.isArray(inc.unknown) ? inc.unknown.length > 0 : !!inc.unknown;
  const tagWant = inc.total === 0 && !unk ? null : String(inc.afterBlock);
  const shownN = shown.heart === null ? null : (/\d+/.exec(shown.heart)?.[0] ?? "0");
  if (shownN !== tagWant && !(tagWant === "0" && shown.heart !== null)) problems.push(`heart tag shown ${shown.heart}, incoming afterBlock ${inc.afterBlock} total ${inc.total} unknown ${JSON.stringify(inc.unknown)}`);
  if ((shown.block ?? "0") !== String(s.block)) problems.push(`Augie Block shown ${shown.block}, is ${s.block}`);
  for (const e of s.enemies) {
    const se = shown.enemies.find((x: { uid: number }) => x.uid === e.uid);
    if (!se) { problems.push(`enemy ${e.name} (${e.uid}) not shown`); continue; }
    if (se.hp?.replace(/\s/g, "") !== `${e.hp}/${e.maxHp}`) problems.push(`${e.name} HP shown ${se.hp}, is ${e.hp}/${e.maxHp}`);
    if ((se.block ?? "0") !== String(e.block)) problems.push(`${e.name} Block shown ${se.block}, is ${e.block}`);
    const want = Object.entries(e.statuses).filter(([, n]) => (n as number) > 0).map(([k, n]) => `${k}:${n}`).sort();
    const got = [...se.statuses].sort();
    if (!same(want, got)) problems.push(`${e.name} statuses shown ${got}, are ${want}`);
    const row = shown.intents.find((x: { uid: number }) => x.uid === e.uid);
    if (e.intent && !s.intentsHidden) {
      const hits = e.intent.parts.filter((p: { part: string }) => p.part === "hit");
      const shownNums = (row?.chips ?? []).filter((c: { sym: string }) => ["fist", "knife", "club", "hook", "bite", "bottle", "gun", "flame", "water"].includes(c.sym)).map((c: { text: string }) => { const m = /^(\d+)\s*×\s*(\d+)/.exec(c.text); return m ? `${m[1]}×${m[2]}` : c.text.split(" ")[0]; });
      const wantNums = hits.map((h: { hits: number; perHit: number }) => (h.hits > 1 ? `${h.hits}× ${h.perHit}` : `${h.perHit}`));
      if (!same(shownNums.map((x: string) => x.replace(/\s/g, "").replace(/^(\d+)×/, "$1×")), wantNums.map((x: string) => x.replace(/\s/g, "")))) problems.push(`${e.name} hit chips shown ${JSON.stringify(shownNums)}, parts ${JSON.stringify(wantNums)} (${e.intent.text})`);
    } else if (row && row.chips.length > 0 && !s.intentsHidden) problems.push(`${e.name} shows chips ${JSON.stringify(row.chips)} but has no intent`);
  }
  for (const se of shown.enemies) if (!s.enemies.some((e: { uid: number }) => e.uid === se.uid)) problems.push(`a plate for uid ${se.uid} not in the observation`);
  const mine = Object.entries(s.statuses).filter(([, n]) => (n as number) > 0).map(([k, n]) => `${k}:${n}`).sort();
  const gotMine = shown.statuses.filter((x: string) => !x.startsWith("drunk") && !x.startsWith("reeling")).sort();
  if (!same(mine, gotMine)) problems.push(`Augie statuses shown ${gotMine}, are ${mine}`);
  // band
  for (const b of s.beats) for (const st of b.steps) {
    const t = shown.tiles.find((x: { key: string }) => x.key === st.key);
    if (!t) { problems.push(`step ${st.key} has no tile`); continue; }
    if (t.filled !== st.filled) problems.push(`step ${st.key} filled shown ${t.filled}, is ${st.filled}`);
    const open = b.state === "open" && !st.filled;
    if (t.current !== open && !st.filled) problems.push(`step ${st.key} lit shown ${t.current}, open ${open}`);
    const sym = st.goals.find((x: { goal: string }) => x.goal === "symbols");
    if (sym && t.pips !== null && t.pips !== `${Math.min(st.placed, sym.count)}/${sym.count}`) problems.push(`step ${st.key} pips shown ${t.pips}, placed ${st.placed}/${sym.count}`);
  }
  // fist
  const want = s.fightThrough === null ? null : s.fightThrough.standing;
  if ((shown.fist === null) !== (want === null)) problems.push(`fist shown ${JSON.stringify(shown.fist)}, fightThrough ${JSON.stringify(s.fightThrough)}`);
  // tell
  const tellWant = s.scene.tell?.arrivals.reduce((n: number, a: { count: number }) => n + a.count, 0) ?? null;
  const tellShown = shown.scene.find((c: { sym: string; tip: string }) => c.sym === "arrive" && /comes? in/.test(c.tip ?? ""));
  if (tellWant !== null && (!tellShown || tellShown.text !== String(tellWant))) problems.push(`tell shown ${JSON.stringify(tellShown)}, is ${s.scene.tell?.text}`);
  if (tellWant === null && tellShown) problems.push(`tell shown ${JSON.stringify(tellShown)} but none in the observation`);
  // line
  const lineWant = s.stage.line?.says ?? null;
  if ((shown.line ?? null) !== lineWant && !(shown.line && lineWant && shown.line.includes(lineWant.slice(0, 10)))) problems.push(`line shown ${shown.line}, is ${lineWant}`);
}
console.log(problems.length === 0 ? "screen = observation" : `PROBLEMS:\n  ${problems.join("\n  ")}`);
console.log("----- text game -----");
console.log(proto.renderObservation(obs).split("\nActions:")[0]);
