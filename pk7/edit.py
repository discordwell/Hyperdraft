p='games/pokemon/index.tsx'; s=open(p).read()
old="""      if (/^Take from /.test(step.label) && at) return"""
new="""      const did = step.label.replace(/ \\((?:Active|Bench \\d+)\\)/g, ''), fresh = step.board.foe.bench.concat(step.board.you.bench).filter((id) => !before.cards[id]).map((id) => step.board.cards[id].name);
      if (/^Put .* on the Bench$/.test(did)) return `puts${did.slice(3)}`;
      if (step.kind === 'pick' && !at && fresh.length) return `puts ${counted(fresh)} on the Bench`; // several alike, taken at once
      if (/^Evolve /.test(did) && at) return `evolves ${at} into ${card(step.targets[0])?.name}`;
      const given = /^(?:Attach )?(.* Energy) to (.*)$/.exec(did);
      if (given) return `attaches ${given[1]} to ${given[2]}`;
      if (did.startsWith('Shuffle back ')) return `shuffles${did.slice(7)}`;
      if (/^Take from /.test(step.label) && at) return"""
assert s.count(old)==1
s=s.replace(old,new); open(p,'w').write(s)
