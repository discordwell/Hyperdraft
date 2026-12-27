exec(open('cand2.py').read().split("if __name__=='__main__':")[0])
B=dict(Couch='+twin -biscuit',Tyrants='+crumpet +snuggles -cinnamon -duchess',Snack='+landlord -eduardo',Shadow='+doctor +landlord -delilah -kevin',Greg='+burglar +tabitha -biscuit -hairball',Denial='')
q=go(**B); json.dump(q,open('P4.json','w'),indent=1)
raise SystemExit
