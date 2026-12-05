// `pnpm game:frames`: records the frames the graphics loop draws (BRIEF 5.6). Owned by the gameplay side (README.md).
// A skeleton until its builder fills it: it says what it will do and fails.

console.error(`pnpm game:frames: not built yet. It will play the game headless and write the frame file:
  JSON lines, each {"id": string, "tags": string[], "save": <a save exactly as the engine writes it and the
  client's session loads it>}, the tags from README.md's vocabulary (case:<id>, beat:<n>, tier:..., turn-start,
  tell, wave-in, choice:<kind>, drunk:<n>, hand:<n>, enemies:<n>, dying, screen:..., day:<n>, leads:<n>).`);
process.exit(1);
