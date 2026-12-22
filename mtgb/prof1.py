import sys,cProfile,pstats; sys.argv=['field.py','/tmp/mtgb/loc/p.jsonl','1','1','azorius-golgari','1']; sys.path.insert(0,'/tmp/mtgb')
import field
pr=cProfile.Profile(); pr.enable(); r=field.one((0,field.pairs[0],4242)); pr.disable(); print(r.get('crash'),r['cpu'],r['turns'],r['n'])
p=pstats.Stats(pr); p.sort_stats('tottime').print_stats(28)
