(() => {
  "use strict";
  if (window.__cpaPostEngagement) return;
  window.__cpaPostEngagement = true;

  const API = (location.hostname === 'cn.globalprotectionwall.com' ? '/child-advocacy-site/api/public/view-count' : "https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count");
  const CLIENT_KEY = "cpa_engagement_client_v1";
  const LIKED_KEY = "cpa_engagement_liked_v1";
  const readCache = new Map();
  const legacyViewCache = new Map();
  const barsByKey = new Map();
  const metricObservers = new WeakMap();
  const LEGACY_COUNTER_NS = "jerryzuhow77.github.io-child-advocacy-site";
  const LEGACY_COUNTER_ACTION = "view";
  const HISTORICAL_VIEW_API = (location.hostname === 'cn.globalprotectionwall.com' ? '/child-advocacy-site/api/views' : "https://sweet-art-bed8child-advocacy-page-views.jerryzuhow77.workers.dev/views");

  const targetDefinitions = [
    { selector: ".home-priority-links a.is-hearing", layout: "priority" },
    {
      selector: "#home-media-reports article.home-media-report-card",
      layout: "media-report",
      resolve: (card) => ({
        link: card.querySelector("h3 a[href]") || card.querySelector("a.home-media-report-action") || card.querySelector("a[href]"),
        host: card.querySelector(".home-media-report-copy") || card,
      }),
    },
    { selector: "#news-flash a.home-pinned-report-card:not([data-pinned-clone])", layout: "pinned" },
    { selector: "#news-flash a.home-document-disc-card", layout: "disc" },
    {
      selector: "#news-hearing article.home-news-card.is-hearing",
      layout: "standalone",
      resolve: (card) => ({
        link: card.querySelector("a.home-news-card-media") || card.querySelector("a[href]"),
        host: card.querySelector(".home-news-card-copy") || card,
      }),
    },
    {
      selector: "#news-hearing-notes .home-hearing-zone-feature",
      layout: "standalone",
      resolve: (feature) => ({
        link: feature.querySelector("a.home-hearing-zone-primary") || feature.querySelector("a.home-hearing-zone-poster"),
        host: feature.querySelector(".home-hearing-zone-copy") || feature,
      }),
    },
    { selector: "#news-hearing-notes .home-hearing-ten-day-grid > a", layout: "mini" },
    { selector: "#news-hearing-notes a.home-hearing-compact-card" },
    { selector: "#news-hearing-notes .home-hearing-archive-links > a:not(.is-all)", layout: "archive" },
    { selector: "#news-hearing-notes a.qa916-hearing-mini", layout: "mini" },
    { selector: "a.special-feature-menu-card", layout: "feature" },
    { selector: "a.special-feature-prologue-link", layout: "feature" },
    { selector: "#home-special-features a.home-crafted-card" },
    { selector: "a.home-case-reel-card" },
    {
      selector: "#home-historical-cases a.home-historical-card",
      layout: "historical",
      resolve: (card) => ({
        link: card,
        host: card.querySelector(":scope > span:last-of-type") || card,
      }),
    },
    {
      selector: "#news-activity .home-activity-feature",
      layout: "standalone",
      resolve: (feature) => ({
        link: feature.querySelector("a.home-activity-primary") || feature.querySelector("a.home-story-campaign-visual") || feature.querySelector("a.home-activity-image-main"),
        host: feature.querySelector(".home-activity-copy") || feature,
      }),
    },
    { selector: "a.activity-impact-card" },
    {
      selector: ".remember-kaikai-card",
      layout: "standalone",
      resolve: (card) => ({
        link: card.querySelector("a.remember-kaikai-visual"),
        host: card.querySelector(".remember-kaikai-copy") || card,
      }),
    },
  ];

  const translations = {
    "zh-Hant": {
      like: "按讚", comment: "留言", view: "瀏覽", share: "分享", close: "關閉",
      barAria: "文章按讚、留言、分享與累計瀏覽",
      commentsEyebrow: "COMMENTS · 官網文章留言", displayName: "顯示名稱", visitor: "訪客",
      commentContent: "留言內容", commentPlaceholder: "留下祝福、關心或倡議……",
      moderation: "留言送出後，須經全球守護留言牆後台審核通過才會公開。",
      submit: "送交審核", loadingComments: "讀取公開留言中…", noComments: "目前尚無公開留言。",
      commentsUnavailable: "公開留言暫時無法讀取。", submitting: "送出中…",
      submitted: "已送交審核；通過後會顯示在這篇文章。", actionUnavailable: "目前暫時無法完成操作。",
      shareEyebrow: "SHARE THIS ARTICLE", shareTitle: "分享這篇文章", shareHint: "可直接分享，或複製文章文字與連結後貼到社群 App。",
      directShare: "直接分享", copyShare: "複製後貼上", nativeShare: "使用裝置分享", more: "更多",
      copied: "已複製文章文字與連結，可貼到", copyError: "無法自動複製，請稍後再試。",
    },
    "zh-Hans": {
      like: "点赞", comment: "留言", view: "浏览", share: "分享", close: "关闭",
      barAria: "文章点赞、留言、分享与累计浏览",
      commentsEyebrow: "COMMENTS · 官网文章留言", displayName: "显示名称", visitor: "访客",
      commentContent: "留言内容", commentPlaceholder: "留下祝福、关心或倡议……",
      moderation: "留言送出后，须经全球守护留言墙后台审核通过才会公开。",
      submit: "送交审核", loadingComments: "读取公开留言中…", noComments: "目前尚无公开留言。",
      commentsUnavailable: "公开留言暂时无法读取。", submitting: "送出中…",
      submitted: "已送交审核；通过后会显示在这篇文章。", actionUnavailable: "目前暂时无法完成操作。",
      shareEyebrow: "SHARE THIS ARTICLE", shareTitle: "分享这篇文章", shareHint: "可直接分享，或复制文章文字与链接后粘贴到社交 App。",
      directShare: "直接分享", copyShare: "复制后粘贴", nativeShare: "使用设备分享", more: "更多",
      copied: "已复制文章文字与链接，可粘贴到", copyError: "无法自动复制，请稍后再试。",
    },
    en: {
      like: "Like", comment: "Comments", view: "Views", share: "Share", close: "Close",
      barAria: "Article likes, comments, sharing, and cumulative views",
      commentsEyebrow: "COMMENTS · OFFICIAL ARTICLE", displayName: "Display name", visitor: "Visitor",
      commentContent: "Comment", commentPlaceholder: "Leave a message of care, support, or advocacy…",
      moderation: "Comments become public after moderation by the Global Protection Wall team.",
      submit: "Submit for review", loadingComments: "Loading public comments…", noComments: "No public comments yet.",
      commentsUnavailable: "Public comments are temporarily unavailable.", submitting: "Submitting…",
      submitted: "Submitted for review. It will appear here after approval.", actionUnavailable: "This action is temporarily unavailable.",
      shareEyebrow: "SHARE THIS ARTICLE", shareTitle: "Share this article", shareHint: "Share directly or copy the article text and link into a social app.",
      directShare: "Direct share", copyShare: "Copy and paste", nativeShare: "Device sharing", more: "More",
      copied: "Article text and link copied for", copyError: "Unable to copy automatically. Please try again.",
    },
    ja: {
      like: "いいね", comment: "コメント", view: "閲覧", share: "共有", close: "閉じる",
      barAria: "記事のいいね、コメント、共有、累計閲覧数",
      commentsEyebrow: "COMMENTS · 公式サイト記事", displayName: "表示名", visitor: "訪問者",
      commentContent: "コメント", commentPlaceholder: "応援、関心、提案のメッセージを残してください……",
      moderation: "コメントはグローバル保護メッセージウォールの審査後に公開されます。",
      submit: "審査へ送信", loadingComments: "公開コメントを読み込み中…", noComments: "公開コメントはまだありません。",
      commentsUnavailable: "公開コメントを一時的に読み込めません。", submitting: "送信中…",
      submitted: "審査へ送信しました。承認後にこの記事へ表示されます。", actionUnavailable: "現在この操作を完了できません。",
      shareEyebrow: "SHARE THIS ARTICLE", shareTitle: "この記事を共有", shareHint: "直接共有するか、記事の文章とリンクをコピーしてソーシャルアプリへ貼り付けられます。",
      directShare: "直接共有", copyShare: "コピーして貼り付け", nativeShare: "端末の共有機能", more: "その他",
      copied: "記事の文章とリンクをコピーしました：", copyError: "自動コピーできませんでした。もう一度お試しください。",
    },
  };

  function ui() {
    const language = (document.documentElement.lang || "zh-Hant").toLowerCase();
    if (language.startsWith("zh-hans") || language.startsWith("zh-cn")) return translations["zh-Hans"];
    if (language.startsWith("en")) return translations.en;
    if (language.startsWith("ja")) return translations.ja;
    return translations["zh-Hant"];
  }

  function locale() {
    const language = (document.documentElement.lang || "zh-Hant").toLowerCase();
    if (language.startsWith("zh-hans") || language.startsWith("zh-cn")) return "zh-CN";
    if (language.startsWith("en")) return "en";
    if (language.startsWith("ja")) return "ja";
    return "zh-TW";
  }

  function clientId() {
    try {
      let value = localStorage.getItem(CLIENT_KEY);
      if (!value) {
        value = crypto.randomUUID();
        localStorage.setItem(CLIENT_KEY, value);
      }
      return value;
    } catch (_) {
      return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    }
  }

  function likedArticles() {
    try {
      const parsed = JSON.parse(localStorage.getItem(LIKED_KEY) || "[]");
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_) {
      return new Set();
    }
  }

  function rememberLiked(key) {
    try {
      const values = likedArticles();
      values.add(key);
      localStorage.setItem(LIKED_KEY, JSON.stringify([...values].slice(-240)));
    } catch (_) { /* The server still keeps the like even when storage is unavailable. */ }
  }

  function cleanArticleKey(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9:_./-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 120);
  }

  function localeNeutralPath(path) {
    const parts = String(path || "").split("/").filter(Boolean);
    if (/^(?:en|ja|zh-hant|zh-hans)$/i.test(parts[0] || "")) parts.shift();
    if (/^(?:en|ja|zh-hant|zh-hans)$/i.test(parts[parts.length - 1] || "")) parts.pop();
    return parts.filter((part) => !/^(?:zh-hant|zh-hans)$/i.test(part)).join("/") || "home";
  }

  function article(link, host) {
    const url = new URL(link.href, location.href);
    const isOfficialSite = url.origin === location.origin ||
      (["cn.globalprotectionwall.com", "jerryzuhow77.github.io"].includes(url.hostname) &&
        url.pathname.startsWith("/child-advocacy-site/"));
    // GitHub Pages projects share the same origin. Only pages inside this
    // repository run the arrival counter; sibling projects (for example
    // Justice-For-Kaikai) must record the view before navigation instead.
    const countsOnArrival = isOfficialSite && /^\/child-advocacy-site(?:\/|$)/i.test(url.pathname);
    const isOfficialFeature = url.hostname.endsWith(".jerryzuhow77.chatgpt.site");
    const isGuardianWallFeature = url.hostname === "cn.globalprotectionwall.com";
    if (!/^https?:$/.test(url.protocol) || (!isOfficialSite && !isOfficialFeature && !isGuardianWallFeature)) return null;
    const path = url.pathname.replace(/^\/child-advocacy-site\/?/, "").replace(/\/$/, "") || "home";
    // The translated pages are alternate presentations of the same article.
    // Keep their engagement and view totals on the canonical, locale-neutral key.
    const sharedPath = isOfficialSite ? localeNeutralPath(path) : path;
    const titleSource = link.querySelector("[data-engagement-title-source],strong,h3,h2")
      || host?.querySelector("[data-engagement-title-source],h2,h3,strong")
      || link;
    const title = (titleSource.textContent || link.getAttribute("aria-label") || link.textContent || "官網文章").trim().replace(/\s+/g, " ").slice(0, 160);
    const articleHost = isOfficialSite
      ? "official"
      : isGuardianWallFeature
        ? "global-protection-wall"
        : url.hostname.replace(/\.jerryzuhow77\.chatgpt\.site$/, "");
    // Keep the already-published Chapter 1 key as its canonical key. This
    // preserves the existing total while every card and the sibling project
    // now read and write the same record.
    const isKaikaiChapterOne = isOfficialSite && /^\/Justice-For-Kaikai(?:\/|$)/i.test(url.pathname);
    const isKaikaiChapterTwo = isOfficialSite && /^\/child-advocacy-site\/hearing-records\/prison-watch\/kaikai-final-chapter(?:\/|$)/i.test(url.pathname);
    return {
      // data-view-counter-key identifies the historical counter only. Official
      // article pages write their live two-region count to the locale-neutral
      // route key, so homepage cards must read that same key. Treating the
      // historical key as current split one article into two records and made
      // several pinned cards incorrectly display zero.
      key: isKaikaiChapterOne
        ? "official--justice-for-kaikai"
        : isKaikaiChapterTwo
          ? "kaikai-special-chapter-02-shared"
          : (isOfficialSite
            ? `official-${sharedPath.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/-+/g, "-")}`
            : (link.dataset.viewCounterKey
              ? cleanArticleKey(link.dataset.viewCounterKey)
              : `${articleHost}-${sharedPath.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/-+/g, "-")}`)),
      legacyViewKey: isKaikaiChapterTwo ? "kaikai-special-chapter-02-shared" : link.dataset.viewCounterKey || legacyViewKey(url),
      legacyViewMode: isKaikaiChapterTwo ? "add" : "maximum",
      countsOnArrival,
      title,
      url: url.href,
    };
  }

  function legacyViewKey(url) {
    const parts = url.pathname.split("/").filter(Boolean);
    const siteIndex = parts.indexOf("child-advocacy-site");
    const routeParts = siteIndex >= 0 ? parts.slice(siteIndex + 1) : parts;
    if (routeParts[routeParts.length - 1] === "index.html") routeParts.pop();
    const route = routeParts.join("/").replace(/\/+$/, "").replace(/^(?:en|ja)(?:\/|$)/, "");
    if (!route) return "";
    const sharedKeys = {
      "features/social-observation/see-hear-after": "feature-see-hear-after-shared",
      "cases/lin-xinci/features/missing-four-days": "case-lin-xinci-missing-four-days-shared",
      "historical-cases/regions/japan/kurihara-mia": "historical-kurihara-mia-shared",
      "historical-cases/regions/mainland-china/fujian-qiqi": "historical-fujian-qiqi-shared",
      "historical-cases/regions/mainland-china/tian-tian": "historical-tian-tian-shared",
      "cases/xuanxuan": "case-xuanxuan-shared",
      "historical-cases/regions/taiwan/wanghao": "historical-wanghao-shared",
      "historical-cases/regions/taiwan/fu-junxiang": "historical-fu-junxiang-shared",
    };
    return sharedKeys[route] || route.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();
  }

  function legacyCounterUrl(key) {
    const params = new URLSearchParams({ page: key, increment: "0", ts: String(Date.now()) });
    return `${HISTORICAL_VIEW_API}?${params}`;
  }

  function counterApiUrl(key, callbackName = "") {
    const base = `https://counterapi.com/api/${encodeURIComponent(LEGACY_COUNTER_NS)}/${encodeURIComponent(LEGACY_COUNTER_ACTION)}/${encodeURIComponent(key)}`;
    const params = new URLSearchParams({ readOnly: "true" });
    if (callbackName) params.set("callback", callbackName);
    return `${base}?${params}`;
  }

  async function fetchLegacyView(key) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = window.setTimeout(() => controller?.abort(), 6500);
    try {
      const response = await fetch(legacyCounterUrl(key), {
        method: "GET", mode: "cors", cache: "no-store", credentials: "omit",
        headers: { Accept: "application/json" }, signal: controller?.signal,
      });
      if (!response.ok) throw new Error(`Legacy counter ${response.status}`);
      const result = await response.json();
      const value = Number(result?.value ?? result?.count);
      if (!Number.isFinite(value) || value < 0) throw new Error("Invalid legacy counter value");
      return value;
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function fetchCounterApiView(key) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = window.setTimeout(() => controller?.abort(), 6500);
    try {
      const response = await fetch(counterApiUrl(key), {
        method: "GET", mode: "cors", cache: "no-store", credentials: "omit",
        headers: { Accept: "application/json" }, signal: controller?.signal,
      });
      if (!response.ok) throw new Error(`CounterAPI ${response.status}`);
      const result = await response.json();
      const value = Number(result?.value);
      if (!Number.isFinite(value) || value < 0) throw new Error("Invalid CounterAPI value");
      return value;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function jsonpLegacyView(key) {
    return new Promise((resolve, reject) => {
      const callbackName = `__cpaLegacyView_${Date.now()}_${Math.random().toString(36).slice(2)}`;
      const script = document.createElement("script");
      const cleanup = () => {
        window.clearTimeout(timer);
        try { delete window[callbackName]; } catch (_) { window[callbackName] = undefined; }
        script.remove();
      };
      window[callbackName] = (result) => {
        const value = Number(result?.value);
        cleanup();
        if (Number.isFinite(value) && value >= 0) resolve(value);
        else reject(new Error("Invalid legacy counter value"));
      };
      script.async = true;
      script.src = counterApiUrl(key, callbackName);
      script.onerror = () => { cleanup(); reject(new Error("Legacy counter JSONP failed")); };
      const timer = window.setTimeout(() => { cleanup(); reject(new Error("Legacy counter timeout")); }, 6500);
      document.head.appendChild(script);
    });
  }

  function initialLegacyView(item) {
    if (!item.legacyViewKey) return Promise.resolve(null);
    if (!legacyViewCache.has(item.legacyViewKey)) {
      // Read both historical stores. Several early articles still have their
      // largest verified total in CounterAPI, while later pages used the
      // Cloudflare Worker. Taking the maximum restores history without adding
      // overlapping generations twice.
      legacyViewCache.set(item.legacyViewKey, Promise.all([
        fetchLegacyView(item.legacyViewKey).catch(() => null),
        fetchCounterApiView(item.legacyViewKey).catch(() => jsonpLegacyView(item.legacyViewKey)).catch(() => null),
      ]).then((values) => {
        const confirmed = values.map(Number).filter((value) => Number.isFinite(value) && value >= 0);
        return confirmed.length ? Math.max(...confirmed) : null;
      }));
    }
    return legacyViewCache.get(item.legacyViewKey);
  }

  // Suppress only the published QA fixture while central moderation is pending.
  function publicMetrics(key, data) {
    if (key !== "official-news-kaikai-mother-20261215" || !Array.isArray(data.comments)) return data;
    const comments = data.comments.filter(c => !(c.nickname === "官網功能測試" && c.content === "功能測試，請勿公開"));
    const removed = data.comments.length - comments.length;
    if (!removed) return data;
    return { ...data, comments, commentCount: Math.max(comments.length, (Number(data.commentCount) || 0) - removed) };
  }

  // A successful metrics response alone cannot confirm a moderation record.
  function submissionReceipt(result, lang, success) {
    const [reference, sent] = {
      "zh-Hant": ["收件編號", "留言服務已回應，待審紀錄尚未確認。請勿重複送出。"],
      "zh-Hans": ["收件编号", "留言服务已响应，待审核记录尚未确认。请勿重复提交。"],
      en: ["Receipt", "Service responded. Review queue entry unconfirmed. Please do not resubmit."],
      ja: ["受付番号", "応答がありました。審査待ちの登録は未確認です。再送はお控えください。"]
    }[lang];
    const status = result.moderationStatus ?? result.commentStatus ?? result.comment?.status ?? result.status ??
      (result.pending === true ? "pending" : undefined);
    if (result.success === false || result.accepted === false || (status && !["pending","pending_review","ok","success","accepted"].includes(status))) {
      throw new Error("Unconfirmed comment");
    }
    const pending = status === "pending" || status === "pending_review";
    const id = result.receiptId ?? result.trackingId;
    const suffix = typeof id === "string" && /^[A-Za-z0-9_-]{4,64}$/.test(id) ? " · " + reference + " " + id : "";
    if (!pending && !suffix && result.ok !== true && result.success !== true &&
        !(Array.isArray(result.comments) && Number.isSafeInteger(result.commentCount))) {
      throw new Error("Missing response");
    }
    return { confirmed: pending, text: (pending ? success : sent) + suffix };
  }

  // Match common mobile numbers and email locally. Do not persist draft text.
  function privacyNotice(data, lang) {
    const text = [data.get("nickname"), data.get("content")].join("\n").normalize("NFKC");
    if (!/(?:^|[^0-9])(?:(?:09|\+?886[ -]?9)(?:[ -]?\d){8}|\+?852[ -]?[2356789](?:[ -]?\d){7}|1[3-9](?:[ -]?\d){9})(?!\d)|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text)) return "";
    return {
      "zh-Hant": "暱稱或留言可能含電話或電子郵件，請移除聯絡資料後再送出。",
      "zh-Hans": "昵称或留言可能含电话或电子邮箱，请移除联系方式后再提交。",
      en: "Check your name and comment for a phone number or email. Remove contact details before submitting.",
      ja: "表示名やコメントに電話番号またはメールアドレスが含まれている可能性があります。連絡先を削除してから送信してください。"
    }[lang];
  }

  function submissionMessage(error, lang) {
    const messages = {
      "zh-Hant": ["請輸入 2 至 500 字的留言，暱稱最多 24 字。", "送出次數過多，請稍後再試。", "連線逾時，尚未確認是否送達。內容已保留，請勿連續送出。", "無法確認是否送達。內容已保留，請檢查網路或稍後再試。", "留言服務拒絕了這次請求，請重新整理頁面後再試。"],
      "zh-Hans": ["请输入 2 至 500 字的留言，昵称最多 24 字。", "提交次数过多，请稍后再试。", "连接超时，尚未确认是否送达。内容已保留，请勿连续提交。", "无法确认是否送达。内容已保留，请检查网络或稍后再试。", "留言服务拒绝了这次请求，请刷新页面后再试。"],
      en: ["Enter 2–500 characters for the comment and up to 24 for the name.", "Too many requests. Please wait before trying again.", "Timed out. Delivery is uncertain. Your text is still here. Avoid repeat submissions.", "Delivery could not be confirmed. Your text is still here. Check your connection.", "Request declined. Refresh the page and try again."],
      ja: ["コメントは2〜500文字、表示名は24文字以内で入力してください。", "送信回数が多すぎます。しばらくしてからお試しください。", "タイムアウトしました。送信結果は不明です。入力内容は残っています。連続送信はお控えください。", "送信結果を確認できません。入力内容は残っています。通信状況をご確認ください。", "送信が拒否されました。ページを再読み込みしてお試しください。"]
    }[lang];
    return messages[[400, 422].includes(error.status) ? 0 : error.status === 429 ? 1 :
      error.name === "AbortError" || [408, 504].includes(error.status) ? 2 : error.status === 403 ? 4 : 3];
  }

  // Use the secondary HK connection only after a read confirms it works.
  // Never replay a comment, a like or a view on a different connection.
  const hkAlternate = "https://wall.globalprotectionwall.com/api/public/official-article-interaction";
  let preferredApi = API;
  async function sendInteraction(item, payload) {
    const reading = payload.action === "read" && location.hostname === "cn.globalprotectionwall.com";
    const endpoint = preferredApi;
    try {
      return await sendOnce(item, payload, endpoint, reading ? 6500 : undefined);
    } catch (error) {
      if (!reading || (!["AbortError", "TypeError"].includes(error.name) &&
          ![502, 503, 504, 520, 522, 524].includes(error.status))) throw error;
      const alternate = endpoint === API ? hkAlternate : API;
      const result = await sendOnce(item, payload, alternate, 15000);
      if (!Array.isArray(result.comments)) throw new Error("Missing article comments");
      preferredApi = alternate;
      return result;
    }
  }

  async function sendOnce(item, payload, endpoint, readTimeout) {
    const controller = new AbortController();
    const slowWrite = location.hostname === "cn.globalprotectionwall.com" && payload.action === "comment";
    const timer = setTimeout(() => controller.abort(), readTimeout || (slowWrite ? 30000 : 18000));
    try {
      const response = await fetch(endpoint, {
        method: "POST", cache: "no-store", credentials: "omit", signal: controller.signal,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...payload, channel: "official-article", articleKey: item.key }),
      });
      if (!response.ok) throw Object.assign(new Error("HTTP " + response.status), { status: response.status });
      const result = await response.json();
      if (!result || result.ok === false || result.error) throw new Error("Invalid response");
      return publicMetrics(item.key, result);
    } finally {
      clearTimeout(timer);
    }
  }

  async function request(item, payload = { action: "read" }) {
    return sendInteraction(item, payload);
  }

  function initialRead(item) {
    if (!readCache.has(item.key)) {
      const pending = request(item).catch((error) => {
        readCache.delete(item.key);
        throw error;
      });
      readCache.set(item.key, pending);
    }
    return readCache.get(item.key);
  }

  function format(value) {
    return Number.isFinite(Number(value)) ? new Intl.NumberFormat(locale()).format(Number(value)) : "—";
  }

  function publishedViewCount(value) {
    const count = Number(value);
    return Number.isFinite(count) ? Math.max(1, count) : 1;
  }

  function registerBar(item, bar) {
    const bars = barsByKey.get(item.key) || new Set();
    bars.add(bar);
    barsByKey.set(item.key, bars);
  }

  function updateMetric(item, metric, value) {
    const selector = metric === "like" ? ".is-like b" : metric === "comment" ? ".is-comment b" : ".is-view b";
    (barsByKey.get(item.key) || []).forEach((bar) => {
      const field = bar.querySelector(selector);
      if (field) field.textContent = format(value);
    });
  }

  function updateLiked(item) {
    (barsByKey.get(item.key) || []).forEach((bar) => {
      const like = bar.querySelector(".is-like");
      const icon = like?.querySelector("[data-like-icon]");
      like?.classList.add("is-liked");
      if (icon) icon.textContent = "♥";
    });
  }

  function commentsModal() {
    let dialog = document.querySelector("[data-post-engagement-dialog]");
    if (dialog) return dialog;
    const copy = ui();
    dialog = document.createElement("dialog");
    dialog.className = "post-engagement-dialog";
    dialog.dataset.postEngagementDialog = "";
    dialog.innerHTML = `<form method="dialog" class="post-engagement-card"><button class="post-engagement-close" type="button" aria-label="${copy.close}">×</button><small>${copy.commentsEyebrow}</small><h2 data-engagement-title></h2><div class="post-engagement-comments" data-engagement-comments></div><label>${copy.displayName}<input name="nickname" maxlength="24" placeholder="${copy.visitor}"></label><label>${copy.commentContent}<textarea name="content" minlength="2" maxlength="500" rows="4" required placeholder="${copy.commentPlaceholder}"></textarea></label><label class="post-engagement-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><p>${copy.moderation}</p><button type="submit" value="submit">${copy.submit}</button><output aria-live="polite"></output></form>`;
    dialog.querySelector(".post-engagement-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    document.body.appendChild(dialog);
    return dialog;
  }

  async function openComments(item) {
    const copy = ui();
    const dialog = commentsModal();
    const form = dialog.querySelector("form");
    const list = dialog.querySelector("[data-engagement-comments]");
    const output = dialog.querySelector("output");
    dialog.querySelector("[data-engagement-title]").textContent = item.title;
    list.textContent = copy.loadingComments;
    output.textContent = "";
    const lang = { "zh-TW": "zh-Hant", "zh-CN": "zh-Hans" }[locale()] || locale();
    const button = form.querySelector('button[type="submit"]');
    if (form.dataset.article !== item.key) form.reset();
    form.dataset.article = item.key;
    form.querySelector('[name="nickname"]').placeholder = {
      "zh-Hant": "選填，留空顯示「訪客」", "zh-Hans": "选填，留空显示“访客”",
      en: "Optional, defaults to Visitor", ja: "任意、空欄の場合は「訪問者」"
    }[lang];
    dialog.showModal();
    request(item).then(data => {
      if (form.dataset.article !== item.key) return;
      updateMetric(item, "comment", data.commentCount);
      list.replaceChildren(...(data.comments?.length ? data.comments.map((comment) => {
        const entry = document.createElement("article");
        const name = document.createElement("b");
        const content = document.createElement("p");
        name.textContent = comment.nickname;
        content.textContent = comment.content;
        entry.append(name, content);
        return entry;
      }) : [Object.assign(document.createElement("p"), { textContent: copy.noComments })]));
    }).catch(() => {
      if (form.dataset.article === item.key) list.textContent = copy.commentsUnavailable;
    });
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      const data = new FormData(form);
      const content = String(data.get("content") || "").trim();
      const warning = privacyNotice(data, lang);
      if (warning) {
        output.textContent = warning;
        output.dataset.state = "error";
        return;
      }
      if (content.length < 2 || content.length > 500) {
        output.textContent = submissionMessage({status: 422}, lang);
        return;
      }
      const target = new URL(item.url, location.href);
      const publishers = ["cn.globalprotectionwall.com", "jerryzuhow77.github.io"];
      if (publishers.includes(location.hostname) && publishers.includes(target.hostname) &&
          target.pathname.startsWith("/child-advocacy-site/")) {
        target.href = "https://" + location.hostname + target.pathname;
      }
      target.hash = "";
      button.disabled = true;
      output.textContent = copy.submitting;
      try {
        const result = await request(item, {
          action: "comment",
          clientId: clientId(),
          nickname: String(data.get("nickname") || "").trim() || copy.visitor,
          content, website: data.get("website"), title: item.title, url: target.href,
        });
        if (form.dataset.article !== item.key) return;
        const receipt = submissionReceipt(result, lang, copy.submitted);
        if (receipt.confirmed) form.reset();
        output.textContent = receipt.text;
        output.dataset.state = receipt.confirmed ? "success" : "unconfirmed";
      } catch (error) {
        if (form.dataset.article === item.key) {
          output.textContent = submissionMessage(error, lang);
          output.dataset.state = "error";
        }
      } finally {
        button.disabled = false;
      }
    };
  }

  function shareModal() {
    let dialog = document.querySelector("[data-post-share-dialog]");
    if (dialog) return dialog;
    const copy = ui();
    const platforms = [
      ["X", "X", copy.directShare], ["Threads", "@", copy.directShare],
      ["Instagram", "◎", copy.copyShare], ["Facebook", "f", copy.directShare],
      ["抖音", "♪", copy.copyShare], ["小紅書", "小紅", copy.copyShare],
      ["微博", "微", copy.directShare], ["更多", "⋯", copy.nativeShare],
    ];
    dialog = document.createElement("dialog");
    dialog.className = "post-share-dialog";
    dialog.dataset.postShareDialog = "";
    dialog.innerHTML = `<section class="post-share-card"><button class="post-share-close" type="button" aria-label="${copy.close}">×</button><small>${copy.shareEyebrow}</small><h2>${copy.shareTitle}</h2><p data-share-article-title></p><div class="post-share-platforms">${platforms.map(([name, mark, mode]) => `<button type="button" data-share-platform="${name}"><i>${mark}</i><span><b>${name === "更多" ? copy.more : name}</b><small>${mode}</small></span></button>`).join("")}</div><p class="post-share-hint">${copy.shareHint}</p><output data-share-status aria-live="polite"></output></section>`;
    dialog.querySelector(".post-share-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    document.body.appendChild(dialog);
    return dialog;
  }

  async function copyText(value) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return;
    }
    const field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    field.remove();
    if (!copied) throw new Error("copy failed");
  }

  async function shareToPlatform(item, platform, dialog) {
    const copy = ui();
    const status = dialog.querySelector("[data-share-status]");
    const shareText = item.title;
    const textWithUrl = `${shareText}\n${item.url}`;
    const encodedText = encodeURIComponent(textWithUrl);
    const directTargets = {
      X: `https://x.com/intent/post?text=${encodedText}`,
      Threads: `https://www.threads.net/intent/post?text=${encodedText}`,
      Facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(item.url)}`,
      微博: `https://service.weibo.com/share/share.php?url=${encodeURIComponent(item.url)}&title=${encodeURIComponent(shareText)}`,
    };
    if (directTargets[platform]) {
      window.open(directTargets[platform], "_blank", "noopener,noreferrer,width=720,height=680");
      dialog.close();
      return;
    }
    if (platform === "更多" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: item.title, text: item.title, url: item.url });
        dialog.close();
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await copyText(textWithUrl);
      status.textContent = `${copy.copied} ${platform === "更多" ? copy.more : platform}`;
    } catch (_) {
      status.textContent = copy.copyError;
    }
  }

  function openShare(item) {
    const dialog = shareModal();
    dialog.querySelector("[data-share-article-title]").textContent = item.title;
    dialog.querySelector("[data-share-status]").textContent = "";
    dialog.querySelectorAll("[data-share-platform]").forEach((button) => {
      button.onclick = () => shareToPlatform(item, button.dataset.sharePlatform, dialog);
    });
    dialog.showModal();
  }

  function mount(link, host = link, layout = "card") {
    if (!link || !host) return;
    // Navigation cards reuse some of the homepage card class names, but they
    // are menu destinations rather than article surfaces.  Never mount the
    // four-button engagement bar inside the header: it makes nested mobile
    // menus several screens tall and creates invalid interactive nesting.
    if (link.closest(".art-header, header") || host.closest?.(".art-header, header")) return;
    host.querySelectorAll(".public-view-count-card").forEach((badge) => badge.remove());
    if (link.hasAttribute("data-engagement-ready")) return;
    const item = article(link, host);
    if (!item) return;
    const copy = ui();
    link.dataset.engagementReady = "true";
    host.dataset.engagementHost = "true";
    const bar = document.createElement("span");
    bar.className = "home-post-engagement";
    bar.dataset.articleKey = item.key;
    bar.dataset.engagementLayout = layout;
    bar.setAttribute("aria-label", copy.barAria);
    bar.innerHTML = `<span class="home-post-stat is-like" role="button" tabindex="0" aria-label="${copy.like}"><span class="home-post-stat-icon" data-like-icon aria-hidden="true">♡</span><span class="home-post-stat-label">${copy.like}</span><b>…</b></span><span class="home-post-stat is-comment" role="button" tabindex="0" aria-label="${copy.comment}"><span class="home-post-stat-icon" aria-hidden="true">✎</span><span class="home-post-stat-label">${copy.comment}</span><b>…</b></span><span class="home-post-stat is-view" aria-label="${copy.view}"><span class="home-post-stat-icon" aria-hidden="true">◉</span><span class="home-post-stat-label">${copy.view}</span><b>…</b></span><span class="home-post-stat is-share" role="button" tabindex="0" aria-label="${copy.share}"><span class="home-post-stat-icon" aria-hidden="true">↗</span><span class="home-post-stat-label">${copy.share}</span></span>`;
    host.appendChild(bar);
    registerBar(item, bar);
    if (likedArticles().has(item.key)) updateLiked(item);

    const like = bar.querySelector(".is-like");
    const comment = bar.querySelector(".is-comment");
    const share = bar.querySelector(".is-share");
    const loadMetrics = () => {
      if (bar.dataset.loadState === "loading" || bar.dataset.loadState === "ready") return;
      bar.dataset.loadState = "loading";
      initialRead(item).then((data) => {
        updateMetric(item, "like", data.likeCount);
        updateMetric(item, "comment", data.commentCount);
        updateMetric(item, "view", publishedViewCount(data.viewCount));
        bar.dataset.loadState = "ready";

        // Render the live engagement total immediately. The legacy service is
        // only a background migration source and must never keep new articles
        // stuck on the loading placeholder after a reload.
        initialLegacyView(item).then((legacyView) => {
          const confirmedViews = [legacyView, data.viewCount].map(Number);
          const validViews = confirmedViews.filter((value) => Number.isFinite(value) && value >= 0);
          if (validViews.length) {
            // Chapter 2 moved from the historical Worker when the new article
            // counter was still zero, so its 81-view baseline is additive.
            const migratedTotal = item.legacyViewMode === "add" && validViews.length === 2
              ? validViews[0] + validViews[1]
              : Math.max(...validViews);
            updateMetric(item, "view", publishedViewCount(migratedTotal));
          }
        }).catch(() => { /* Keep the live engagement total visible. */ });
      }).catch(() => {
        bar.querySelectorAll("b").forEach((field) => { field.textContent = "—"; });
        bar.dataset.loadState = "unavailable";
      });
    };
    if ("IntersectionObserver" in window) {
      const metricObserver = new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        metricObservers.delete(bar);
        loadMetrics();
      }, { rootMargin: "500px 0px", threshold: 0 });
      metricObservers.set(bar, metricObserver);
      metricObserver.observe(host);
    } else {
      loadMetrics();
    }

    // English and Japanese homepages replace the report section with localized
    // cards during startup. Those cards can remain outside the initial viewport,
    // so IntersectionObserver alone leaves every metric on the loading glyph.
    // Prime their deduplicated reads during idle time while keeping the observer
    // as the fast path for cards that are already visible.
    if (/^(?:en|ja)(?:-|$)/i.test(document.documentElement.lang || "")) {
      const primeLocalizedMetrics = () => loadMetrics();
      if ("requestIdleCallback" in window) requestIdleCallback(primeLocalizedMetrics, { timeout: 1500 });
      else window.setTimeout(primeLocalizedMetrics, 300);
    }

    const stop = (action) => (event) => {
      event.preventDefault();
      event.stopPropagation();
      action();
    };
    like.addEventListener("click", stop(async () => {
      if (like.getAttribute("aria-busy") === "true") return;
      like.setAttribute("aria-busy", "true");
      try {
        const data = await request(item, { action: "like", clientId: clientId() });
        rememberLiked(item.key);
        updateLiked(item);
        updateMetric(item, "like", data.likeCount);
      } catch (_) { /* Keep the last confirmed count visible. */ }
      finally { like.removeAttribute("aria-busy"); }
    }));
    comment.addEventListener("click", stop(() => openComments(item)));
    share.addEventListener("click", stop(() => openShare(item)));
    [like, comment, share].forEach((control) => control.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        control.click();
      }
    }));
    link.addEventListener("click", (event) => {
      if (event.target.closest(".home-post-engagement")) return;
      // Official article pages record the confirmed arrival themselves. This
      // avoids counting one navigation both here and again on the destination.
      if (item.countsOnArrival) return;
      const payload = JSON.stringify({ channel: "official-article", articleKey: item.key, action: "view", clientId: clientId() });
      try {
        if (!navigator.sendBeacon(API, new Blob([payload], { type: "application/json" }))) {
          fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: payload, keepalive: true });
        }
      } catch (_) { /* Navigation should never be blocked by counting. */ }
    }, { capture: true });
  }

  function init() {
    targetDefinitions.forEach((definition) => {
      document.querySelectorAll(definition.selector).forEach((element) => {
        if (element.closest(".art-header, header")) return;
        const resolved = definition.resolve ? definition.resolve(element) : { link: element, host: element };
        mount(resolved?.link, resolved?.host || resolved?.link, definition.layout || "card");
      });
    });
  }

  function start() {
    init();
    // Cards are server-rendered. Avoid rescanning the whole document after
    // every carousel/counter DOM mutation; one deferred pass covers scripts
    // that append a card during startup.
    const deferredInit = () => init();
    if ("requestIdleCallback" in window) requestIdleCallback(deferredInit, { timeout: 1500 });
    else window.setTimeout(deferredInit, 600);

    // Locale and carousel loaders can append or replace cards after startup.
    // Remount only after child-list changes settle so every published card gets
    // the same four controls and a numeric metric read in both regions.
    let rescanTimer = 0;
    const observer = new MutationObserver((records) => {
      const hasNewCards = records.some((record) => [...record.addedNodes].some((node) =>
        node.nodeType === Node.ELEMENT_NODE && (
          node.matches?.("a, article, .home-activity-feature, .home-hearing-zone-feature, .remember-kaikai-card") ||
          node.querySelector?.("a, article, .home-activity-feature, .home-hearing-zone-feature, .remember-kaikai-card")
        )
      ));
      if (!hasNewCards) return;
      window.clearTimeout(rescanTimer);
      rescanTimer = window.setTimeout(init, 120);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start, { once: true }) : start();
})();
