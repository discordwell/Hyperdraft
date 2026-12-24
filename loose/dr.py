import sys; sys.path.insert(0,'~/lab/ask18')
from way import way; from rep import rep; from hint import ask, also
rep("src/wiki/about/draft.py",('''        ("#cards", "How do I get rid of a creature that does something as it dies?"''','''        ("#cards", "How do I get rid of an enchantment or an artifact?", "Thrashing Brontodon destroys either: pay 1 mana and sacrifice it. Mortify destroys an enchantment, Putrefy an artifact, and Meteor Golem anything but a land. "
         "Into the Roil only sends either back to their hand. When you have Journey to Nowhere destroyed, your creature comes back.",
         "how to get rid of <enchantment>", "how do i destroy <enchantment>", "what stops <enchantment>", "destroy an enchantment", "destroy an artifact", "remove their equipment", "how do i get rid of an aura on my creature", "how do i destroy an equipment"),
        ("#cards", "How do I get rid of a creature that does something as it dies?"'''))
way("draft","Why did my Phantasmal Dragon die?","why did my dragon die when i put <aura> on it","my dragon died when i put <aura> on it","my dragon died when i gave it a sword","dragon is gone after i equipped it")
way("draft","What are the windows with landscapes?","blue curtains in the windows","curtain in a window","the curtains are closed","blinds down in my windows")
way("draft","Do the others take cards so that I do not get them?","does bruno take cards just so i dont get them","does ada take my cards on purpose","do they take cards away from me")
ask("draft","Shambleshark or Master Biomancer first?","[Master Biomancer], if you can wait for four lands: [Shambleshark] then arrives with two more counters, as a 4/3. The other way round it grows by one only, but you have a creature two turns sooner.",
 "shambleshark first or master biomancer first")
TWO="The one that gets something from those that come after it, or gives them something: then every later one counts. If neither does, the one that uses up your mana, for what you do not use is gone at the end of the turn."
W=("<creature> or <creature> first","which creature should i play first","which one do i play first","which of my two cards first","play the cheap one or the big one first")
ask("draft","Which of two creatures should I play first?",TWO,*W)
ask("mtg","Which of two creatures should I play first?",TWO,*W)
STAY=("will the computer leave someone home to block","does the computer keep blockers","does the computer keep someone at home","does the computer attack with everything","will they have blockers after they attack")
ask("mtg","Does the computer keep somebody home to block?","On Hard, yes: before it attacks it weighs what you could strike back with. On Regular it does so only when your creatures could kill it in one attack. If its own attack kills you, it sends everybody that takes.",*STAY)
ask("draft","Does the computer keep somebody home to block?","On Hard, yes: before it attacks it weighs what you could strike back with. On Regular it does not think of that, so strike back after a large attack of theirs. If its own attack kills you, it sends everybody that takes.",*STAY)
