# hub-screens notes (the office, the city map, the story's places; client side)

Task: build the screens of docs/yard/noir/bible/hub/office-and-city.md in packages/client, plus content-noir/src/city.
The story writer (notes/hub-story.notes.md) owns content-noir/src/story/; I consume it. Stage only my own files.

## Progress
- 2026-12-06: started. Read the design, the client's store/session/board/intro, gfx run, frames tagging.
- 43520186: noirCity (content-noir/src/city) + lints.
- 82bbd948: client hub (run/hub/*), CaseCard, telling (journal told/place), profile introSeen/taught, prologue, Margin notes,
  shop/study rooms, stand-in art (draw/hub.ts, theme/standin-inks.ts), catalog kind "hub", tests updated. Client unit tests green.
- Next: gfx loop (frame tags screen:office/map/district/close/shop, run.ts hub from tags, checks, input spec), text game.
- 1d2ec84b: gfx loop (frame tags screen:office/shop + derived map/district/close/file/card/prologue frames,
  __yard.place), word targets by place, gfx:input hub.spec, close beat on boss day/act start, telling moved to
  content-noir/src/telling.ts, text game story + `story` verb, Settings PROLOGUE / SHOW TIPS AGAIN.
- Final: test hooks' load skips the opening; lead card closes on a click off it; pnpm game, gfx, gfx:input green
  (art YARD_ART_OUT=.../final/B-frozen-acts; wiki built for seams.spec).
- Left: day 12's office beat (boss pin only), the walk-home line animation and typed text are holds not motion,
  person/doc|ida|vendor station figures (busts used), the office's arrival motions beyond ring/prop/glass,
  TEXT: TYPED / AT ONCE setting, re-measuring polygons on the painted art, stand-ins until the art run lands.
