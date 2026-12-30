#!/usr/bin/env python3
"""Keep physical Simplified Chinese pages structurally aligned with zh-Hant sources.\n\nThe generated HTML is deployed to both GitHub Pages and the Hong Kong mirror.\n"""

from __future__ import annotations

import argparse
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

from opencc import OpenCC


ROOT = Path(__file__).resolve().parents[2]
BASE = "/child-advocacy-site/"
HK_BASE = "https://cn.globalprotectionwall.com"
HK_ROOT_ROUTES = {"news/child-safety-network-20260914/"}
URL_ATTR_RE = re.compile(r"(?P<prefix>\b(?:href|src|(?<!-)action|poster|data-(?:src-han[ts]|traditional|simplified)(?=\s*=\s*[\"'](?:\.\./)+assets/))\s*=\s*)(?P<quote>[\"'])(?P<url>.*?)(?P=quote)", re.I | re.S)
MAIN_RE = re.compile(r"<main\b[^>]*>[\s\S]*?</main>", re.I)
# These two articles render their body into #article-root at runtime; their
# locale-specific scripts are maintained as complete editions, not fragments
# suitable for static OpenCC replacement.
DYNAMIC_ARTICLE_ROOT_ROUTES = {
    "news/tainan-child-participation-20261121/",
    "news/taipei-mediation-path-20261120/",
}
KAIKAI_ROUTES = {
    "features/kaikai-grandmother-rescue-barriers/",
    "features/social-observation/child-abuse-recognition-blind-spots/",
}

LANGUAGE_ASSET_REWRITES = {
    "news/child-safety-network-20260914/": (
        ("poster-zh-hant.svg", "poster-zh-hans.svg"),
        ("poster-zh-hant.jpg", "poster-zh-hans.jpg"),
        ("poster-zh-hant.png", "poster-zh-hans.png"),
        ("comparison-poster-zh-Hant.png", "comparison-poster-zh-Hans.png"),
    ),
    "features/social-observation/reporting-duty-question-20260919/": (
        ("comparison-poster-zh-Hant.png", "comparison-poster-zh-Hans.png"),
        ("source-poster-zh-hant.jpg", "source-poster-zh-hans.jpg"),
    ),
}


def repo_path(url: str) -> Path | None:
    parsed = urlsplit(url)
    if parsed.query:
        return None
    path = parsed.path
    if path.startswith(BASE):
        relative = path[len(BASE):]
    else:
        # A small set of public wall pages intentionally lives at the Hong
        # Kong root, while the legacy mirror remains under BASE.
        root_route = next(
            (route for route in HK_ROOT_ROUTES
             if path == "/" + route.rstrip("/") or path.startswith("/" + route)),
            None,
        )
        if root_route is None:
            return None
        relative = path.lstrip("/")
    if not relative or relative.endswith("/"):
        relative += "index.html"
    return ROOT / relative


def is_noindex(text: str) -> bool:
    """Redirect and hidden pages are not physical language editions."""
    return bool(re.search(r"<meta\b(?=[^>]*name=['\"]robots['\"])(?=[^>]*content=['\"][^'\"]*noindex)", text, re.I))


def normalize_page_path(path: Path) -> Path:
    if path.is_dir() or path.suffix == "":
        return path / "index.html"
    return path


def relative_repo_target(raw_url: str, source: Path) -> Path | None:
    parsed = urlsplit(raw_url)
    if parsed.scheme or parsed.netloc or raw_url.startswith(("#", "//", "data:", "mailto:", "tel:", "javascript:")):
        return None
    if parsed.path.startswith(BASE):
        resolved = ROOT / parsed.path[len(BASE):]
    elif parsed.path.startswith("/"):
        return None
    else:
        resolved = source.parent / parsed.path
    try:
        resolved = resolved.resolve()
        resolved.relative_to(ROOT.resolve())
    except (OSError, ValueError):
        return None
    return normalize_page_path(resolved)


def rebase_url(raw_url: str, source: Path, target: Path, source_to_hans: dict[Path, str]) -> str:
    parsed = urlsplit(raw_url)
    resolved = relative_repo_target(raw_url, source)
    if resolved is None:
        return raw_url
    resolved = resolved.resolve()
    resolved_repo = resolved.relative_to(ROOT.resolve()).as_posix()
    target_repo = target.resolve().relative_to(ROOT.resolve()).as_posix()
    # Keep chapter navigation on the current public host. In particular, do
    # not propagate the Traditional Chinese source's explicit language query.
    if target_repo == "hearing-records/prison-watch/kaikai-final-chapter/zh-Hans/index.html":
        if raw_url == BASE + "cases/kaikai/chapter-one/":
            return BASE + "zh-Hans/cases/kaikai/chapter-one/"
        if raw_url in (BASE + "?lang=zh-Hant#kaikai-chapters",
                       BASE + "features/social-observation/child-abuse-recognition-blind-spots/?lang=zh-Hant"):
            return raw_url.replace("lang=zh-Hant", "lang=zh-Hans")
    if (
        resolved_repo.startswith("assets/")
        and any(target_repo.startswith(route) for route in HK_ROOT_ROUTES)
    ):
        # Hong Kong root routes are served outside BASE, while shared assets
        # remain under /child-advocacy-site/. A repository-relative URL would
        # escape to /assets/ and break on the public mirror.
        return urlunsplit(("", "", BASE + resolved_repo, parsed.query, parsed.fragment))
    hans_url = source_to_hans.get(resolved)
    if hans_url:
        destination = urlsplit(hans_url)
        query = parsed.query or destination.query
        fragment = parsed.fragment
        return urlunsplit((destination.scheme, destination.netloc, destination.path, query, fragment))
    rel = os.path.relpath(resolved, target.parent.resolve()).replace(os.sep, "/")
    if not rel.startswith("."):
        rel = "./" + rel
    return urlunsplit(("", "", rel, parsed.query, parsed.fragment))


def convert_html(fragment: str, source: Path, target: Path, source_to_hans: dict[Path, str], converter: OpenCC) -> str:
    protected: list[str] = []

    def protect(match: re.Match[str]) -> str:
        url = rebase_url(match.group("url"), source, target, source_to_hans)
        token = f"__CPA_PROTECTED_URL_{len(protected):05d}__"
        protected.append(url)
        return f'{match.group("prefix")}{match.group("quote")}{token}{match.group("quote")}'

    converted = converter.convert(URL_ATTR_RE.sub(protect, fragment))
    for index, url in enumerate(protected):
        converted = converted.replace(f"__CPA_PROTECTED_URL_{index:05d}__", url)
    return converted


def replace_link_href(document: str, rel_value: str, href: str) -> str:
    """Replace the complete metadata tag so repeated syncs stay idempotent."""
    tag_re = re.compile(r"<link\b[^>]*>", re.I)
    for match in tag_re.finditer(document):
        tag = match.group(0)
        if not re.search(rf"\brel\s*=\s*([\"']){re.escape(rel_value)}\1", tag, re.I):
            continue
        replacement = f'<link rel="{rel_value}" href="{href}">'
        return document[:match.start()] + replacement + document[match.end():]
    return re.sub(r"</head>", f'<link rel="{rel_value}" href="{href}">\n</head>', document, count=1, flags=re.I)


def replace_hreflang(document: str, locale: str, href: str) -> str:
    tag_re = re.compile(r"<link\b[^>]*>", re.I)
    for match in tag_re.finditer(document):
        tag = match.group(0)
        if not re.search(rf"\bhreflang\s*=\s*([\"']){re.escape(locale)}\1", tag, re.I):
            continue
        replacement = f'<link rel="alternate" hreflang="{locale}" href="{href}">'
        return document[:match.start()] + replacement + document[match.end():]
    return document


def replace_og_url(document: str, href: str) -> str:
    tag_re = re.compile(r"<meta\b[^>]*>", re.I)
    for match in tag_re.finditer(document):
        tag = match.group(0)
        if not re.search(r"\bproperty\s*=\s*([\"'])og:url\1", tag, re.I):
            continue
        replacement = f'<meta property="og:url" content="{href}">'
        return document[:match.start()] + replacement + document[match.end():]
    return document


def ensure_shared_record_assets(document: str, source: str) -> str:
    """Carry required transcript assets into older physical locale shells."""
    patterns = (
        (r'<link\b[^>]*href=["\'][^"\']*pw-verbatim\.css[^"\']*["\'][^>]*>', "</head>"),
        (r'<script\b[^>]*src=["\'][^"\']*pw-verbatim\.js[^"\']*["\'][^>]*></script>', "</body>"),
    )
    for pattern, marker in patterns:
        source_tag = re.search(pattern, source, re.I)
        if source_tag and not re.search(pattern, document, re.I):
            document = document.replace(marker, source_tag.group(0) + "\n" + marker, 1)
    return document

NEWS_HELP = re.compile(r'<section class="news-shell news-help".*?</section>', re.I | re.S)
NEWS_CONTACTS = {
    'zh-Hant': ('taiwanHelpTitle', 'tel:113', 'https://ecare.mohw.gov.tw/', 'tel:110'),
    'zh-Hans': ('hongKongHelpTitle', 'tel:+85223432255', 'https://www.swd.gov.hk/tc/department/', 'tel:999'),
}


def news_signature_input(fragment: str, locale: str) -> str:
    """Validate regional contacts before comparing the shared news template."""
    title, hotline, authority, emergency = NEWS_CONTACTS[locale]
    panels = NEWS_HELP.findall(fragment)
    if len(panels) != 1:
        raise ValueError(f'{locale}: expected exactly one news help panel')
    panel = panels[0]
    if (f'aria-labelledby="{title}"' not in panel or f'id="{title}"' not in panel
            or re.findall(r'<a\b[^>]*\shref="([^"]+)"', panel) != [hotline, authority, emergency]):
        raise ValueError(f'{locale}: incorrect regional help heading or destinations')
    for target in (hotline, emergency):
        label = re.search(rf'href="{re.escape(target)}"[^>]*>\s*<strong>([^<]+)</strong>', panel)
        if not label or label[1].replace(' ', '') != target.removeprefix('tel:').removeprefix('+852'):
            raise ValueError(f'{locale}: phone label does not match {target}')
    fallback = re.search(r'<noscript>(.*?)</noscript>', fragment, re.S)
    if not fallback or emergency[4:] not in fallback[1] or (locale == 'zh-Hans' and '113／110' in fallback[1]):
        raise ValueError(f'{locale}: wrong emergency number in the no-script message')
    # Normalize only the checked attributes inside this one section. All tags,
    # other IDs and external references remain subject to the normal comparison.
    normalized = panel.replace(f'id="{title}"', 'id="regionalHelpTitle"').replace(
        f'href="{authority}"', 'href="https://regional-help.invalid/"')
    return fragment.replace(panel, normalized, 1)


def same_structure(route: str, source: str, target: str) -> bool:
    if route == 'news/':
        source = news_signature_input(source, 'zh-Hant')
        target = news_signature_input(target, 'zh-Hans')
    return structural_signature(source) == structural_signature(target)


def structural_signature(fragment: str) -> dict[str, object]:
    tags = {tag: len(re.findall(rf"<{tag}\b", fragment, re.I)) for tag in ("h1", "h2", "h3", "p", "li", "details", "section", "article")}
    ids = sorted(re.findall(r"\bid\s*=\s*[\"']([^\"']+)", fragment, re.I))
    sources = sorted(set(re.findall(r"\bhref\s*=\s*[\"'](https?://[^\"']+)", fragment, re.I)))
    sources = [url for url in sources if "jerryzuhow77.github.io" not in url and "cn.globalprotectionwall.com" not in url]
    return {"tags": tags, "ids": ids, "sources": sources}


def synchronize(check_only: bool) -> int:
    manifest = json.loads((ROOT / "data/four-language-routes.json").read_text(encoding="utf-8"))
    pairs: list[tuple[str, Path, Path, str]] = []
    source_to_hans: dict[Path, str] = {}
    errors: list[str] = []

    for route, editions in manifest["routes"].items():
        hans_url = editions.get("zh-Hans")
        hant_url = editions.get("zh-Hant")
        if not hans_url:
            continue
        if not hans_url.startswith(HK_BASE):
            errors.append(f"{route}: zh-Hans URL is not on the Hong Kong mirror")
            continue
        if not hant_url:
            continue
        source = repo_path(hant_url)
        target = repo_path(hans_url)
        # A stale manifest can temporarily retain a legacy redirect route.
        # Do not treat noindex redirects as source material for a physical locale.
        if source and source.exists() and is_noindex(source.read_text(encoding="utf-8")):
            continue
        if source:
            source_to_hans[source.resolve()] = hans_url
        if source and target and source != target:
            pairs.append((route, source, target, hans_url))

    if check_only:
        for route, source, target, hans_url in pairs:
            if not source.exists() or not target.exists():
                errors.append(f"{route}: missing physical source or zh-Hans page")
                continue
            target_text = target.read_text(encoding="utf-8")
            source_main = MAIN_RE.search(source.read_text(encoding="utf-8"))
            target_main = MAIN_RE.search(target_text)
            if not source_main or not target_main:
                if route in DYNAMIC_ARTICLE_ROOT_ROUTES:
                    source_root = '<div id="article-root"' in source.read_text(encoding="utf-8")
                    target_root = '<div id="article-root"' in target_text
                    if source_root and target_root:
                        continue
                errors.append(f"{route}: missing main element")
                continue
            try:
                matches = same_structure(route, source_main.group(0), target_main.group(0))
            except ValueError as error:
                errors.append(f"{route}: {error}")
                continue
            if route == "hearing-records/prison-watch/kaikai-final-chapter/":
                for edition in (source_main, target_main):
                    commands = re.findall(r'data-puppet-action="([^"]+)"', edition.group(0))
                    if sorted(commands) != ["next", "pause", "play", "prev", "replay", "skip"]:
                        errors.append(f"{route}: broken puppet playback command")
                if f'href="{BASE}zh-Hans/cases/kaikai/chapter-one/"' not in target_main.group(0):
                    errors.append(f"{route}: wrong previous chapter language")
            if not matches:
                errors.append(f"{route}: zh-Hans main content is not structurally complete")
            if route in KAIKAI_ROUTES and "剀剀" in target_text:
                errors.append(f"{route}: mixed Simplified proper name 剀剀 remains; use 凯凯")
            if route in KAIKAI_ROUTES and "凯凯" not in target_text:
                errors.append(f"{route}: expected Simplified proper name 凯凯 is missing")
            if not re.search(r'<html\b[^>]*lang=["\']zh-Hans["\']', target_text, re.I):
                errors.append(f"{route}: physical zh-Hans page has the wrong lang")
            if not re.search(rf'<link\b(?=[^>]*rel=["\']canonical["\'])(?=[^>]*href=["\']{re.escape(hans_url)}["\'])', target_text, re.I):
                errors.append(f"{route}: canonical does not point to the Hong Kong mirror")
            canonical_tags = [
                tag for tag in re.findall(r"<link\b[^>]*>", target_text, re.I)
                if re.search(r"\brel\s*=\s*([\"'])canonical\1", tag, re.I)
            ]
            if len(canonical_tags) != 1 or len(re.findall(r"\bhref\s*=", canonical_tags[0], re.I)) != 1:
                errors.append(f"{route}: canonical metadata is duplicated or malformed")
        if errors:
            raise SystemExit("\n".join(errors))
        print(f"Verified {len(pairs)} physical zh-Hans pages and all manifest mirror URLs.")
        return 0

    converter = OpenCC("t2s")
    changed = 0
    for route, source, target, hans_url in pairs:
        if not source.exists():
            errors.append(f"{route}: missing physical source page")
            continue
        source_text = source.read_text(encoding="utf-8")
        target_text = target.read_text(encoding="utf-8") if target.exists() else source_text
        source_main = MAIN_RE.search(source_text)
        target_main = MAIN_RE.search(target_text)
        if not source_main or not target_main:
            if route in DYNAMIC_ARTICLE_ROOT_ROUTES:
                source_root = '<div id="article-root"' in source_text
                target_root = '<div id="article-root"' in target_text
                if source_root and target_root:
                    continue
            errors.append(f"{route}: missing source or target main element")
            continue
        converted_main = convert_html(source_main.group(0), source, target, source_to_hans, converter)
        if route == "news/liu-sisters-january-hearings-20261215/":
            # The article's inline navigation is inside the translated main.
            converted_main = converted_main.replace(
                f'href="{HK_BASE}{BASE}?lang=zh-Hant">← 回首页',
                f'href="{HK_BASE}{BASE}?lang=zh-Hans">← 回首页', 1,
            ).replace(
                'hreflang="zh-Hant" aria-current="page">繁体中文',
                'hreflang="zh-Hant">繁体中文', 1,
            ).replace(
                'hreflang="zh-Hans">简体中文',
                'hreflang="zh-Hans" aria-current="page">简体中文', 1,
            )
        # Inline video-loader strings are not HTML attributes and therefore are
        # not covered by URL_ATTR_RE. Rebase this split MP4 path explicitly for
        # the physical zh-Hans sibling page, so the complete on-site recording
        # stays playable after every synchronization.
        converted_main = converted_main.replace(
            '"./videos/segments/tamsui-advocacy-20261031.part-"',
            '"../videos/segments/tamsui-advocacy-20261031.part-"',
        )
        if route in KAIKAI_ROUTES:
            converted_main = converted_main.replace("剀剀", "凯凯")
        for source_asset, target_asset in LANGUAGE_ASSET_REWRITES.get(route, ()):
            converted_main = converted_main.replace(source_asset, target_asset)
        # The Hong Kong mirror uses its own emergency-help contacts on the Simplified
        # Chinese news hub. Preserve that localized section while synchronizing the
        # shared news layout and article listing.
        if route == "news/":
            target_help = NEWS_HELP.search(target_main.group(0))
            converted_help = NEWS_HELP.search(converted_main)
            if not target_help or not converted_help:
                raise SystemExit("news/: missing regional help panel")
            converted_main = converted_main[:converted_help.start()] + target_help.group(0) + converted_main[converted_help.end():]
            converted_main = re.sub(
                r'(<noscript>.*?)113／110(.*?</noscript>)',
                r'\g<1>999\g<2>', converted_main, flags=re.S,
            )
        target_fragment = target_main.group(0)
        if re.match(r'<main\b[^>]*\bdata-cpa-reviewed-translation="zh-Hans"', target_fragment, re.I):
            if not same_structure(route, source_main.group(0), target_fragment):
                errors.append(f"{route}: reviewed zh-Hans translation needs the same sections and sources as zh-Hant")
                continue
            converted_main = target_fragment
        updated = target_text[:target_main.start()] + converted_main + target_text[target_main.end():]
        updated = ensure_shared_record_assets(updated, source_text)
        updated = re.sub(r'(<html\b[^>]*\blang\s*=\s*)["\'][^"\']+["\']', r'\1"zh-Hans"', updated, count=1, flags=re.I)
        updated = replace_link_href(updated, "canonical", hans_url)
        updated = replace_hreflang(updated, "zh-Hans", hans_url)
        updated = replace_og_url(updated, hans_url)
        if updated != target_text:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(updated, encoding="utf-8")
            changed += 1

    if errors:
        raise SystemExit("\n".join(errors))
    print(f"Synchronized {changed} of {len(pairs)} physical zh-Hans pages.")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    raise SystemExit(synchronize(args.check))
