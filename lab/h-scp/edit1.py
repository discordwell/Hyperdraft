from pathlib import Path

G = Path('~/wt/h-scp/frontend/src/table/games/scp')


def put(name, *pairs):
    at = G / name
    text = at.read_text()
    for old, new in pairs:
        assert text.count(old) == 1, (name, text.count(old), old[:70])
        text = text.replace(old, new)
    at.write_text(text)


put('House.tsx', (
    "  const { board, hold, by } = usePlay<Scp>(), drag = hold && by === 'drag' ? '' : undefined; // a card carried there lies over the curtain\n"
    "  const sure = known(card) && card.kind === 'monster', takes = takesOf(cell, sure), costs = <Taken {...takes} hand={board.you.hand_size} />, free",
    "  const { board, hold, by, preview } = usePlay<Scp>(), drag = hold && by === 'drag' ? '' : undefined; // a card carried there lies over the curtain\n"
    "  // Of the break-in that the card held out begins: the card itself is no longer in the hand then, and with The Counterfeit Oracle a lie takes nothing (2026-12-27).\n"
    "  const then = hold ? (preview?.board as Scp | undefined) : undefined, run = then?.run?.place === cell.place && Array.isArray(then.run.takes?.burns) ? then.run : undefined;\n"
    "  const sure = known(card) && card.kind === 'monster', takes = takesOf(run ?? cell, sure), costs = <Taken {...takes} hand={run ? then!.you.hand_size : board.you.hand_size} />, free",
))
put('plan.ts', (
    "const x = Math.min(1412 * s.u, right - 206)", "const x = Math.min(1412 * s.u, right - 214)"))
put('words.ts', (
    "money: (whose: string, n: number) => `${whose} money: ${n}. It pays for cards and for doors.`,",
    "/** `takes`: how much of it one action brings now, by a press on it (2026-12-27: nobody could tell). */\n"
    "  money: (whose: string, n: number, takes = 0) => `${whose} money: ${n}. It pays for cards and for doors.${takes ? ` One action takes ${takes} more.` : ''}`,"))
put('scp.css', (
    ".scp-hand .t-hand-card > .scp-fated:is(",
    ".scp-hand .t-gathered { display: none; } .scp-hand .t-hand-card[data-gathered] > .scp-fated { filter: none; } /* the bin is what it is marked for */\n.scp-hand .t-hand-card > .scp-fated:is("))
