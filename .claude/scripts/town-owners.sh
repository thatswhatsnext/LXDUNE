#!/usr/bin/env bash
# Check that a town branch changed only the files its agent owns.
#
#   .claude/scripts/town-owners.sh <agent> [branch] [base]
#
# <agent>  content | mechanics | graphics | interface | moodle | testing | lead
#          all: every changed file must be in the town's scope, and the live pages untouched
# branch   default HEAD
# base     default feature/town (origin/dev for "all")
#
# Compares committed files. For HEAD it also fails on uncommitted changes. Exit 0 when clean, 1 otherwise.
set -u
AGENT=${1:?usage: town-owners.sh <agent> [branch] [base]}
BRANCH=${2:-HEAD}
if [ "$AGENT" = all ]; then BASE=${3:-origin/dev}; else BASE=${3:-feature/town}; fi

content='^config/town/'
mechanics='^moodle-blocks/town/engine\.js$'
graphics='^moodle-blocks/town/art\.js$'
interface='^(moodle-blocks/town/town\.(js|css)|test/town\.html)$'
moodle='^(moodle-blocks/town/(store|links)\.js|generate/town-sync/.+|generate/town-shell\.js|generate/index\.html)$'
testing='^(test/town/.+|scripts/validate-town\.js|\.github/workflows/town\.yml|package\.json|package-lock\.json)$'
lead='^(docs/handoffs/(2026-12-23-town-build\.md|town/.+)|docs/ACTION-PLAN\.md|docs/reckoner-state\.md|config/town/town\.schema\.json|\.claude/.+|\.gitignore)$'
# The AT1 and AT2 corrections from fix/edse358-module4-at2, which the lead merges in at the start.
marks='^(config/units/EDSE358\.json|templates/(constructive-alignment-map|presubmission-checklist)-EDSE358.*\.html)$'

case "$AGENT" in
  content|mechanics|graphics|interface|moodle|testing|lead) allowed=${!AGENT} ;;
  all) allowed="($content)|($mechanics)|($graphics)|($interface)|($moodle)|($testing)|($lead)|($marks)" ;;
  review) allowed='^$' ;;
  *) echo "Unknown agent: $AGENT" >&2; exit 1 ;;
esac

git rev-parse --verify -q "$BRANCH^{commit}" >/dev/null || { echo "No such branch: $BRANCH" >&2; exit 1; }
base=$(git merge-base "$BASE" "$BRANCH") || { echo "$BRANCH shares no history with $BASE" >&2; exit 1; }
bad=0
while IFS= read -r f; do
  [ -z "$f" ] && continue
  if ! [[ $f =~ $allowed ]] || { [ "$AGENT" = content ] && [ "$f" = config/town/town.schema.json ]; }; then
    echo "NOT OWNED by $AGENT: $f"; bad=1
  fi
done < <(git -c core.quotepath=off diff --name-only --no-renames "$base" "$BRANCH")

if [ "$BRANCH" = HEAD ] && [ -n "$(git status --porcelain)" ]; then
  echo "Uncommitted changes:"; git status --short; bad=1
fi
[ $bad = 0 ] && echo "OK: $AGENT, $(git diff --name-only --no-renames "$base" "$BRANCH" | wc -l | tr -d ' ') files changed since $BASE"
exit $bad
