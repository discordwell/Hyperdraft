#!/bin/bash
# Saves every 40 minutes until the rented machines stop (2026-12-23 14:00 UTC at the latest).
while [ $(date -u +%s) -lt $(date -u -d '2026-12-23 14:00' +%s) ]; do sleep 2400; { date -u; ~/moth-tools/save.sh; ~/moth-tools/save-tools.sh; } >> ~/moth-tools/save.log 2>&1; done
