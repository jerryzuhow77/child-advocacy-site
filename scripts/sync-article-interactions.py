#!/usr/bin/env python3
"""Ensure the complete localized action row on every public article in a release.

Only shared interaction and public seasonal script tags are modified. Existing content, locale metadata,
canonical links, original navigation, and IDs are preserved.
"""
from argparse import ArgumentParser
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

BASE = "/child-advocacy-site/"
VERSION = "20261230-shelf-934ceb1"
ROOTS = {"news", "cases", "features", "historical-cases", "hearing-records", "activity-records", "court-comics"}
LOCALES = {"en", "ja", "zh-hans", "zh-hant"}
INDEXES = {"", "about", "social", "news", "cases", "features", "historical-cases", "hearing-records", "activity-records", "activity-records/albums", "court-comics", "global-protection-wall"}
SKIP = {"child-advocacy-site", "child-advocacy-site-main", "source", "handoffs", "global-protection-wall", "node_modules", "_site", "mirror"}
BESPOKE = {"court-comics/episode-05", "cases/kaikai/chapter-one"}
TOOLBAR = re.compile(r'<script\b(?=[^>]*(?:data-cpa-four-language-toolbar-script|src=["\'][^"\']*four-language-toolbar-20260901\.js))[^>]*>\s*</script>', re.I)
COMMENTS = re.compile(r'<script\b(?=[^>]*src=["\'][^"\']*article-comments-20260828\.js)[^>]*>\s*</script>', re.I)
ENGAGEMENT_CSS = re.compile(r'<link\b[^>]*data-cpa-article-engagement-style[^>]*>', re.I)
NOINDEX = re.compile(r'<meta\b(?=[^>]*name=["\']robots["\'])(?=[^>]*content=["\'][^"\']*noindex)', re.I)
REDIRECT = re.compile(r'<meta\b(?=[^>]*http-equiv=["\']refresh["\'])[^>]*>', re.I)
ARTICLE_META = re.compile(r'<meta\b(?=[^>]*property=["\']og:type["\'])(?=[^>]*content=["\']article["\'])[^>]*>', re.I)

def route(relative):
    parts = list(relative.parts[:-1]) if relative.name == "index.html" else list(relative.with_suffix("").parts)
    if parts and parts[0].lower() in LOCALES: parts.pop(0)
    if parts and parts[-1].lower() in LOCALES: parts.pop()
    return "/".join(x for x in parts if x.lower() not in {"zh-hans", "zh-hant"})

def active(path, root, html, listed=None):
    rel = path.relative_to(root)
    if any(p in SKIP or p.startswith(".") for p in rel.parts): return False
    name = route(rel)
    if name in INDEXES or REDIRECT.search(html): return False
    if NOINDEX.search(html) and name not in BESPOKE and path.resolve() not in (listed or set()): return False
    return (name.split("/")[0] in ROOTS and "/" in name) or bool(ARTICLE_META.search(html))

def refresh(path, root, html):
    name = route(path.relative_to(root))
    # Invalidate old article widgets that substituted the homepage key for English and Japanese.
    html = re.sub(r'(<script\b[^>]*\bsrc=["\'][^"\']*home-view-counter-20260811\.js)(?:\?[^"\']*)?(?=["\'])',
                  r'\1?v=12-feature-views', html, flags=re.I)
    existing = TOOLBAR.search(html)
    only = name in BESPOKE and (not existing or 'data-cpa-article-interactions-only' in existing.group() or 'data-cpa-actions-only' in existing.group())
    style = f'<link data-cpa-article-engagement-style rel="stylesheet" href="{BASE}assets/article-engagement-20261221.css?v=3-sc-views">'
    marker = " data-cpa-article-interactions-only data-cpa-actions-only" if only else ""
    bar = f'<script data-cpa-four-language-toolbar-script{marker} src="{BASE}assets/four-language-toolbar-20260901.js?v={VERSION}"></script>'
    comments = f'<script defer data-cpa-site-layer="article-comments" src="{BASE}assets/article-comments-20260828.js?v=20260905-comment-key-3&amp;fix=20261215-hk-2&amp;engagement={VERSION}"></script>'
    # Refresh exactly one tag, preserving its position and avoiding whitespace churn.
    def replace_tag(pattern, tag, closing, source):
        if pattern.search(source):
            seen = False
            def replace(_):
                nonlocal seen
                if seen: return ""
                seen = True
                return tag
            return pattern.sub(replace, source)
        # HTML permits omitted head/body end tags. A stylesheet link is also body-ok.
        for boundary in closing:
            match = re.search(boundary, source, re.I)
            if match: return source[:match.start()] + tag + "\n" + source[match.start():]
        return source + "\n" + tag + "\n"
    html = replace_tag(TOOLBAR, bar, (r'</body\s*>', r'</html\s*>'), html)
    html = replace_tag(COMMENTS, comments, (r'</body\s*>', r'</html\s*>'), html)
    html = replace_tag(ENGAGEMENT_CSS, style, (r'</head\s*>', r'<body\b[^>]*>', r'</body\s*>', r'</html\s*>'), html)
    return html

PETALS = '<script defer data-ny-petals src="/child-advocacy-site/assets/spring-2027/petals.js?v=934ceb1"></script>'

def seasonal(html):
    if 'data-ny-petals' in html:
        if html.count(PETALS) != 1 or html.count('data-ny-petals') != 1:
            raise SystemExit("Invalid spring loader count or version")
        return html
    close = re.search(r'</body\s*>|</html\s*>', html, re.I)
    pos = close.start() if close else len(html)
    return html[:pos] + PETALS + "\n" + html[pos:]

def run(root, check=False, require_manifest=True):
    root = root.resolve()
    paths = sorted(root.rglob("*.html"))
    manifest = root/"data/four-language-routes.json"
    data = json.loads(manifest.read_text())["routes"] if require_manifest else {}
    def physical(url):
        raw = urlsplit(url).path
        rel = raw.removeprefix(BASE).lstrip("/")
        p = root/rel
        return p if p.suffix == ".html" else p/"index.html"
    listed = {physical(url).resolve() for name, editions in data.items()
              if name.rstrip("/") not in INDEXES and "/" in name.rstrip("/") and name.split("/")[0] in ROOTS
              for url in editions.values()}
    active_paths = set()
    changed = 0
    public_pages = 0
    spring = (root / 'assets/spring-2027/petals.js').is_file()
    for path in paths:
        # The Pages archive also contains legacy source snapshots, some in
        # non-UTF-8 encodings. Never read or rewrite those non-public folders.
        rel = path.relative_to(root)
        if any(part in SKIP or part.startswith(".") for part in rel.parts): continue
        try:
            with path.open(encoding="utf-8", newline="") as fh: original = fh.read()
        except UnicodeDecodeError:
            if path.resolve() in listed or route(rel).split("/")[0] in ROOTS:
                raise SystemExit(f"Published article has an unsupported encoding: {rel}")
            print(f"Skipping non-article legacy file: {rel}")
            continue
        article = active(path, root, original, listed)
        public = spring and not REDIRECT.search(original) and (
            article or (not NOINDEX.search(original)
                        and rel.parts[0] not in {"assets", "scripts", "tests", "tools", "admin", "api"}
                        and re.search(r'<body\b', original, re.I)))
        if not article and not public: continue
        updated = original
        if public:
            public_pages += 1
            updated = seasonal(updated)
        if not article:
            if updated != original:
                changed += 1
                if not check:
                    with path.open("w", encoding="utf-8", newline="") as fh: fh.write(updated)
            continue
        active_paths.add(path.resolve())
        updated = refresh(path, root, updated)
        if len(TOOLBAR.findall(updated)) != 1 or len(COMMENTS.findall(updated)) != 1 or len(ENGAGEMENT_CSS.findall(updated)) != 1:
            raise SystemExit(f"Interaction tag count failed: {path.relative_to(root)}")
        if updated != original:
            changed += 1
            if not check:
                with path.open("w", encoding="utf-8", newline="") as fh: fh.write(updated)
    if require_manifest:
        missing = []
        for name, editions in data.items():
            neutral = name.rstrip("/")
            if neutral in INDEXES or "/" not in neutral or neutral.split("/")[0] not in ROOTS: continue
            for lang, url in editions.items():
                p = physical(url)
                # Redirects have no article content; their destinations must be covered.
                if p.exists() and p.resolve() not in active_paths:
                    text = p.read_text(encoding="utf-8")
                    if REDIRECT.search(text): continue
                if p.resolve() not in active_paths: missing.append(f"{name} {lang} {p.relative_to(root)}")
        if missing: raise SystemExit("Article editions missing interaction coverage:\n"+"\n".join(missing[:40]))
    if spring: print(f"Spring animation coverage: {public_pages} public pages, one shared script each.")
    if check and changed: raise SystemExit(f"{changed} pages need interaction or seasonal sync")
    print(f"Article interaction coverage: {len(active_paths)} physical article pages, {changed} updated; toolbar, comments and style present once per page.")

if __name__ == "__main__":
    ap = ArgumentParser()
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--fixture", action="store_true", help="Only for an isolated test tree without the full route manifest")
    args = ap.parse_args()
    run(args.root,args.check,not args.fixture)
