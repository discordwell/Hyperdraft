def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
p='src/table/games/kindling.py'
sub(p,'''        "deciding": None if turn is None else turn[1], "no_attack_yet": st.turn == 1 and st.phase != "open", "you": you, "foe": foe,
    }
''','''        "deciding": None if turn is None else turn[1], "no_attack_yet": st.turn == 1 and st.phase != "open", "you": you, "foe": foe,
    }
    if turn is not None and turn[1] != "open":  # whose front falls says who comes, also in the other's turn
        out |= {"turn_of": "you" if st.active == me else "foe", "attack_may_come": st.turn > 1 and not st.ending}
''')
sub(p,'''    if "place" in board:
        c = cards.get(board["place"], {})''','''    if board.get("deciding") == "promote" and board.get("turn_of") in ("you", "foe"):
        who, whose = ("You", "Your") if board["turn_of"] == "you" else ("They", "Their")
        lines.append((f"{whose} turn. {who} have not attacked yet, " if board.get("attack_may_come") is True else f"{whose} turn ends, ")
                     + ("and you say who comes to your front." if board.get("whose") == "you" else "and they say who comes to their front."))
    if "place" in board:
        c = cards.get(board["place"], {})''')
f='frontend/src/table/games/kindling/'
sub(f+'types.ts','''  no_attack_yet: boolean;
''','''  no_attack_yet: boolean;
  /** Whose turn it is. Who decides now is `whose`, and that may be the other side. */
  turn_of?: Who;
  /** Whether the side whose turn it is may still attack in it. */
  attack_may_come?: boolean;
''')
sub(f+'index.tsx','''  wiki: true,
''','''  wiki: true,
  yourMove: (board) => (board.turn_of !== 'foe' ? 'Your turn' : board.attack_may_come ? 'Their turn. They have not attacked yet' : 'Their turn ends'),
  banner: (board) => (board.turn_of === 'foe' ? null : 'Your turn'),
''')
sub(f+'Asked.tsx','''import { Slip } from './Slip';
import type { KinBoard } from './types';
''','''import { at, usePlan } from './layout';
import { Slip } from './Slip';
import type { KinBoard } from './types';
''')
sub(f+'Asked.tsx','''  const { table, card, hold } = usePlay<KinBoard>();
''','''  const { table, card, hold } = usePlay<KinBoard>();
  const plan = usePlan();
''')
sub(f+'Asked.tsx','''    <div className="kin-asks" data-of={board.deciding} data-holding={hold ? '' : undefined}>
      <b>{WORDS[board.deciding]}</b>
''','''    // Whoever is asked for will stand where the question lies.
    <div className="kin-asks" data-of={board.deciding} data-holding={hold ? '' : undefined} style={board.deciding === 'take' ? undefined : at(plan, plan.half.you.front)}>
      <b>{WORDS[board.deciding]}{board.turn_of === 'foe' && board.attack_may_come && <small>They have not attacked yet</small>}</b>
''')
sub(f+'kindling.css','''.kin-asks[data-holding] { opacity: .5; pointer-events: none; }
''','''.kin-asks[data-holding] { opacity: .5; pointer-events: none; }
.kin-asks:is([data-of=open], [data-of=promote]) { transform: translate(-50%, -60%); pointer-events: none; text-align: center; }
.kin-asks small { display: block; padding-top: .3em; font: 500 .68em/1.1 var(--t-font); }
''')
sub(f+'kindling.css','''  .kin-asks > b { font-size: calc(18 * var(--u)); }
''','''  .kin-asks > b { font-size: calc(18 * var(--u)); }
  .kin-asks:is([data-of=open], [data-of=promote]) > b { width: calc(150 * var(--u)); white-space: normal; text-wrap: balance; }
''')
