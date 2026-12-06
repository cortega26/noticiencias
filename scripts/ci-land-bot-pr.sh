#!/usr/bin/env bash
# ci-land-bot-pr.sh <branch> <pr-title>
#
# Creates a PR for the given branch and merges it once the required checks
# pass. Used by bot workflows (sync-contract-snapshot, generate-metrics)
# whose direct pushes to main are rejected by branch protection (required
# checks validate + build).
#
# Requires:
#   GH_TOKEN=<GITHUB_TOKEN>  (workflow permissions: contents + pull-requests)
#   branch pushed to origin as <branch>
#
# Fails loudly (exit 1) if the checks fail or the merge times out; in the
# timeout case the PR is left open for a human to merge.
set -euo pipefail

BRANCH="$1"
TITLE="$2"

PR_URL="$(gh pr create --base main --head "$BRANCH" --title "$TITLE" \
  --body "Automated change committed by a scheduled workflow; merged automatically once required checks pass.")"
printf '%s\n' "$PR_URL"
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  printf 'url=%s\n' "$PR_URL" >> "$GITHUB_OUTPUT"
fi

CHECKS_ERR_FILE="$(mktemp)"
trap 'rm -f "$CHECKS_ERR_FILE"' EXIT

# 90 polls x 10s = 15 min. Longer than a plain 10-min window so runner queue
# delays (Content Guard can sit queued for tens of minutes) don't mask a
# later check failure as a timeout.
for i in $(seq 1 90); do
  : > "$CHECKS_ERR_FILE"
  if CHECKS=$(gh pr checks "$BRANCH" --required 2>"$CHECKS_ERR_FILE"); then
    CHECKS_STATUS=0
  else
    CHECKS_STATUS=$?
  fi
  CHECKS_ERROR="$(<"$CHECKS_ERR_FILE")"
  if [ "$CHECKS_STATUS" -ne 0 ] && [ -z "$CHECKS" ]; then
    CHECKS_ERROR=${CHECKS_ERROR//$'\n'/ }
    echo "::warning::gh pr checks returned no output (exit ${CHECKS_STATUS}); retrying. ${CHECKS_ERROR}"
  fi

  if [ -n "$CHECKS" ]; then
    FAILED=$(printf '%s\n' "$CHECKS" | grep -cE $'\t(fail|cancel)' || true)
    PENDING=$(printf '%s\n' "$CHECKS" | grep -c $'\tpending' || true)
    PASSED=$(printf '%s\n' "$CHECKS" | grep -c $'\tpass' || true)
    if [ "$FAILED" -gt 0 ]; then
      echo "::error::PR checks failed or cancelled for ${BRANCH}."
      printf '%s\n' "$CHECKS"
      exit 1
    fi
    if [ "$PENDING" -eq 0 ] && [ "$PASSED" -gt 0 ]; then
      gh pr merge "$BRANCH" --merge --delete-branch
      echo "PR ${BRANCH} merged onto main."
      exit 0
    fi
  fi
  sleep 10
done

echo "::error::Timed out waiting for required checks on ${BRANCH} — PR left open for manual merge."
echo "Last known check state:"
gh pr checks "$BRANCH" --required 2>/dev/null || echo "(no required checks reported yet)"
exit 1
