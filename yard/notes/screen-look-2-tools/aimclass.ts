// The aim tag's class: in random play from each reference start, every play that defeats the last enemy standing,
// against what observation.ifCleared promised (the tag the page draws).
const C = "/Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-screen/yard/packages";
const ref = await import(`${C}/client/src/shared/hooks/reference.ts`);
const core = await import(`${C}/core/src/index.ts`);
const ids = process.argv.slice(2);
let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const flat = (es: any[]): any[] => es.flatMap((e) => ("block" in e ? flat(e.children) : [e]));
const tally: Record<string, number> = {};
const bad: string[] = [];
for (const id of ids) {
  for (let run = 0; run < 60; run++) {
    const g = ref.referenceGame(id);
    let state = ref.referenceState(id);
    for (let n = 0; n < 200; n++) {
      const o = core.observe(g, state);
      if (o.screen.view !== "encounter") break;
      const s: any = o.screen;
      // test every killing play on the last one standing
      if (s.enemies.length === 1) {
        for (const l of o.legal) {
          if (!l.key.startsWith("play:")) continue;
          const r = core.step(g, state, l.action, { events: true });
          if (!r.ok) continue;
          const ev = flat(r.events as any[]);
          const killed = ev.some((e) => e.e === "defeated" && e.enemy === s.enemies[0].uid);
          if (!killed) continue;
          const ended = ev.find((e) => e.e === "encounterEnded");
          const waves = ev.filter((e) => e.e === "waveIn");
          const arrived = ev.filter((e) => e.e === "arrived").length;
          const promise = s.ifCleared ? s.ifCleared.then : "none";
          const got = ended ? `ended:${ended.way}` : waves.length ? `wave:${waves.map((w: any) => w.why).join("+")}:${arrived}` : "nothing";
          const k = `${promise} -> ${got}`;
          tally[k] = (tally[k] ?? 0) + 1;
          const want = s.ifCleared ? s.ifCleared.comes?.reduce((a: number, c: any) => a + c.count, 0) ?? 0 : 0;
          const ok = (promise === "next" || promise === "again") ? !ended && arrived === want : promise === "passed" ? ended?.way === "passed" : true;
          if (!ok && bad.length < 12) bad.push(`${id} run ${run} ${l.key}: tag says ${s.ifCleared?.text ?? promise}; ${got} (${s.beats.flatMap((b: any) => b.steps.map((x: any) => x.key + (x.filled ? "*" : ""))).join(",")})`);
        }
      }
      const legal = o.legal;
      const plays = legal.filter((l: any) => !l.key.startsWith("endTurn:"));
      const ends = legal.filter((l: any) => l.key.startsWith("endTurn:") && !l.key.endsWith(":opt"));
      const hp = (k: string) => { const m = /:e(\d+)$/.exec(k); if (!m) return 0; const e = s.enemies.find((x: any) => x.uid === Number(m[1])); return e ? e.hp : 999; };
      let pick;
      if (plays.length > 0 && (rnd() < 0.85 || ends.length === 0)) {
        const sorted = [...plays].sort((a: any, b: any) => hp(a.key) - hp(b.key));
        pick = rnd() < 0.6 ? sorted[0] : plays[Math.floor(rnd() * plays.length)];
      } else {
        const most = Math.max(...ends.map((l: any) => l.key.split(":")[1].split(",").filter(Boolean).length));
        const top = ends.filter((l: any) => l.key.split(":")[1].split(",").filter(Boolean).length === most);
        pick = (rnd() < 0.7 ? top : ends)[Math.floor(rnd() * (rnd() < 0.7 ? top : ends).length)] ?? legal[0];
      }
      const r = core.step(g, state, pick.action, { events: false });
      if (!r.ok) break;
      state = r.state;
    }
  }
}
console.log(JSON.stringify(tally, null, 1));
console.log(bad.join("\n"));
