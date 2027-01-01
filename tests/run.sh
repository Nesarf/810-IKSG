#!/usr/bin/env bash
# 810 IKSG regression suite: audio asset check + Playwright suites.
set -uo pipefail
cd "$(dirname "$0")/.."
export PLAYWRIGHT_CORE="${PLAYWRIGHT_CORE:-/root/workspace/node_modules/playwright-core/index.mjs}"
export CHROME_PATH="${CHROME_PATH:-/root/.cache/ms-playwright/chromium-1260/chrome-linux-arm64/chrome}"

echo "== audio asset check =="
python3 tests/check_audio.py || exit 1

TMP_CACHE=0
if [ ! -f assets/www/ai-cache.js ] && [ -f tests/fixtures/ai-cache.test.js ]; then
  cp tests/fixtures/ai-cache.test.js assets/www/ai-cache.js
  TMP_CACHE=1
fi
cleanup() { if [ "$TMP_CACHE" = "1" ]; then rm -f assets/www/ai-cache.js; fi; }
trap cleanup EXIT

fail=0
for t in tests/test_ikskg_*.mjs; do
  echo "== $(basename "$t") =="
  if ! node "$t"; then fail=1; fi
done
if [ "$fail" -ne 0 ]; then echo "SOME TESTS FAILED"; exit 1; fi
echo "ALL TESTS PASSED"
