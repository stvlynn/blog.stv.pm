#!/usr/bin/env bash
# Download Notion-hosted files for one post from signed S3 URLs.
#
# Signed URLs returned by one Notion MCP `get-file-download-urls` call share the
# credential, date and security token; only the file id, signature and name differ.
# Usage:
#   CRED=... DATE=... TOK=... apps/blog/scripts/notion/download-assets.sh <post-dir> <<'LIST'
#   <fileId> <signature> <url-encoded name>
#   LIST
# Writes files into <post-dir> and appends "<fileId>\t<localName>" to
# <post-dir>/.notion-assets.tsv, which apps/blog/scripts/notion/normalize.mjs uses to
# rewrite notion-file-block:// references.
set -euo pipefail
dir="$1"
space="df8016f2-7cba-4365-a97c-23016c06db49"
manifest="$dir/.notion-assets.tsv"
touch "$manifest"
while read -r fid sig name; do
  [ -z "${fid:-}" ] && continue
  decoded=$(python3 -c 'import sys,urllib.parse as u;print(u.unquote(u.unquote(sys.argv[1])))' "$name")
  local_name="$decoded"
  if [ -e "$dir/$local_name" ] && ! grep -q "^$fid	" "$manifest"; then
    local_name="${fid:0:8}-$decoded"
  fi
  url="https://prod-files-secure.s3.us-west-2.amazonaws.com/$space/$fid/$name?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=$CRED%2F$(echo "$DATE" | cut -c1-8)%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=$DATE&X-Amz-Expires=300&X-Amz-Security-Token=$TOK&X-Amz-Signature=$sig&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject"
  if curl -sf -o "$dir/$local_name" "$url"; then
    grep -q "^$fid	" "$manifest" || printf '%s\t%s\n' "$fid" "$local_name" >> "$manifest"
    echo "ok   $local_name"
  else
    echo "FAIL $decoded" >&2
  fi
done
