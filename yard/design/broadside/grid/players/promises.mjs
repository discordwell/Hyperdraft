import { dice } from './minds.mjs';

/** What a toy promises in README.md, tried on a fight pressed at random. Says what is broken in words. */
export function promises(rules, difficulty) {
  const bad = new Set(), rnd = dice(5);
  const freeze = (x) => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(freeze); } return x; };
  const text = JSON.stringify;
  let steps = 0, ms = 0;
  for (const l of rules.LINEUPS) for (let seed = 1; seed <= 4; seed++) {
    let s = rules.start(seed, l.id, difficulty);
    if (text(s) !== text(rules.start(seed, l.id, difficulty))) bad.add('the same seed does not begin the same fight');
    if (text(JSON.parse(text(s))) !== text(s)) bad.add('the state is not plain JSON');
    const began = text(s).length;
    for (let i = 0; i < 400 && rules.over(s) === null; i++) {
      const open = rules.legal(s);
      if (!open.some((a) => a.key === 'end') && !open.some((a) => a.kind === 'take')) bad.add("'end' is not always among the keys");
      if (new Set(open.map((a) => a.key)).size !== open.length) bad.add('two legal keys are the same');
      if (open.length === 0) { bad.add('a fight that is not over has no legal key'); break; }
      const a = open[Math.floor(rnd() * open.length)];
      const kept = JSON.parse(text(s));
      let r;
      try { r = rules.step(freeze(s), a.key); } catch (e) { bad.add(e instanceof TypeError && /read only|extensible|assign|delete/.test(e.message) ? `step changes the state it is given (${a.key})` : `step breaks on ${a.key}: ${e.message}`); r = rules.step(kept, a.key); }
      if (text(rules.step(JSON.parse(text(s)), a.key).state) !== text(r.state)) bad.add('the same step comes out differently after a save');
      if (text(rules.see(rules.guess(JSON.parse(text(s)), 77))) !== text(rules.see(s))) bad.add('guess changes something a player can see');
      s = JSON.parse(text(r.state));
    }
    if (text(s).length > 4 * began) bad.add('the state grows and grows: is there a log in it?');
    let t = rules.start(seed, l.id, difficulty);
    const t0 = performance.now();
    for (let i = 0; i < 150 && rules.over(t) === null; i++) { const open = rules.legal(t); if (open.length === 0) break; t = rules.step(t, open[Math.floor(rnd() * open.length)].key).state; steps++; }
    ms += performance.now() - t0;
  }
  return { bad: [...bad], speed: Math.round((1000 * steps) / ms) };
}
