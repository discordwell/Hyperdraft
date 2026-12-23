// node plan-ids.ts KIND: the short ids of a kind's own cards and those that feed it.
const { DECK_KINDS } = await import(process.env.HOME + "/w/cards/yard/games/mothlight/content/deck-kinds.ts");
console.log(DECK_KINDS.find((k: { id: string }) => k.id === process.argv[2]).cards.map((c: string) => c.replace("moth_", "")).join(" "));
