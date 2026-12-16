# T7 r2 p0 looker-first-timer: notes

- Started 2026-12-16 ~08:55Z. Lane: the graphics lane of last-train (head 0ffc3a445, tree clean). Scratch: the seat's scratch folder (printed by `pnpm yard stage scratch`).
- Late notes at first read: 59 rows, LN209 to LN405 (LN405 added 08:52Z, after the brief's launch list).
- Lens: a first-time player who has read nothing. Fix nothing.
- Build under look: the lane's client dist at 0ffc3a44 (the lane's head; no client path changed since r1's checkpoint), copied to my scratch and served by my own play server, run logs to my scratch. Browser driver waits on the one browser slot (looker-rules holds it).
- 09:50Z: my driver got the slot after ~50 min and died on a bad import path (fixed; it now resolves); looker-screen took the slot meanwhile, so waiting again.
