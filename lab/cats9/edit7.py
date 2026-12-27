import pathlib
R = pathlib.Path('~/wt/mend2-cats/frontend/src/table/games/cats')
p = R / 'bets.ts'; s = p.read_text(encoding='utf-8')
a = s.index('\nconst TIMES = '); b = s.index('/** What "3/10" says')
s = s[:a] + '''
export interface Ticket { by: Span; who: Who; kind?: keyof Change; /** Of one place alone; of the whole house without it. */ place?: PlaceName; /** Only when that one wins the trick. */ if?: Who | null; asks?: Who | null; /** It shows the usual of the three. */ mostly?: boolean }
/** What a ticket says, in words: "If you win this trick, your house gets 0 to 9 points, mostly 6. It hangs on the cat that meets yours." */
export function ticketSays({ by: [least, usual, most], who, kind = 'points', place, if: won = null, asks = null, mostly = false }: Ticket): string {
  const house = who === 'you' ? 'your' : 'their', sure = least === most, mixed = least < 0 && most > 0, falls = !mixed && least < 0, points = kind === 'points';
  const [low, high] = falls ? [-most, -least] : [least, most], sign = (n: number) => (mixed ? signed(n).replace('-', '−') : `${Math.abs(n)}`);
  const much = `${sure ? '' : `${sign(low)} to `}${sign(high)}${points ? ` point${sure && high === 1 ? '' : 's'}` : mixed ? '' : falls ? ' worse' : ' better'}${mostly && !sure ? `, mostly ${sign(usual)}` : ''}`;
  const says = `${points ? `${house} ${place ?? 'house'} ${mixed ? 'gets or loses:' : falls ? 'loses' : 'gets'}` : `${house} cats ${mixed ? 'get better or worse:' : 'are'}`} ${much}`;
  const whole = won ? `If ${won === 'you' ? 'you' : 'they'} win this trick, ${says}.` : `With this move ${says}.`;
  return sure ? whole : `${whole} ${asks ? `${asks === 'you' ? 'You' : 'They'} still choose something then.` : 'It hangs on the cat that meets yours.'}`;
}

''' + s[b:]
p.write_text(s, encoding='utf-8')
p = R / 'Signs.tsx'; s = p.read_text(encoding='utf-8')
old = "say={ticketSays({ by, who, kind, place, if: wins || null })}"
assert old in s
s = s.replace(old, "say={ticketSays({ by, who, kind, if: bet?.won && bet.lost ? who : null, mostly: true })}")
s = s.replace(", wins = bet && (who === 'you' ? bet.won && bet.lost && 'you' : bet.won && bet.lost && 'foe');", ";")
p.write_text(s, encoding='utf-8')
