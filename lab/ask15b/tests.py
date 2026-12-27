"""tests.py game < code: puts tests before test_every_rule_is_played"""
import sys,pathlib
g=sys.argv[1]; p=pathlib.Path(f'~/wt/hints/tests/wiki/about/test_about_{g}.py'); x=p.read_text(); k=x.index('def test_every_rule_is_played')
p.write_text(x[:k].rstrip('\n')+'\n\n\n'+sys.stdin.read().strip('\n')+'\n\n\n'+x[k:])
