import sys,os; sys.path.insert(0,os.getcwd())
from tests.table import lesson_play as L
sit=L.sit; k={}
def seat(*a,**w): k['m']=sit(*a,**w); return k['m']
L.sit=seat
for s in sys.argv[1:]:
  for lv in ('regular','hard'):
    t=[]; r=L.play('finance',lv,int(s),t.append); m=k['m']; print('==',s,lv,r)
    for st in m.steps:
        b=st.board
        if st.by and 'wap' not in st.label: print('  ',st.by,st.label[:80],'|',b['you'].get('capital'),b['foe'].get('capital'),'cash',b['you'].get('cash'),'rates',[x['rate'] for x in b['tape']])
