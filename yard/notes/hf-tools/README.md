# The HF unit's tools

What I measured with in harness unit HF (`../harness-HF.md`, `../harness-HF.notes.md`). Each takes the yard folder
(and the rest) as arguments; none writes into the repository but where its arguments say.

- `look-measure.ts <yard> <dist> <port> [--frames N] [--kind v1|v2]`: how far a page's look moves under noise (drawn
  again, shifted 0.4 px, text smoothed another way, pictures resampled) and under changes (veils, a filter, hue turns,
  cards repainted, a picture swapped), at four grids. Set `ROWS=<file>` to keep each row.
- `camera-check.ts <yard> <game> [question]`: every page a question applies to, through the reader stage's camera;
  each refusal, and the largest look distance between a fact file and its photograph.
- `cal-shots.ts <yard> <game> <question> <keep dir>`: a question's calibration pictures, kept for a person to look at.
- `staging-runs.sh <yard> <game> <logs>`: the staging question's reader stage three times, each run's answers and
  calibration set aside before the next, and the advisory check after each.
- `jobplant.ts <yard> <runs> <game> <stage> <round>` and `jobgate.sh <yard> <runs> <game> <stage> <log>`: a one-head
  job's chunks by the real step runner on `true` and the real tree reader, folded and signed by the real `pnpm yard
  job`; then the stage's real gate, its one-head line.
- `facts-least.mjs <yard> <game>` and `facts-compare.mjs <dirA> <dirB>`: the least text, contrast and cover of a game's
  facts, and two builds' facts held to each other run by run.
- `shots.ts` and `shots-v1.ts`: frames photographed as the facts step loads them, a shell game's and the first game's.
