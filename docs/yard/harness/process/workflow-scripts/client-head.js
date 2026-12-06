export const meta = {
  name: 'yard-client',
  description: 'YARD phase 4b client: two independent UI designs merged into one spec, then the browser game for Act 1 (React and Pixi, event-replay animation, synthesized sound, CC0 music), driven end to end by a bot and verified from screenshots',
  phases: [
    { title: 'Design', detail: 'Claude and Codex each design the UI; one spec', model: 'opus' },
    { title: 'Scaffold', detail: 'package, store, event replay, every screen working plainly, a bot-driven end-to-end test', model: 'opus' },
    { title: 'Build', detail: 'stage, encounter UI, run screens, audio, art catalog', model: 'opus' },
    { title: 'Integrate', detail: 'one game, whole run through the browser', model: 'opus' },
    { title: 'Verify', detail: 'independent pass from screenshots and play, then fixes', model: 'opus' },
  ],
}
