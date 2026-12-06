// Top-up 2 (2026-12-04): every case's staging as JSON, read from a content tree (the written cases live in the
// yard-core2 worktree, read only), for stage_look.py: each picture a case shows (plate, mirror, ways), who stands
// where on it (people, waiting figures, the detective's step marks) and the enemies it brings.
//
//   node staging.ts <content-noir/src/index.ts> > staging.json
const mod = await import(process.argv[2]!);
const content = mod.content;
type Mark = number | { readonly x: number; readonly lift: number };
const mark = (m: Mark): { x: number; lift: number } => (typeof m === "number" ? { x: m, lift: 0 } : { x: m.x, lift: m.lift });
const enemyIds = (slots: readonly { enemy: string }[]): string[] => slots.map((s) => s.enemy);
const out: unknown[] = [];
for (const c of Object.values<any>(content.cases)) {
  let place = c.place;
  let people = c.people;
  const pictures: any[] = [];
  const picture = (beat: number): any => {
    const key = `${place.plate}|${place.mirror}`;
    let p = pictures.find((x) => x.key === key);
    if (p === undefined) {
      p = { key, plate: place.plate, mirror: place.mirror, ways: place.ways.map((w: any) => ({ id: w.id, ...mark(w.at) })), beats: [], people: [], steps: [] };
      pictures.push(p);
    }
    for (const w of place.ways) if (!p.ways.some((x: any) => x.id === w.id)) p.ways.push({ id: w.id, ...mark(w.at) });
    p.beats.push(beat);
    return p;
  };
  c.beats.forEach((b: any, i: number) => {
    if (b.place !== undefined) place = b.place;
    if (b.people !== undefined) people = b.people;
    const p = picture(i + 1);
    for (const who of people) p.people.push({ who: who.who, ...mark(who.at), beat: i + 1 });
    for (const s of b.steps) p.steps.push({ key: s.key, pose: s.pose, ...mark(s.at), beat: i + 1 });
  });
  const first = pictures.find((p) => p.plate === c.place.plate && p.mirror === c.place.mirror) ?? pictures[0];
  const waiting = c.waves.filter((w: any) => w.waits !== undefined).map((w: any) => ({ enemies: enemyIds(w.enemies), ...mark(w.waits), via: w.via ?? null }));
  const vias = c.waves.filter((w: any) => w.via !== undefined).map((w: any) => ({ enemies: enemyIds(w.enemies), via: w.via, waits: w.waits === undefined ? null : mark(w.waits) }));
  out.push({ case: c.id, name: c.name, enemies: enemyIds(c.enemies), waves: c.waves.map((w: any) => enemyIds(w.enemies)), waiting, vias, first: first.key, pictures });
}
console.log(JSON.stringify(out, null, 1));
