// The words of the sample. A toy's words.mjs: title, decks, cards { name, text, goes, tone, cost, short }, kinds { name, text, piece: one of ../pieces }.
export const WORDS = {
  title: 'The sample fight',
  decks: { plain: 'Plain', guns: 'Guns', flight: 'Small ships' },
  cards: {
    torpedo: { name: 'Torpedo', text: 'Three cells a turn, straight on. 9 to the first thing it meets.', goes: 'Before her bow', tone: '#a4492f' },
    corvette: { name: 'Corvette', text: 'Stays there and takes the shots meant for her. 8 hull.', goes: 'Beside her', tone: '#3f6fa8' },
    plate: { name: 'Plate', text: 'This cell of hers stops the next 8.', goes: 'On her edge', tone: '#4f7f63', short: 'Plate' },
    reload: { name: 'Reload', text: 'An empty side is ready again at once.', goes: 'On a side', tone: '#9a7424' },
    over: { name: 'Hard over', text: 'She turns this turn, not the one after.', goes: 'On the wheel', tone: '#6a58a6' },
  },
  kinds: {
    her: { name: 'She', text: 'Seven cells long and three wide.' },
    hunter: { name: 'Hunter', text: 'Goes two and turns once. Fires four cells straight ahead.', piece: 'corvette' },
    barge: { name: 'Barge', text: 'Goes one and turns once. Fires six cells straight ahead.', piece: 'bomber' },
    torpedo: { name: 'Torpedo', text: 'Three cells a turn, into the first thing it meets.', piece: 'torpedo' },
    corvette: { name: 'Corvette', text: 'Lines of fire end at it.', piece: 'corvette' },
  },
}
