export ROUNDS=2
export WAYS='{"no filter":"*{filter:none!important}","no sheet":".hs-shards,.hs-felt{display:none!important}","no hand":".hs-hand{display:none!important}","no wall":".hs-wall{display:none!important}","no fields":".hs-field{display:none!important}","no gems":".hs-gem{display:none!important}","no heroes":".hs-hero{display:none!important}","no glass":".hs-glass{display:none!important}","no turns":".t-turns{display:none!important}","no moving":".t-moving{display:none!important}"}'
uptime; node ~/lab/hs-polish/cost.mjs ${1:-phone}
