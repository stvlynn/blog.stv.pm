#!/usr/bin/env python3
"""Dynamic blocklist manager and prose linter for blog.stv.pm posts.

Maintains a two-tier blocklist in `references/blocklist.json`:
  - `forbidden`: hard ban (causes non-zero exit code on `check`)
  - `discouraged`: soft warning (reported for review, does not fail exit code unless `--strict`)

Usage:
  python3 .agents/skills/blog-writing/scripts/check_post.py check <path-or-slug>...
  python3 .agents/skills/blog-writing/scripts/check_post.py list
  python3 .agents/skills/blog-writing/scripts/check_post.py add --level forbidden|discouraged --pattern <text> [--regex] [--label <name>] [--reason <why>]
  python3 .agents/skills/blog-writing/scripts/check_post.py remove --pattern <text>
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SKILL_DIR = Path(__file__).resolve().parents[1]
BLOCKLIST_PATH = SKILL_DIR / "references" / "blocklist.json"
REPO_ROOT = SKILL_DIR.parents[2]
POSTS_DIR = REPO_ROOT / "content" / "posts"


def load_blocklist() -> dict:
    return json.loads(BLOCKLIST_PATH.read_text(encoding="utf-8"))


def save_blocklist(data: dict) -> None:
    BLOCKLIST_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def resolve_target(target: str) -> Path:
    candidate = Path(target)
    if candidate.is_file():
        return candidate
    by_slug = POSTS_DIR / target / "index.md"
    if by_slug.is_file():
        return by_slug
    sys.exit(f"Target not found: {target} (tried file path and {by_slug})")


def strip_non_prose(line: str) -> str:
    """Remove HTML tags, URLs, and inline markdown image/link targets while keeping visible text."""
    # Keep aria-label and visible text inside HTML figures; strip tag markup and SVG path data.
    if line.strip().startswith(("<svg", "</svg", "<path ")):
        return ""
    cleaned = re.sub(r"https?://\S+", "", line)
    cleaned = re.sub(r"!\[([^\]]*)\]\([^)]+\)", r"\1", cleaned)
    cleaned = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", cleaned)
    cleaned = re.sub(r'aria-label="([^"]*)"', r" \1 ", cleaned)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    return cleaned


def compile_rule(rule: dict) -> re.Pattern[str]:
    if rule.get("type") == "regex":
        return re.compile(rule["pattern"])
    return re.compile(re.escape(rule["pattern"]))


def check_file(path: Path, data: dict) -> tuple[list[dict], list[dict]]:
    lines = path.read_text(encoding="utf-8").splitlines()
    forbidden_rules = [(r, compile_rule(r)) for r in data["levels"]["forbidden"]["rules"]]
    discouraged_rules = [(r, compile_rule(r)) for r in data["levels"]["discouraged"]["rules"]]

    forbidden_hits: list[dict] = []
    discouraged_hits: list[dict] = []
    in_code_block = False

    for idx, raw_line in enumerate(lines, start=1):
        stripped = raw_line.strip()
        if stripped.startswith("```"):
            in_code_block = not in_code_block
            continue
        if in_code_block or stripped == "---":
            continue
        # Skip non-prose frontmatter metadata lines (keep title/summary text)
        if re.match(r"^(date|tags|topics|icon|cover|lang|notion):", stripped):
            continue

        text = strip_non_prose(raw_line)
        if not text.strip():
            continue

        for rule, rx in forbidden_rules:
            for match in rx.finditer(text):
                forbidden_hits.append(
                    {
                        "line": idx,
                        "label": rule.get("label", rule["pattern"]),
                        "matched": match.group(0),
                        "reason": rule.get("reason", ""),
                        "snippet": stripped[:100],
                    }
                )

        for rule, rx in discouraged_rules:
            for match in rx.finditer(text):
                discouraged_hits.append(
                    {
                        "line": idx,
                        "label": rule.get("label", rule["pattern"]),
                        "matched": match.group(0),
                        "reason": rule.get("reason", ""),
                        "snippet": stripped[:100],
                    }
                )

    return forbidden_hits, discouraged_hits


def cmd_check(args: argparse.Namespace) -> int:
    data = load_blocklist()
    total_forbidden = 0
    total_discouraged = 0

    for raw_target in args.targets:
        path = resolve_target(raw_target)
        forbidden_hits, discouraged_hits = check_file(path, data)
        total_forbidden += len(forbidden_hits)
        total_discouraged += len(discouraged_hits)

        try:
            display = str(path.relative_to(REPO_ROOT))
        except ValueError:
            display = str(path)

        print(f"=== {display} ===")
        if not forbidden_hits and not discouraged_hits:
            print("  CLEAN (0 forbidden, 0 discouraged)")
            continue

        if forbidden_hits:
            print(f"  [FORBIDDEN] {len(forbidden_hits)} hit(s):")
            for hit in forbidden_hits:
                print(f"    L{hit['line']} ({hit['label']} -> \"{hit['matched']}\"): {hit['snippet']}")
        else:
            print("  [FORBIDDEN] 0 hits")

        if discouraged_hits:
            print(f"  [DISCOURAGED] {len(discouraged_hits)} hit(s):")
            for hit in discouraged_hits:
                print(f"    L{hit['line']} ({hit['label']} -> \"{hit['matched']}\"): {hit['snippet']}")
        else:
            print("  [DISCOURAGED] 0 hits")

    print(f"\nSummary: {total_forbidden} forbidden, {total_discouraged} discouraged")
    if total_forbidden > 0:
        return 1
    if args.strict and total_discouraged > 0:
        return 2
    return 0


def cmd_list(_: argparse.Namespace) -> int:
    data = load_blocklist()
    for level in ("forbidden", "discouraged"):
        info = data["levels"][level]
        print(f"[{level.upper()}] {info['description']}")
        for rule in info["rules"]:
            kind = f" ({rule['type']})" if rule.get("type") == "regex" else ""
            label = rule.get("label", rule["pattern"])
            reason = f" — {rule['reason']}" if rule.get("reason") else ""
            print(f"  - {label}{kind}: `{rule['pattern']}`{reason}")
        print()
    return 0


def cmd_add(args: argparse.Namespace) -> int:
    data = load_blocklist()
    # Remove any existing rule with the same pattern from both levels so moves stay clean.
    for lvl in ("forbidden", "discouraged"):
        data["levels"][lvl]["rules"] = [
            r for r in data["levels"][lvl]["rules"] if r["pattern"] != args.pattern
        ]

    entry = {
        "pattern": args.pattern,
        "type": "regex" if args.regex else "literal",
        "label": args.label or args.pattern,
        "reason": args.reason or "",
    }
    data["levels"][args.level]["rules"].append(entry)
    save_blocklist(data)
    print(f"Added `{args.pattern}` to [{args.level}] in {BLOCKLIST_PATH.relative_to(REPO_ROOT)}")
    return 0


def cmd_remove(args: argparse.Namespace) -> int:
    data = load_blocklist()
    removed = 0
    for lvl in ("forbidden", "discouraged"):
        before = len(data["levels"][lvl]["rules"])
        data["levels"][lvl]["rules"] = [
            r for r in data["levels"][lvl]["rules"] if r["pattern"] != args.pattern and r.get("label") != args.pattern
        ]
        removed += before - len(data["levels"][lvl]["rules"])

    if removed == 0:
        print(f"No rule matched `{args.pattern}`.")
        return 1

    save_blocklist(data)
    print(f"Removed {removed} rule(s) matching `{args.pattern}` from {BLOCKLIST_PATH.relative_to(REPO_ROOT)}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Check blog posts against the dynamic blocklist.")
    sub = parser.add_subparsers(dest="command", required=True)

    p_check = sub.add_parser("check", help="Scan one or more posts (slug or file path).")
    p_check.add_argument("targets", nargs="+", help="Post slug(s) or markdown file path(s).")
    p_check.add_argument("--strict", action="store_true", help="Exit non-zero on discouraged hits too.")
    p_check.set_defaults(func=cmd_check)

    p_list = sub.add_parser("list", help="List all blocklist rules.")
    p_list.set_defaults(func=cmd_list)

    p_add = sub.add_parser("add", help="Add or move a term/pattern in the blocklist.")
    p_add.add_argument("--level", choices=("forbidden", "discouraged"), required=True)
    p_add.add_argument("--pattern", required=True, help="Literal string or regex pattern.")
    p_add.add_argument("--regex", action="store_true", help="Treat pattern as a regular expression.")
    p_add.add_argument("--label", help="Human-readable label for the rule.")
    p_add.add_argument("--reason", help="Short explanation of why this term is restricted.")
    p_add.set_defaults(func=cmd_add)

    p_rm = sub.add_parser("remove", help="Remove a term/pattern from the blocklist.")
    p_rm.add_argument("--pattern", required=True, help="Pattern or label to remove.")
    p_rm.set_defaults(func=cmd_remove)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
