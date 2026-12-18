"""Check regional news help contracts against the physical news editions."""
import runpy
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SYNC = runpy.run_path(str(ROOT / ".github/scripts/sync-zh-hans-content.py"))
def matches(route, source, target):
    try:
        return SYNC["same_structure"](route, source, target)
    except ValueError:
        if route != "news/":
            raise
        return False


def main_html(path):
    return SYNC["MAIN_RE"].search((ROOT / path).read_text(encoding="utf-8")).group()


class RegionalHelpTest(unittest.TestCase):
    tw = main_html("news/index.html")
    hk = main_html("news/zh-Hans/index.html")

    def test_only_the_news_index_allows_regional_differences(self):
        self.assertTrue(matches("news/", self.tw, self.hk))
        self.assertFalse(matches("news/article/", self.tw, self.hk))

    def test_incomplete_or_wrong_panel(self):
        panel = SYNC["NEWS_HELP"].search(self.hk).group()
        for broken in ("", panel * 2, panel.replace("tel:999", "tel:110"),
                       panel.replace("www.swd.gov.hk", "example.org"),
                       panel.replace("hongKongHelpTitle", "taiwanHelpTitle"),
                       panel.replace("<p>", "", 1)):
            self.assertFalse(matches("news/", self.tw, self.hk.replace(panel, broken)))
        self.assertFalse(matches("news/", self.tw.replace("tel:113", "tel:999"), self.hk))

    def test_other_content_is_still_checked(self):
        for extra in ('<article></article>', '<div id="extra"></div>',
                      '<a href="https://www.swd.gov.hk/tc/department/">link</a>'):
            self.assertFalse(matches("news/", self.tw, self.hk.replace("</main>", extra + "</main>")))


if __name__ == "__main__":
    unittest.main()
