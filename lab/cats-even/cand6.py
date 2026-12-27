exec(open('cand2.py').read().split("if __name__=='__main__':")[0])
B=dict(Couch='+twin -biscuit',Tyrants='+crumpet -duchess',Snack='+landlord -eduardo',Shadow='+landlord +tufts -delilah -eclipse',Greg='+burglar +tabitha -biscuit -inkblot',Denial='')
show(dict(decks={},numbers={}))
for k in (dict(Greg='+burglar +tabitha -biscuit -hairball'),dict(Greg='+burglar -biscuit'),dict(Greg='+tabitha -biscuit'),dict(Greg='+burglar +tabitha -biscuit -hairball',Shadow='+landlord -delilah'),dict(Greg='+burglar +tabitha -biscuit -hairball',Shadow='+tufts -eclipse'),
          dict(Greg='+burglar +tabitha -biscuit -hairball',Shadow='+landlord +tufts -delilah -dinners'),dict(Greg='+burglar +tabitha -biscuit -hairball',Shadow='+landlord +loafington -delilah -eclipse')): go(**{**B,**k})
