exec(open('/tmp/dp/edit1.py').read().split("sub('src/engine/depths_core.py'")[0])
D='frontend/src/table/games/depths/'
sub(D+'board.ts', [
('''/** What one of my boats would do to an enemy it can aim at. */
export interface Aim {
  damage: number;
  sinks: boolean;
  loss: number;
  /** Boats of theirs in the torpedo's way that may take it instead. */
  guards: string[];
}
''','''/** What a boat that steps into a torpedo's way takes, and what it gives back. */
export interface Answer {
  takes: number;
  sinks: boolean;
  back: number;
  sinks_it: boolean;
}

/** What one of my boats would do to an enemy it can aim at. */
export interface Aim {
  damage: number;
  sinks: boolean;
  loss: number;
  /** Boats of theirs in the torpedo's way that may take it instead; null for a dark shape, which may be anything. */
  guards: Record<string, Answer | null>;
}
'''),
('''  they_know_it?: boolean;
''','''  they_know_it?: boolean;
  /** A boat of the other side that comes to its depth is found. */
  finds_visitors?: boolean;
'''),
('''  guards: Record<string, { takes: number; sinks: boolean; back: number; sinks_it: boolean }>;
''','''  guards: Record<string, Answer>;
'''),
])
sub(D+'beats.ts', [
('''      return { kind, says: `The light sinks to ${DEPTH_NAMES[step.board.light]}`,''','''      const to = `${step.board.light ? '' : 'the '}${DEPTH_NAMES[step.board.light]}`;
      return { kind, says: `The light ${step.board.light < board.light ? 'goes back up' : 'sinks'} to ${to}`,'''),
('''  const said = step.label;
''','''  const said = step.kind === 'fire' ? step.label.replace(/: \\d+ damage .*?\\)( unless it is guarded)?/, '') : step.label; // what came of it follows, line by line
'''),
])
sub(D+'signs.tsx', [
('''  /** What it was, before what it would become. */
  was?: boolean;
''','''  /** What it was, before what it would become. */
  was?: boolean;
  /** What it may become, if somebody steps in. */
  maybe?: boolean;
'''),
('''export function Plate({ is, children, foe = false, max, spent = false, then, was, className = '', style, title }: PlateProps) {
''','''export function Plate({ is, children, foe = false, max, spent = false, then, was, maybe, className = '', style, title }: PlateProps) {
'''),
('''data-was={was ? '' : undefined} title''','''data-was={was ? '' : undefined} data-maybe={maybe ? '' : undefined} title'''),
('''export const Eye = ({ shut = false, className = '' }: { shut?: boolean; className?: string }) => (
  <svg className={`dp-eye ${className}`} viewBox="0 0 44 28" aria-hidden>
''','''export const Eye = ({ shut = false, then = false }: { shut?: boolean; then?: boolean }) => (
  <svg className="dp-eye" data-then={then ? '' : undefined} viewBox="0 0 44 28" aria-hidden>
'''),
])
