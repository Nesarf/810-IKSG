#!/usr/bin/env bash
# Apply GitHub classic branch protection to main for Nesarf/810-IKSG.
# Needs a token with admin rights on the repo:
#   classic PAT: repo scope; fine-grained PAT: Administration (read and write).
# Usage: GITHUB_TOKEN=xxx bash tools/set_branch_protection.sh
set -euo pipefail
TOKEN="${GITHUB_TOKEN:-${GH_TOKEN:-}}"
if [ -z "$TOKEN" ]; then echo "GITHUB_TOKEN (or GH_TOKEN) is required" >&2; exit 1; fi
REPO="${REPO:-Nesarf/810-IKSG}"
BRANCH="${BRANCH:-main}"
curl -fsS -X PUT \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/vnd.github+json" \
  -H "X-GitHub-Api-Version: 2022-11-28" \
  "https://api.github.com/repos/$REPO/branches/$BRANCH/protection" \
  -d '{"required_status_checks":null,"enforce_admins":true,"required_pull_request_reviews":{"dismiss_stale_reviews":true,"require_code_owner_reviews":false,"required_approving_review_count":1,"require_last_push_approval":false},"restrictions":null,"required_linear_history":true,"allow_force_pushes":false,"allow_deletions":false,"lock_branch":false,"allow_fork_syncing":false}'
echo
