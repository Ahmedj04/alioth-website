"""Inline the shared header and footer into the statically served HTML routes."""

import argparse
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


def block_pattern(name):
    return re.compile(rf"<!-- {name}:start -->.*?<!-- {name}:end -->", re.DOTALL)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report stale pages without writing")
    args = parser.parse_args()
    template = (ROOT / "_includes/chrome.inc").read_text(encoding="utf-8")
    patterns = [block_pattern(name) for name in ("site-header", "site-footer")]
    routes = sorted([*ROOT.glob("*.html"), *(ROOT / "blog").glob("*.html")])
    stale = []
    for route in routes:
        source = route.read_text(encoding="utf-8")
        rendered = source
        for pattern in patterns:
            shared_block = pattern.search(template).group()
            rendered, count = pattern.subn(lambda _: shared_block, rendered)
            if count != 1:
                raise SystemExit(f"Expected one {pattern.pattern} block in {route.name}")
        if source == rendered:
            continue
        stale.append(route.relative_to(ROOT))
        if not args.check:
            route.write_text(rendered, encoding="utf-8", newline="\n")

    if args.check and stale:
        raise SystemExit("Stale shared markup in " + ", ".join(map(str, stale)))
    print(f"Checked {len(routes)} routes. Updated {len(stale)}.")


if __name__ == "__main__":
    main()
