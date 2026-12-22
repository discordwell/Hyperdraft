// The words of Full Side, in the world of docs/yard/broadside/world-ship/bible.md. The plates say guns; what comes against her is small, quick and new.
export const WORDS = {
  title: 'Full Side',
  decks: { first: 'First deck', great: 'One great side', boats: 'Small ships', anvil: 'Let them hit it' },
  cards: {
    shell: { name: 'Shell', text: 'Counts 1. Shoots.', goes: 'In a gun', tone: '#a4492f' },
    shutter: { name: 'Shutter', text: 'Counts 1. Takes two hits.', goes: 'In a gun', tone: '#4f7f63' },
    barge: { name: 'Barge', text: 'Takes two shots for the gun behind it, or an Icebreaker’s whole blow.', goes: 'Beside a gun', tone: '#3f6fa8' },
    double: { name: 'Double Charge', short: 'Double', text: 'Counts 2. Shoots.', goes: 'In a gun', tone: '#a4492f' },
    breath: { name: 'Held Breath', short: 'Breath', text: 'Counts 1, and 1 more for each turn it has waited. Shoots.', goes: 'In a gun', tone: '#a4492f' },
    lamp: { name: 'Signal Lamp', short: 'Lamp', text: 'Counts 1 for each small ship you have out.', goes: 'In a gun', tone: '#9a7424' },
    grudge: { name: 'Old Grudge', short: 'Grudge', text: 'Counts 1, and 1 more for each card knocked out since. Shoots.', goes: 'In a gun', tone: '#a4492f' },
    trap: { name: 'Powder Trap', short: 'Trap', text: 'Counts 1. Whoever knocks it out is hit for 5.', goes: 'In a gun', tone: '#6a58a6' },
    fighters: { name: 'Fighters', text: 'Its next shot goes at them instead. Or they stop a torpedo.', goes: 'On a foe', tone: '#3f6fa8' },
    bombers: { name: 'Bombers', text: 'Only on a foe no gun can see. At the end of next turn: 1 more than your small ships that are out.', goes: 'On a foe', tone: '#3f6fa8' },
    torpedo: { name: 'Torpedo', text: 'Three cells a turn, straight on. 5 to the first thing it meets.', goes: 'Beside her', tone: '#6a58a6' },
    tow: { name: 'Tow', text: 'Pull a foe beside you up to two guns along.', goes: 'Along her side', tone: '#6a58a6' },
  },
  kinds: {
    her: { name: 'She', text: 'Five guns a side. None at her ends.' },
    toll: { name: 'Toll Boat', text: 'Goes to the nearest open gun. Shoots one gun, every second turn.', piece: 'corvette' },
    fireboat: { name: 'Fire Boat', text: 'Keeps its place beside her. Shoots two guns, every third turn.', piece: 'layer' },
    pilot: { name: 'Pilot', text: 'Goes behind your fuller side. Shoots up all five guns of it, every third turn.', piece: 'tow' },
    breaker: { name: 'Icebreaker', text: 'Comes at your emptier side, one cell a turn, and breaks the three middle guns. Off her bow it glances, and needs 1 less.', piece: 'rammer' },
    torpedoer: { name: 'Torpedo Boat', text: 'Far out on your emptier side. A torpedo every third turn, three guns wide. Any shot stops it.', piece: 'bomber' },
    torpedo: { name: 'Torpedo', text: 'Hits the first thing it meets.', piece: 'torpedo' },
    barge: { name: 'Barge', text: 'Takes the next two shots at the gun behind it.', piece: 'tugs' },
  },
}
