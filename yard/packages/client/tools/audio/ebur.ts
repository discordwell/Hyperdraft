// What ffmpeg's EBU R128 filter prints, as numbers. A module of its own, which imports nothing: a game that plays its music
// from scores has its finished beds kept until a module its build runs is another (tools/audio/site-beds.ts), and
// measure.ts runs half of the first game's.

export type Ebur = { readonly integrated: number; readonly truePeak: number; readonly seconds: number };

export function parseEbur(text: string): Ebur {
  const summary = text.slice(text.lastIndexOf("Summary:"));
  const num = (re: RegExp) => {
    const m = re.exec(summary);
    if (m === null) throw new Error(`ebur128: no ${re} in ${summary.slice(0, 400)}`);
    return Number(m[1]);
  };
  const time = /time:\s*([\d.]+)/g;
  let seconds = 0;
  for (const m of text.matchAll(time)) seconds = Math.max(seconds, Number(m[1]));
  return { integrated: num(/I:\s+(-?[\d.]+) LUFS/), truePeak: num(/Peak:\s+(-?[\d.]+|-inf) dBFS/), seconds };
}
