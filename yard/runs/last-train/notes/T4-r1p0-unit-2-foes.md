# T4 r1 p0 unit-2-foes: notes

- Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/T4/r1/p0/unit-2-foes.
- Paths: yard/games/last-train/mechanics/train/aim.ts, mechanics/train/foes.ts, test/foes.test.ts, test/aim.test.ts.
- Late notes read at start: LN209-LN225, LN275-LN280, LN284-LN290 (30 rows).
- Built aim.ts (aimOf) and foes.ts bodies; tsc -p games/last-train clean.
- Contract gaps found: TrainCtx has no foe-data reader (smoke, town model) -> request TrainCtx.foe; TrainPort has no hit on Daisy (Town's shell) -> request TrainPort.foeHit. Bridged by FoeReads/FoeHit types in foes.ts (cast read; smoke reads none without it, town throws).
- Drag rule changed: Drag 0 when no foe Ahead or Alongside stands (Devil and Drovers lay Drag from Alongside; header's rule would void it at once).
- Hook arm flatcar: flatcars come back when the hook car falls; arms run/flatcar: engine fallen with hook car standing sends the hook car off, cards stay on s.hook.
- Exported flatcarNamed(s, word, foe) for port.ts names.
- Late notes re-read: unchanged (30 rows).
- car:third aligned to the header's literal reading (no third car: the hit lands on Daisy), as port.ts namedCar reads it; boarding keeps the nearest-free-car rule. port.ts brackets boarding with its own namedCar: asked the integrator to use foes.ts flatcarNamed.
- Tests: test/aim.test.ts (6), test/foes.test.ts (24); all 30 pass with fire's run.ts/acts.ts landed. Drag regression test mutation-checked (fails under the header's rule).
- Words of the intents checked with belongs.py: clean.
- Late notes re-read: 30 rows, unchanged.
