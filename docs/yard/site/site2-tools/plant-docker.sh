#!/bin/bash
# The real docker with one planted hang, for deploy step 5 (scripts/deploy/compose-up.sh) on the local site (the site2
# check, docs/yard/site/CHECK2.md 5). compose-up.sh calls it through its DOCKER setting:
#
#   PLANT=build          `compose build` never returns
#   PLANT=up             `compose up` never returns, and touches nothing (the build is skipped as done)
#   PLANT=up-after-stop  `compose up` stops the site's container, then never returns (the build is skipped as done)
#   PLANT=ps             every `compose ps` never returns, as when the daemon does not answer (the build is skipped)
#
# Each hang is an exec'd sleep, so the time limit's SIGTERM reaches it. SITE_CONTAINER names the container
# up-after-stop stops (default yard-site-test-hyperdraft-1).
args=" $* "
hang() { exec sleep 100000; }
case "${args}" in
  *" compose "*" build "* | *" compose "*" build")
    [ "${PLANT}" = build ] && hang
    exit 0
    ;;
  *" compose "*" up "*)
    [ "${PLANT}" = up ] && hang
    if [ "${PLANT}" = up-after-stop ]; then
      docker stop "${SITE_CONTAINER:-yard-site-test-hyperdraft-1}" > /dev/null
      hang
    fi
    ;;
  *" compose "*" ps "*)
    [ "${PLANT}" = ps ] && hang
    ;;
esac
exec docker "$@"
