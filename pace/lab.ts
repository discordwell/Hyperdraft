import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { loadGame } from '~/wt/frame/frontend/src/table/module';
export const GAMES = ['cats', 'hearthstone', 'pokemon', 'mtg', 'yugioh', 'depths', 'scp', 'clankers', 'finance', 'minecraft', 'kindling', 'draft'];
export interface Turn { file: string; from: number; to: number; ms: number; read: number; gaps: number; stands: number; beats: number; server: number; own: number; steps: number }
export type Teller = (steps: any[], n: number, game: any, seen: Set<string>) => { before: number; stands: number; beats: number[]; read: boolean };
/** The other side's turns of one match: from the move that hands it over until your next choice of your own. */
export function turnsOf(file: string, d: any, game: any, tell: Teller, seen: Set<string>, lines?: string[]): Turn[] {
  const out: Turn[] = [], cats = d.game === 'cats';
  let turn: Turn | null = null, played = false, start = 0;
  for (let k = 1; k < d.known.length; k++) {
    const [last, by, to, ms, kind] = d.known[k], first = d.known[k - 1][0];
    // the person decides something of their own: what they waited for is over
    if (by === 'you' && (kind === 'main' || kind === 'mulligan' || cats)) { if (turn && played) out.push(turn); turn = null; played = false; }
    if (by === 'foe' && (kind === 'main' || cats)) played = true;
    if (turn === null && by === 'you' && to !== 'foe') continue;
    if (turn === null) start = k;
    turn ??= { file, from: first, to: last, ms: 0, read: 0, gaps: 0, stands: 0, beats: 0, server: 0, own: 0, steps: 0 } as Turn & { came: number };
    turn.to = last;
    if (by === 'foe') (turn as any).came = ((turn as any).came ?? 0) + ms; else if (k !== start) (turn as any).came = turn.ms; // the clock starts anew at each of your answers
    const wait = Math.max(0, ((turn as any).came ?? 0) - turn.ms);
    if (wait && by === 'foe') { turn.server += wait; turn.ms += wait; }
    for (let n = first; n < last; n++) {
      const t = tell(d.steps, n, game, seen); if (n === first && (t as any).overlaps) t.before = Math.max(0, t.before - wait); const s = d.steps[n], beats = t.beats.reduce((a, b) => a + b, 0), all = t.before + t.stands + beats;
      if (s.by === 'you' && !played && k === start) { (turn as any).came = ((turn as any).came ?? 0) - all; continue; } // your own move, before theirs begin
      turn.ms += all; turn.steps++;
      if (s.by === 'you') turn.own += all;
      else { turn.gaps += t.before; if (t.read) turn.read += t.stands; else turn.stands += t.stands; turn.beats += beats; }
      lines?.push(`${file} ${n} ${s.by} ${s.kind} "${s.label}" gap ${Math.round(t.before)} ${t.read ? 'READ' : 'stands'} ${Math.round(t.stands)} beats ${t.beats.map(Math.round as any).join('+')} [${s.beats.map((b: any) => b.kind ?? b.what ?? b.is).join(' ')}] server ${n === first ? Math.round(wait) : 0}`);
    }
    if (by === 'you' && to === 'you') continue;
  }
  if (turn && played && !d.over) out.push(turn);
  return out;
}
export const at = (xs: number[], q: number) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] / 1000 : 0; };
export async function table(tell: Teller, warm = false, levels = ['regular', 'hard'], lines?: string[], name = 'x') {
  const every: Turn[] = [];
  const rows: string[] = ['game        level    turns median  p90  worst | a turn: read  gaps stands beats server own | steps'];
  for (const g of GAMES) {
    const game = await loadGame(g);
    for (const level of levels) {
      const all: Turn[] = [];
      const files = readdirSync('/tmp/pace/m').filter((f) => f.startsWith(`${g}-${level}-`)).sort();
      const read = new Set<string>();
      if (warm) for (const f of files) { const d = JSON.parse(readFileSync(`/tmp/pace/m/${f}`, 'utf8')); for (let n = 1; n < d.steps.length; n++) tell(d.steps, n, game, read); }
      for (const f of files) all.push(...turnsOf(f, JSON.parse(readFileSync(`/tmp/pace/m/${f}`, 'utf8')), game, tell, warm ? read : new Set(), lines));
      const mean = (k: keyof Turn) => (all.reduce((a, t) => a + (t[k] as number), 0) / Math.max(1, all.length) / 1000).toFixed(1).padStart(5);
      const ms = all.map((t) => t.ms); every.push(...all);
      rows.push(`${g.padEnd(11)} ${level.padEnd(8)} ${String(all.length).padStart(4)} ${at(ms, 0.5).toFixed(1).padStart(6)} ${at(ms, 0.9).toFixed(1).padStart(5)} ${at(ms, 1).toFixed(1).padStart(5)}  |        ${mean('read')} ${mean('gaps')} ${mean('stands')} ${mean('beats')} ${mean('server')} ${mean('own')} | ${(all.reduce((a, t) => a + t.steps, 0) / Math.max(1, all.length)).toFixed(1)}`);
    }
  }
  writeFileSync(`/tmp/pace/${name}.turns.json`, JSON.stringify(every));
  return rows.join('\n');
}
