export const meta = {
  name: 'yard-two-loops',
  description: 'YARD: split the work into a gameplay loop and a graphics loop the owner asked for: one trunk (the retuned game merged with the redrawn client), then a headless gameplay loop with fast and slow tiers, faster sims and recorded frames, in parallel with a graphics loop that draws recorded frames with motion frozen and no game played, then an independent check that each loop is fast, separate and catches what it should',
  phases: [
    { title: 'Trunk', detail: 'the retuned game and the redrawn client on one branch', model: 'opus' },
    { title: 'Loops', detail: 'the gameplay loop and the graphics loop, built side by side', model: 'opus' },
    { title: 'Verify', detail: 'joined, timed alone, broken on purpose', model: 'opus' },
  ],
}
