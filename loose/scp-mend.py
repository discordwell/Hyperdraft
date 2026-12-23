p='src/engine/scp_core.py'; s=open(p).read()
a="""                cell.doors.remove(door)
                self.discard(door)
"""
assert a in s
s=s.replace(a,"""                cell.doors.remove(door)
                self.seen.discard(door)
                self.discard(door)
""",1)
b="""                self.shut.remove(d)
        self.start_turn(1 - self.seat)"""
assert b in s
s=s.replace(b,"""                self.shut.remove(d)
                self.seen.add(d)  # they saw it closed, and know which door it is
        self.start_turn(1 - self.seat)""",1)
open(p,'w').write(s)
p='tests/ai/scp/test_rules.py'; s=open(p).read()
t='''def test_a_vault_that_opens_again_is_still_the_door_the_thieves_saw_close():
    s = site("corridor", "graves")
    vault = hold(s, GUARDS, lambda card: card.key == "vault")
    s.money = [20, 20]
    laid(s, hold(s, GUARDS, lambda card: card.kind == "order"), 1, 0, vault)
    assert s.hidden_from(THIEVES, vault)
    s.do(("run", 1))
    s.do(("close",))
    s.do(("back",))
    pass_turn(s)
    assert vault not in s.shut and not s.hidden_from(THIEVES, vault)
    s.wreck(vault)
    s.deck[GUARDS].append(s.gone[GUARDS].pop())
    assert s.hidden_from(THIEVES, vault)  # shuffled in again, it is any card


'''
b='def test_a_door_of_an_anchored_site_lets_nobody_walk_on():'
assert b in s
s=s.replace(b,t+b,1)
open(p,'w').write(s)
