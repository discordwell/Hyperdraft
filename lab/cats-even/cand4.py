exec(open('cand2.py').read().split("if __name__=='__main__':")[0])
S='+landlord +tufts -delilah -dinners'
for k in (dict(Greg='+burglar +tabitha -biscuit -inkblot'),dict(Greg='+burglar -inkblot'),dict(Greg='+tabitha -inkblot'),dict(Greg='+burglar -biscuit'),dict(Greg='+burglar -hairball'),
          dict(Greg='+burglar +tabitha -biscuit -inkblot',Shadow='+landlord +tufts -delilah -eclipse'),dict(Greg='+burglar +tabitha -biscuit -inkblot',Shadow='+inkblot +landlord -delilah -dinners'),
          dict(Greg='+burglar +tabitha -biscuit -inkblot',Shadow='+landlord +tufts -eclipse -dinners'),
          dict(Greg='+burglar +tabitha -biscuit -inkblot',Tyrants='+crumpet -cinnamon'),dict(Greg='+burglar +tabitha -biscuit -inkblot',Tyrants='+pillow -cinnamon'),dict(Greg='+burglar +tabitha -biscuit -inkblot',Tyrants='+pillow -duchess'),
          dict(Greg='+burglar +tabitha -biscuit -inkblot',Couch='+twin -snuggles'),dict(Greg='+burglar +tabitha -biscuit -inkblot',Denial='+pancake -phantom')): go(**{'Shadow':S,**k})
