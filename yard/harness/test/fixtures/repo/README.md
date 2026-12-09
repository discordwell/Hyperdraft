# Fixture games

A repository root of fixture games for the harness's tests, so no test reads a live game: a game the harness is
carrying through its stages changes under the tests, and a stage cannot change a harness test (no lane holds them).
`harness/test/fixtures/games.ts` reads a manifest here with this folder as the repository's root.

| Game | State |
|---|---|
| `lamp` | Its story settled (title, hook, bible, the one page, the screen list's marks), a second reference game's parity table in its research; no style picked, no client. |
| `lamp-lit` | The same story after its style stage: a picked style and its art run, and a client the shell draws. Its composed screens are pictures, so a test writes them into a copy (`fixtureCopy`). |

Each pack re-exports the scaffold's (`yard/harness/scaffold/content`).
