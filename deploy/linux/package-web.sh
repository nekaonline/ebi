#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$repo_root"

if [[ -n "$(git status --porcelain --untracked-files=all)" ]]; then
  echo "Refusing to package a dirty working tree; commit or discard changes first." >&2
  exit 1
fi

node_version="$(node --version)"
case "$node_version" in
  v22.*) ;;
  *)
    echo "Expected the validated Node.js 22.x build runtime, found $node_version." >&2
    exit 1
    ;;
esac

standalone_dir="apps/web/.next/standalone"
required_files=(
  "$standalone_dir/apps/web/server.js"
  "apps/web/scripts/smoke-standalone.mjs"
  "deploy/systemd/ebi-web.service.example"
  "docs/VM_DEPLOYMENT.md"
)
for required_file in "${required_files[@]}"; do
  if [[ ! -f "$required_file" ]]; then
    echo "Missing release input: $required_file (run npm run build:web first)." >&2
    exit 1
  fi
done

commit="$(git rev-parse --short=12 HEAD)"
output_dir="$repo_root/dist"
artifact_name="ebi-web-demo-${commit}.tar.gz"
mkdir -p "$output_dir"

staging_dir="$(mktemp -d)"
trap 'rm -rf "$staging_dir"' EXIT

mkdir -p \
  "$staging_dir/apps/web/.next" \
  "$staging_dir/apps/web/scripts" \
  "$staging_dir/deploy/systemd" \
  "$staging_dir/docs"
cp -a "$standalone_dir" "$staging_dir/apps/web/.next/standalone"
cp -p apps/web/scripts/smoke-standalone.mjs "$staging_dir/apps/web/scripts/"
cp -p deploy/systemd/ebi-web.service.example "$staging_dir/deploy/systemd/"
cp -p docs/VM_DEPLOYMENT.md "$staging_dir/docs/"

cat > "$staging_dir/RELEASE-MANIFEST.txt" <<EOF
Artifact: EBI standalone web demo for Ubuntu 24.04 internal VM testing
Git commit: $commit
Build Node.js: $node_version
Access: loopback only; use an authorized SSH tunnel
Scope: demo only; no business API, persistence, or real HR data
EOF

archive="$output_dir/$artifact_name"
tar -czf "$archive" -C "$staging_dir" .

listing="$(tar -tzf "$archive")"
for expected_path in \
  "apps/web/.next/standalone/apps/web/server.js" \
  "apps/web/scripts/smoke-standalone.mjs" \
  "deploy/systemd/ebi-web.service.example" \
  "docs/VM_DEPLOYMENT.md" \
  "RELEASE-MANIFEST.txt"; do
  if ! grep -Fq "$expected_path" <<< "$listing"; then
    echo "Packaged artifact is missing: $expected_path" >&2
    exit 1
  fi
done

(
  cd "$output_dir"
  sha256sum "$artifact_name" > "$artifact_name.sha256"
  sha256sum --check "$artifact_name.sha256"
)

printf 'Created VM demo artifact: %s\n' "$archive"
printf 'Checksum: %s.sha256\n' "$archive"
