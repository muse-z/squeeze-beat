#!/bin/bash
# Publishes the version in nsh.json as a GitHub Release: the Mac app, the signed
# package of the app's code that installed Mac and iPhone apps update to, and the
# signed manifest they read.
#
#   tools/release.sh            build and verify into dist/, publish nothing
#   tools/release.sh --publish  the same, then create the GitHub Release
#
# Raise `version` and `build` in nsh.json and write CHANGES.md first.
set -euo pipefail
cd "$(dirname "$0")/.."

# Installed apps only take packages made for their runtime or an older one, so
# releases stay on the nsh the first app shipped with. Raising it needs a new app
# on iPhone; Macs replace themselves.
NSH_VERSION=0.12.0
NSH="${NSH:-$HOME/.nsh-$NSH_VERSION/bin/nsh}"
KEYS="${SQUEEZE_BEAT_KEYS:-$HOME/.nsh-keys/squeeze-beat}"
REPO=muse-z/squeeze-beat

field() { python3 -c 'import json,sys; print(json.load(open("nsh.json"))[sys.argv[1]])' "$1"; }
VERSION=$(field version) BUILD=$(field build) ID=$(field id)
TAG="v$VERSION"
PACKAGE="dist/$ID-$BUILD.nshpkg"

[[ "$("$NSH" --version)" == "nsh $NSH_VERSION "* ]] || { echo "need nsh $NSH_VERSION at $NSH" >&2; exit 1; }
if [[ "${1:-}" == --publish ]]; then
  [[ -z "$(git status --porcelain)" ]] || { echo "commit your changes first" >&2; exit 1; }
  [[ "$(gh api "repos/$REPO/commits/main" --jq .sha)" == "$(git rev-parse HEAD)" ]] || { echo "push main first" >&2; exit 1; }
  ! gh release view "$TAG" -R "$REPO" >/dev/null 2>&1 || { echo "$TAG exists: raise version and build" >&2; exit 1; }
fi

rm -rf dist && mkdir dist
"$NSH" check
"$NSH" test & tests=$!
"$NSH" package --target macos --sign - -o dist
wait "$tests"

"$NSH" publish --key "$KEYS/release.secret" --cert "$KEYS/release.cert" -o "$PACKAGE"
"$NSH" verify "$PACKAGE" --root "$KEYS/root.pub"
"$NSH" update-manifest dist/*.tar.gz --package "$PACKAGE" --notes CHANGES.md --key "$KEYS/update.secret" -o dist \
  --base-url "https://github.com/$REPO/releases/download/$TAG"

if [[ "${1:-}" == --publish ]]; then
  gh release create "$TAG" dist/*.tar.gz "$PACKAGE" dist/latest.json dist/latest.json.sig \
    -R "$REPO" --target "$(git rev-parse HEAD)" --title "Squeeze Beat $VERSION" --notes-file CHANGES.md
fi
ls -la dist
