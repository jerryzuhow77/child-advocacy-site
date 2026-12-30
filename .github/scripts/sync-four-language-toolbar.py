#!/usr/bin/env python3
"""Generate the route map and inject the shared toolbar.\n\nShared Hong Kong query pages declare zh-Hans at runtime.\n"""

from __future__ import annotations

import json
import re
import html
from pathlib import Path
from urllib.parse import urljoin, urlsplit, parse_qsl, urlencode

ROOT = Path(__file__).resolve().parents[2]
BASE = "/child-advocacy-site/"
HK_BASE = "https://cn.globalprotectionwall.com/child-advocacy-site/"
HK_ROOT_BASE = "https://cn.globalprotectionwall.com/"
# Root-path publication exceptions are backed by the Hong Kong wall Nginx route.
HK_ROOT_ROUTES = {"news/child-safety-network-20260914/"}
ROUTE_VERSION = "20260912-6"
TOOLBAR_CSS_VERSION = "20260909-5"
TOOLBAR_JS_VERSION = "20260911-hk-site-home-4"
TOOLBAR_JS_ROUTE_SUFFIXES = {
    "news/tainan-infant-care-20261221/": "20261221-actions2",
    "news/kaikai-rainbow-20261220/": "20261221-actions2",
    "news/child-protection-hearing-procedure-20261215/": "article-nav-20261215",
    "news/lin-visit-record-verdict-20261202/": "moderation-url-2",
    "features/kaikai-grandmother-rescue-barriers/": "closing-offset-20260913-1",
    "hearing-records/prison-watch/kaikai-final-chapter/": "scroll-with-page-20261113-1",
}
TOOLBAR_CSS_ROUTE_SUFFIXES = {
    "news/tainan-infant-care-20261221/": "20261221-actions2",
    "news/kaikai-rainbow-20261220/": "20261221-actions2",
    # These editions were published with an immutable pre-fix mobile stylesheet.
    "features/news/child-protection-morning-brief-20261115/": "mobile-20261218",
    "features/social-observation/chen-hearing-response-20261116/": "mobile-20261218",
    "features/social-observation/child-protection-not-responsibility-cutting-20261117/": "mobile-20261218",
    "features/social-observation/courtroom-debate-12-signals-20261112/": "mobile-20261218",
    "news/charis-refund-mediation-20261217/": "mobile-20261218",
    "news/child-protection-hearing-procedure-20261215/": "mobile-20261218",
    "news/child-protection-network-20261127/": "mobile-20261218",
    "news/child-work-screening-20261218/": "mobile-20261218",
    "news/kau-kuan-child-rights-exhibition-20261120/": "mobile-20261218",
    "news/liu-sisters-january-hearings-20261215/": "mobile-20261218",
    "news/residential-care-savings-safeguards-20261214/": "mobile-20261218",
    "news/taitung-school-notification-20261216/": "mobile-20261218",
    "news/weekly-child-protection-roundup-20261109-1115/": "mobile-20261218",
    "hearing-records/prison-watch/kaikai-final-chapter/": "scroll-with-page-20261113-1",
}
COMMENT_VERSION = "20260905-comment-key-3"
EXCLUDED_ROOTS = {"child-advocacy-site", "child-advocacy-site-main", "source", "handoffs", "global-protection-wall", "node_modules"}
EXCLUDED_FILES = {"offline.html", "google5c94bbe55c53b683.html"}
NOINDEX_ROUTE_EXCEPTIONS = {"court-comics/episode-05/"}
X_DEFAULT_ROUTES = {"features/kaikai-grandmother-rescue-barriers/"}
CSS_MARKER = "data-cpa-four-language-toolbar-style"
FLAG_MARKER = "data-cpa-four-language-toolbar-flag"
JS_MARKER = "data-cpa-four-language-toolbar-script"
CSS_TAG = f'<link {CSS_MARKER} rel="stylesheet" href="{BASE}assets/four-language-toolbar-20260901.css?v={TOOLBAR_CSS_VERSION}">'
FLAG_TAG = f'<script {FLAG_MARKER}>window.__cpaFourLanguageToolbar=true;</script>'
LEGAL_TAG = f'<script data-cpa-legal-notice-script src="{BASE}assets/legal-notice.js?v=20260905-footer-1"></script>'


def active_html_files() -> list[Path]:
    files: list[Path] = []
    for path in ROOT.rglob("*.html"):
        rel = path.relative_to(ROOT)
        if rel.name in EXCLUDED_FILES or any(part in EXCLUDED_ROOTS for part in rel.parts):
            continue
        if any(part.startswith(".") for part in rel.parts):
            continue
        files.append(path)
    return sorted(files)


def read_html(path: Path) -> str:
    with path.open("r", encoding="utf-8", newline="") as handle:
        return handle.read()


def write_html(path: Path, text: str) -> None:
    with path.open("w", encoding="utf-8", newline="") as handle:
        handle.write(text)


def html_locale(path: Path, text: str) -> str:
    rel = path.relative_to(ROOT)
    parts = list(rel.parts[:-1])
    first = parts[0].lower() if parts else ""
    match = re.search(r'<html[^>]+lang=["\']([^"\']+)', text, re.I)
    declared = (match.group(1) if match else "").lower()
    if first == "en" or declared.startswith("en"):
        return "en"
    if first == "ja" or declared.startswith("ja"):
        return "ja"
    if first == "zh-hans" or "zh-hans" in (part.lower() for part in parts) or declared.startswith(("zh-hans", "zh-cn")):
        return "zh-Hans"
    return "zh-Hant"


def neutral_route(path: Path, locale: str) -> str:
    parts = list(path.relative_to(ROOT).parts[:-1])
    if parts and parts[0].lower() in {"en", "ja", "zh-hans", "zh-hant"}:
        parts.pop(0)
    parts = [part for part in parts if part.lower() != "zh-hans"]
    if locale in {"en", "ja"} and parts and parts[-1].lower() == locale:
        parts.pop()
    return "/".join(parts) + ("/" if parts else "")


def public_url(path: Path, locale: str) -> str:
    route = path.relative_to(ROOT).parent.as_posix()
    url = BASE + ("" if route == "." else route.rstrip("/") + "/")
    if locale == "zh-Hans":
        # The new wall briefing is served at the public Hong Kong root route;
        # legacy official mirror pages keep the /child-advocacy-site prefix.
        neutral = neutral_route(path, locale)
        if neutral in HK_ROOT_ROUTES:
            return urljoin(HK_ROOT_BASE, neutral.rstrip("/") + "/zh-Hans/")
        # Every other Simplified Chinese edition is served from the independent
        # Hong Kong official-site mirror.
        mirror_path = url.removeprefix(BASE)
        if "/zh-Hans/" not in url and not url.lower().startswith(BASE + "zh-hans/"):
            mirror_path += ("&" if "?" in mirror_path else "?") + "lang=zh-Hans"
        return urljoin(HK_BASE, mirror_path)
    return url


def is_noindex(text: str) -> bool:
    """Keep redirect, archive, and other intentionally hidden pages out of discovery."""
    return bool(re.search(r'<meta\b(?=[^>]*name=["\']robots["\'])(?=[^>]*content=["\'][^"\']*noindex)', text, re.I))


def is_route_excluded(path: Path, text: str) -> bool:
    """Exclude hidden pages unless an existing multilingual route needs them."""
    locale = html_locale(path, text)
    return is_noindex(text) and neutral_route(path, locale) not in NOINDEX_ROUTE_EXCEPTIONS


def inject(path: Path, text: str) -> str:
    # The homepage intentionally uses its own compact navigation. Keep the
    # article language toolbar off that page, even after an older sync run.
    if path == ROOT / "index.html":
        text = re.sub(r'<link\b[^>]*' + CSS_MARKER + r'[^>]*>\s*', '', text, flags=re.I)
        text = re.sub(r'<script\b[^>]*' + FLAG_MARKER + r'[^>]*>[\s\S]*?</script>\s*', '', text, flags=re.I)
        text = re.sub(r'<script\b[^>]*' + JS_MARKER + r'[^>]*>[\s\S]*?</script>\s*', '', text, flags=re.I)
        return text
    route = neutral_route(path, html_locale(path, text))
    css_suffix = TOOLBAR_CSS_ROUTE_SUFFIXES.get(route)
    css_version = TOOLBAR_CSS_VERSION + (f"-{css_suffix}" if css_suffix else "")
    css_tag = f'<link {CSS_MARKER} rel="stylesheet" href="{BASE}assets/four-language-toolbar-20260901.css?v={css_version}">'
    route_suffix = TOOLBAR_JS_ROUTE_SUFFIXES.get(route)
    js_version = TOOLBAR_JS_VERSION + (f"-{route_suffix}" if route_suffix else "")
    js_tag = f'<script {JS_MARKER} src="{BASE}assets/four-language-toolbar-20260901.js?v={js_version}"></script>'
    if route == "cases/kaikai/chapter-one/":
        # This reader already has four local language links in its masthead.
        js_tag = js_tag.replace("<script ", "<script defer data-cpa-article-interactions-only ", 1)
    text = re.sub(r'<link\b[^>]*' + CSS_MARKER + r'[^>]*>', lambda _: css_tag, text, flags=re.I)
    text = re.sub(r'<script\b[^>]*' + JS_MARKER + r'[^>]*>\s*</script>', lambda _: js_tag, text, flags=re.I)
    if CSS_MARKER not in text and re.search(r"</head>", text, re.I):
        text = re.sub(r"</head>", css_tag + "\n</head>", text, count=1, flags=re.I)
    if FLAG_MARKER not in text and re.search(r"</head>", text, re.I):
        text = re.sub(r"</head>", FLAG_TAG + "\n</head>", text, count=1, flags=re.I)
    if JS_MARKER not in text and re.search(r"</body>", text, re.I):
        text = re.sub(r"</body>", js_tag + "\n</body>", text, count=1, flags=re.I)
    return text


def sync_legal_note(text: str) -> str:
    pattern = r'<script\b[^>]*data-cpa-legal-notice-script[^>]*>\s*</script>'
    if re.search(pattern, text, re.I):
        return re.sub(pattern, lambda _: LEGAL_TAG, text, flags=re.I)
    return re.sub(r'</body>', lambda _: LEGAL_TAG + '\n</body>', text, count=1, flags=re.I)


def repair_japanese_court_terms(path: Path, text: str) -> str:
    if 'ja' not in path.relative_to(ROOT).parts:
        return text
    replacements = {
        '第二次治験準備手順': '第二審準備手続',
        '二次試験準備過程': '第二審準備手続',
        '二次試験の進捗状況': '第二審の進捗状況',
        '← 試聴記録に戻る': '← 傍聴記録に戻る',
        '2 番目のインスタンスの準備手順': '第二審準備手続',
    }
    for mistranslation, correction in replacements.items():
        text = text.replace(mistranslation, correction)
    return text


def repair_english_region_label(path: Path, text: str) -> str:
    parts = path.relative_to(ROOT).parts
    if not parts or parts[0] != 'en':
        return text
    return text.replace('Mainland China', 'China')


def localize_links(path: Path, text: str, routes: dict) -> str:
    locale = html_locale(path, text)
    if locale == 'zh-Hant':
        return text
    reverse = {urlsplit(url).path: route for route, editions in routes.items() for url in editions.values()}
    base = 'https://jerryzuhow77.github.io' + public_url(path, locale)
    def anchor(match):
        opening, label, ending = match.groups()
        if re.search(r'\b(?:hreflang|lang|data-language|data-hans|data-hant)\b', opening):
            return match.group()
        # Explicit language switches are not ordinary content-navigation links.
        if html.unescape(re.sub('<[^>]+>', '', label)).strip() in {'繁', '简', '繁中', '简中', 'EN', 'English', '日', '日本語'}:
            return match.group()
        href = re.search(r'\bhref=(["\'])([^"\']*)\1', opening)
        if not href or href.group(2).startswith('#'):
            return match.group()
        url = urlsplit(urljoin(base, html.unescape(href.group(2))))
        if url.netloc != 'jerryzuhow77.github.io':
            return match.group()
        # Explicit regional/language home links must keep their stated target.
        if url.path == BASE and re.search(r'Traditional Chinese|繁[體体]', label, re.I):
            return match.group()
        route = reverse.get(re.sub(r'index\.html$', '', url.path))
        fragment = url.fragment
        if route == '' and fragment == 'news-hearing-notes':
            route, fragment = 'hearing-records/', ''
        target = routes.get(route, {}).get(locale)
        if not target:
            return match.group()
        target_url = urlsplit(target)
        query = dict(parse_qsl(url.query)); query.pop('lang', None)
        query.update(dict(parse_qsl(target_url.query)))
        target = target_url.path + ('?' + urlencode(query) if query else '') + ('#' + fragment if fragment else '')
        if target == url.path + ('?' + url.query if url.query else '') + ('#' + url.fragment if url.fragment else ''):
            return match.group()
        opening = opening[:href.start(2)] + html.escape(target, quote=True) + opening[href.end(2):]
        return opening + label + ending
    return re.sub(r'(<a\b[^>]*>)([\s\S]*?)(</a>)', anchor, text, flags=re.I)


def main() -> None:
    routes: dict[str, dict[str, str]] = {}
    source: dict[tuple[str, str], tuple[Path, str]] = {}
    files = active_html_files()
    for path in files:
        text = read_html(path)
        if is_route_excluded(path, text):
            continue
        locale = html_locale(path, text)
        route = neutral_route(path, locale)
        source[(route, locale)] = (path, text)
        routes.setdefault(route, {})[locale] = public_url(path, locale)

    for route, editions in routes.items():
        hant = source.get((route, "zh-Hant"))
        if "zh-Hans" not in editions and hant and ("assets/site.js" in hant[1] or "data-hans" in hant[1]):
            editions["zh-Hans"] = (urljoin(HK_ROOT_BASE, route) if route in HK_ROOT_ROUTES else urljoin(HK_BASE, route)) + "?lang=zh-Hans"

    output = {"version": ROUTE_VERSION, "generatedFrom": "repository HTML routes", "routes": {key: routes[key] for key in sorted(routes)}}
    route_path = ROOT / "data" / "four-language-routes.json"
    route_path.write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")

    changed = 0
    for path in files:
        original = read_html(path)
        if is_noindex(original):
            refreshed = sync_legal_note(original).replace('20260903-comment-key-2', COMMENT_VERSION)
            if refreshed != original:
                write_html(path, refreshed)
                changed += 1
            continue
        updated = repair_english_region_label(path, repair_japanese_court_terms(path, sync_legal_note(localize_links(path, inject(path, original), routes)))).replace('20260903-comment-key-2', COMMENT_VERSION)
        updated = updated.replace('article-comments-20260828.js?v=20260828-1', f'article-comments-20260828.js?v={COMMENT_VERSION}')
        route = neutral_route(path, html_locale(path, original))
        if route in routes:
            updated = re.sub(r'<link\b(?=[^>]*rel=["\']alternate["\'])(?=[^>]*hreflang=)[^>]*>\s*', '', updated, flags=re.I)
            alternates = '\n'.join(
                '<link rel="alternate" hreflang="' + locale + '" href="' +
                (url if urlsplit(url).scheme else 'https://jerryzuhow77.github.io' + url) + '">'
                for locale, url in sorted(routes[route].items())
            )
            if route in X_DEFAULT_ROUTES and "zh-Hant" in routes[route]:
                default_url = routes[route]["zh-Hant"]
                if not urlsplit(default_url).scheme:
                    default_url = 'https://jerryzuhow77.github.io' + default_url
                alternates += f'\n<link rel="alternate" hreflang="x-default" href="{default_url}">'
            updated = re.sub(r'</head>', lambda _: alternates + '\n</head>', updated, count=1, flags=re.I)
        if updated != original:
            write_html(path, updated)
            changed += 1
    print(f"toolbar_routes={len(routes)} html_files={len(files)} changed={changed}")


if __name__ == "__main__":
    main()
