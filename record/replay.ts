import { readFileSync } from 'node:fs';
import { heardFirst, heardIn } from '~/wt/record/frontend/src/table/heard';
import { played } from '~/wt/record/frontend/src/table/beats';
const all = JSON.parse(readFileSync('/tmp/record/steps.json', 'utf8'));
for (const [game, steps] of Object.entries<any[]>(all)) {
  const by: Record<string, Record<string, number>> = {}, count: Record<string, number> = {};
  for (let i = 1; i < steps.length; i++) {
    const s = steps[i], was = steps[i - 1].board, out: string[] = [];
    const first = heardFirst(s, was); if (first) out.push(first.toUpperCase());
    let b = was, seen = false;
    for (const p of played(s, was, undefined)) { const h = heardIn(b, p.board, s, p.beat, seen).map((x) => x.sound); if (h.length) out.push(`${p.beat.kind}:${h.join('+')}`); b = p.board; seen = true }
    const h = heardIn(b, s.board, s, null, seen).map((x) => x.sound); if (h.length) out.push(h.join('+'));
    const line = out.join(' > ') || '-'; (by[s.kind] ??= {})[line] = (by[s.kind][line] ?? 0) + 1;
  }
  console.log(`== ${game}`); for (const [k, v] of Object.entries(by)) console.log(`  ${k}: ` + Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([l, n]) => `${l} x${n}`).join(' | '));
}
