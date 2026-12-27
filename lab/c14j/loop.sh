#!/bin/bash
# loop.sh <film> engineX engineY progX progY 'target'
timeout 200 ./d <<< "await roll('$1'); await click($2,$3); await wait(900); await click($4,$5); await wait(900); await shot('$1q'); await click(...await on('$6',0)); await wait(400); const r=await settle(); await wait(700); await shot('$1'); return r"
