def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)==n,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
p='src/ai/kindling/win.py'
sub(p,'''        if self.over(st):
            return ()
        waiting''','''        waiting''')
sub(p,'''                if turn[0] != self.me:
                    if self.nodes > 0 and self.beats_all(after):
''','''                if turn[0] != self.me:
                    if turn[1] == "promote" and self.nodes > 0 and self.beats_all(after):
''')
sub(p,'''        """Whether it is won, whoever they send to the front if that is all there is left to do."""
        if st.winner is not None:
            return st.winner == self.me
        if not st.ending:
            return False
        return all([self.over(after) for after in _answers(st)]) and C.to_move(st)[1] == "promote"
''','''        """Whether it is won, or will be as soon as the turn's last fallen are replaced."""
        if st.winner is not None:
            return st.winner == self.me
        who, kind = C.to_move(st)
        if not st.ending or kind != "promote":
            return False
        won = [self.over(after) for after in _answers(st)]
        return any(won) if who == self.me else all(won)
''')
