import sys
sys.path.insert(0,'.')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import policy as PP
def scores(self,g,me,moves):
    eyes,here,rows=PP.Eyes(g,me),PP.facts(g,me),self.rows
    out=[];worth={}
    for move in moves:
        total=0.0
        for mark in eyes.marks(move):
            got=worth.get(mark)
            if got is None:
                row=rows.get(mark); got=0.0
                if row is not None:
                    for f in here: got+=row[f]
                worth[mark]=got
            total+=got
        out.append(total)
    return out
PP.Policy.scores=scores
exec(open('/tmp/pkmb/rate.py').read())
