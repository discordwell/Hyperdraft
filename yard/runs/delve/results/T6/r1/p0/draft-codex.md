# T6 r1 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat operates the run and judges nothing.

## State at this result

- The harness asked for this seat's result at 2026-12-08T09:24:40Z, while Codex run 1 was still working. The draft is **not done**.
- Codex run 1: thread `01a254f7-6c21-7432-b2c2-4d89535cacb2`, `gpt-6.2-sol` at `xhigh`, Codex CLI 0.170.0,
  started 2026-12-08T09:23Z. At this result it had run 15 commands, all reading its inputs and the tools' help.
  It had made no picture. The lane's `art-runs/yard-delve/style/draft-codex/` held 0 entries; the document
  `docs/yard/delve/style/draft-codex.md`: none.
- The run is a child of this seat's session, so it stops when this seat ends. Anything it wrote before then stays
  in the lane, uncommitted.

## The run

- **Brief:** in `run/notes/T6-r1p0-draft-codex.md`, word for word. It states LN15's eight parts, LN9, the
  treatment rule (differ from draft-1's B and draft-2's A in dominant hue and in light), the blind rule, the two
  paths it may write, and the existing tools only: `yard/tools/art/codex_image.py` (gen, batch, matte, pgrep
  before every batch), `yard/tools/art/check/measure.py` (measure, likeness), and one small composing script.
- **Sandbox:** workspace-write rooted at the graphics lane, network on, `~/.codex` writable so the image tool's
  own-login child session can save. Checked beforehand with `codex sandbox`: the child answered and declared the
  image tool under that sandbox; `~/.codex` is blocked without the added folder.
- **Model:** the `codex` block of pstack's `models.json` names `gpt-6.2-sol` (default, worker) and
  `gpt-6.2-astra` (strongest); under an Opus parent the operator's sheet runs astra as sol at xhigh.

## Done

- Wrote Codex a brief that states this seat's task and started it once on the named model.

## Open

- The draft does not exist yet. To finish it: run the same brief again (`run-codex.sh`, kept in the operator's
  scratchpad; the brief is in the notes) in a seat that waits for it to end, or resume thread
  `01a254f7-6c21-7432-b2c2-4d89535cacb2` with `codex exec resume`.
- The image tool writes absolute machine paths into each picture's provenance file. The first game's art run
  commits them the same way: a base issue, not this draft's.
