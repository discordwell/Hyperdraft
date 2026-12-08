// The game's client, as the shell's build resolves it from the manifest (vite.config.ts): the one import of a game.
declare module "virtual:yard-game" {
  import type { GameClient, GameShape } from "./game.ts";
  const game: GameClient<GameShape>;
  export default game;
}
