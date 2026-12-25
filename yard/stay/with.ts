// A kept run with some parts and cards more or fewer.
export function runWith(run: any, parts: string[], cards: string[], drop: string[]): any {
  const r = structuredClone(run);
  r.relics = r.relics.filter((x: string) => !drop.includes(x));
  for (const p of parts) if (!r.relics.includes(p)) r.relics.push(p);
  for (const c of cards) { const uid = r.nextCardUid++, key = c.replace("+", ""); r.deck[uid] = { uid, card: key, tier: c.endsWith("+") ? 1 : 0, lifetime: "run", origin: `stay/${key}` }; }
  if (r.mech?.line && drop.includes("long_ride_home")) r.mech.line.bar = null;
  if (r.hp < 0.75 * r.maxHp) r.hp = Math.round(0.75 * r.maxHp);
  return r;
}
