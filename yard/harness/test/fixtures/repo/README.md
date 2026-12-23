# Fixture games

A repository root of fixture games for the art tools' tests (`tools/art/{catalog,handoff}.test.ts`), so no test reads a
live game: a game changes under the tests. `harness/test/fixtures/games.ts` reads a manifest here with this folder as
the repository's root.

| Game | State |
|---|---|
| `lamp` | Its story settled, no style picked, no client. |
| `lamp-lit` | The same story with a picked style, and a client the shell draws. |

Each pack re-exports the scaffold's (`yard/harness/scaffold/content`).
