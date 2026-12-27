exec(open('cand2.py').read().split("if __name__=='__main__':")[0])
q=go(Couch='+twin -biscuit',Tyrants='+crumpet -duchess',Snack='+landlord -eduardo',Shadow='+landlord +tufts -delilah -eclipse',Greg='+burglar +tabitha -biscuit -inkblot',Denial='')
json.dump(q,open('P3.json','w'),indent=1)
