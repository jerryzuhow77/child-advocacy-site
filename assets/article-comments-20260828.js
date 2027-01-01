(() => {
  "use strict";
  if (window.__cpaArticleComments) return;
  window.__cpaArticleComments = true;

  const API = (location.hostname === 'cn.globalprotectionwall.com' ? '/child-advocacy-site/api/public/view-count' : "https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count");
  const language = (new URLSearchParams(location.search).get('lang') || document.documentElement.lang || "zh-Hant").toLowerCase();
  const locale = language.startsWith("zh-hans") || language.startsWith("zh-cn") ? "zh-Hans" : language.startsWith("en") ? "en" : language.startsWith("ja") ? "ja" : "zh-Hant";
  const path = location.pathname.replace(/^\/child-advocacy-site\/?/i, "").replace(/index\.html$/i, "").replace(/^\/+|\/+$/g, "");
  const parts = path.split("/").filter(Boolean);
  if (/^(?:en|ja|zh-hans|zh-hant)$/i.test(parts[0] || "")) parts.shift();
  if ((locale === "en" || locale === "ja") && parts[parts.length - 1]?.toLowerCase() === locale) parts.pop();
  const neutralPath = parts.filter(part => part.toLowerCase() !== "zh-hans").join("/");
  const indexRoutes = new Set(["", "about", "social", "news", "cases", "hearing-records", "activity-records", "activity-records/albums", "court-comics", "global-protection-wall"]);
  const articleRoute = /^(?:cases|hearing-records|activity-records|features|historical-cases|news|court-comics)\//.test(neutralPath);
  const articleMetadata = document.querySelector('meta[property="og:type"][content="article"],script[type="application/ld+json"]');
  const wallMount=neutralPath==='global-protection-wall' && document.getElementById('wallOriginal');
  if (!wallMount && (indexRoutes.has(neutralPath) || (!articleRoute && !articleMetadata))) return;

  const words = {
    "zh-Hant": { eyebrow: "ARTICLE COMMENTS · 文章留言", title: "留下你的想法", intro: "歡迎留下祝福、觀點或制度建議。為保護當事人與兒少隱私，留言經人工審核後公開。", list: "已公開留言", loading: "讀取留言中…", empty: "目前尚無公開留言，歡迎留下第一則訊息。", unavailable: "留言暫時無法讀取，請稍後再試。", name: "顯示名稱", visitor: "訪客", content: "留言內容", placeholder: "請輸入想留下的話……", note: "請勿留下電話、地址、兒少姓名等敏感個資。", submit: "送交審核", submitting: "送出中…", success: "已送交審核；通過後會顯示在本頁。", error: "目前暫時無法送出，請稍後再試。" },
    "zh-Hans": { eyebrow: "ARTICLE COMMENTS · 文章留言", title: "留下你的想法", intro: "欢迎留下祝福、观点或制度建议。为保护当事人与儿童隐私，留言经人工审核后公开。", list: "已公开留言", loading: "读取留言中…", empty: "目前尚无公开留言，欢迎留下第一条信息。", unavailable: "留言暂时无法读取，请稍后再试。", name: "显示名称", visitor: "访客", content: "留言内容", placeholder: "请输入想留下的话……", note: "请勿留下电话、地址、儿童姓名等敏感个人信息。", submit: "送交审核", submitting: "提交中…", success: "已送交审核；通过后会显示在本页。", error: "目前暂时无法提交，请稍后再试。" },
    en: { eyebrow: "ARTICLE COMMENTS", title: "Join the conversation", intro: "Share a message of support, a perspective, or a policy suggestion. Comments are moderated before publication to protect children and the people involved.", list: "Published comments", loading: "Loading comments…", empty: "No public comments yet. You can leave the first message.", unavailable: "Comments are temporarily unavailable. Please try again later.", name: "Display name", visitor: "Visitor", content: "Comment", placeholder: "Write your message…", note: "Do not include phone numbers, addresses, children's names, or other sensitive personal information.", submit: "Submit for review", submitting: "Submitting…", success: "Submitted for review. It will appear here after approval.", error: "Unable to submit right now. Please try again later." },
    ja: { eyebrow: "ARTICLE COMMENTS · 記事コメント", title: "あなたの声をお寄せください", intro: "応援の言葉、意見、制度への提案をお寄せください。子どもと関係者のプライバシーを守るため、審査後に公開します。", list: "公開コメント", loading: "コメントを読み込み中…", empty: "公開コメントはまだありません。最初のメッセージをお寄せください。", unavailable: "コメントを一時的に読み込めません。しばらくしてからお試しください。", name: "表示名", visitor: "訪問者", content: "コメント", placeholder: "メッセージを入力してください……", note: "電話番号、住所、子どもの氏名などの個人情報は入力しないでください。", submit: "審査へ送信", submitting: "送信中…", success: "審査へ送信しました。承認後、このページに表示されます。", error: "現在送信できません。しばらくしてからお試しください。" },
  }[locale];

  // Moderation needs the originating edition. Counters still use a shared key.
  const submissionUrl = new URL(document.querySelector('link[rel="canonical"]')?.href || location.href);
  if (["cn.globalprotectionwall.com", "jerryzuhow77.github.io"].includes(location.hostname) &&
      location.pathname.startsWith("/child-advocacy-site/")) {
    submissionUrl.href = "https://" + location.hostname + location.pathname;
  }
  submissionUrl.hash = "";
  submissionUrl.search = "";
  // Keep locale-prefixed routes aligned with the keys already used by homepage cards.
  const routeKey = neutralPath.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  const item = {
    key: `official-${routeKey || "home"}`,
    title: (document.querySelector("h1")?.textContent || document.title || "官網文章").trim().replace(/\s+/g, " ").slice(0, 160),
    url: submissionUrl.href,
  };

  const ownScript = document.querySelector('script[data-cpa-site-layer="article-comments"]');
  const assetBase = ownScript?.src ? ownScript.src.slice(0, ownScript.src.lastIndexOf("/") + 1) : "/child-advocacy-site/assets/";
  if (!document.querySelector('link[data-cpa-article-comments-style]')) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = `${assetBase}article-comments-20260828.css?v=20260828-1`;
    stylesheet.dataset.cpaArticleCommentsStyle = "";
    document.head.appendChild(stylesheet);
  }

  // Suppress only the published QA fixture while central moderation is pending.
  function publicMetrics(key, data) {
    if (key === "official-news-september-26-visit-20261230" && Array.isArray(data.comments)) {
      const comments = data.comments.filter(c => c.id !== "38db52e5-ea20-4bc0-800f-9460cff8cbcb");
      const removed = data.comments.length - comments.length;
      return { ...data, comments, commentCount: Math.max(comments.length, (Number(data.commentCount) || 0) - removed) };
    }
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

  function request(payload = { action: "read" }) {
    let viewClientId = "";
    try {
      viewClientId = localStorage.getItem("cpa_engagement_client_v1") || crypto.randomUUID();
      localStorage.setItem("cpa_engagement_client_v1", viewClientId);
    } catch (_) {}
    return sendInteraction(item, { ...payload, clientId: payload.clientId || viewClientId || (Date.now() + "-" + Math.random().toString(36).slice(2)) });
  }

  function recordView(onView) {
    if (window.__cpaFourLanguageToolbar) return;
    const seenKey = `cpa_article_viewed_${item.key}`;
    try {
      if (sessionStorage.getItem(seenKey)) return;
    } catch (_) { /* Count the view when session storage is unavailable. */ }

    let viewClientId = "";
    try {
      viewClientId = localStorage.getItem("cpa_engagement_client_v1") || crypto.randomUUID();
      localStorage.setItem("cpa_engagement_client_v1", viewClientId);
    } catch (_) {}
    const payload = JSON.stringify({ action: "view", clientId: viewClientId, channel: "official-article", articleKey: item.key });
    try { sessionStorage.setItem(seenKey, "pending"); } catch (_) {}
    fetch(API, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json" },
      body: payload,
      keepalive: true,
    }).then(response => {
      if (!response.ok) throw new Error(`View counter returned ${response.status}`);
      try { sessionStorage.setItem(seenKey, "1"); } catch (_) {}
      if (onView) response.json().then(onView).catch(()=>{});
    }).catch(() => {
      // Do not permanently suppress a retry when the cross-origin request fails.
      try { sessionStorage.removeItem(seenKey); } catch (_) {}
    });
  }

  function commentNode(comment) {
    const article = document.createElement("article");
    const avatar = document.createElement("span");
    const body = document.createElement("div");
    const name = document.createElement("strong");
    const content = document.createElement("p");
    avatar.textContent = (comment.nickname || words.visitor).trim().slice(0, 1).toUpperCase() || "♡";
    name.textContent = comment.nickname || words.visitor;
    content.textContent = comment.content || "";
    // Keep public comments legible even on pages with light paragraph text.
    content.setAttribute("style", "color: #4a4a4a !important; -webkit-text-fill-color: currentColor !important;");
    body.append(name, content);
    article.append(avatar, body);
    return article;
  }

  function mount() {
    const views = document.querySelector("[data-rainbow-views]");
    if(!wallMount)recordView(views ? showViews : null);
    if (document.querySelector("[data-article-comments]")) return;
    const section = document.createElement("section");
    section.className = "cpa-article-comments";
    section.dataset.articleComments = "";
    section.setAttribute("aria-labelledby", "articleCommentsTitle");
    section.innerHTML = `<div class="cpa-article-comments__inner"><header><small>${words.eyebrow}</small><h2 id="articleCommentsTitle">${words.title}</h2><p>${words.intro}</p></header><div class="cpa-article-comments__layout"><section class="cpa-comment-list" aria-labelledby="publishedCommentsTitle"><div class="cpa-comment-list__heading"><h3 id="publishedCommentsTitle">${words.list}</h3><span data-comment-count>—</span></div><div class="cpa-comment-list__items" data-comment-list aria-live="polite"><p class="cpa-comment-state">${words.loading}</p></div></section><form class="cpa-comment-form"><label><span>${words.name}</span><input name="nickname" maxlength="24" autocomplete="nickname" placeholder="${words.visitor}"></label><label><span>${words.content}</span><textarea name="content" minlength="2" maxlength="500" rows="5" placeholder="${words.placeholder}" required></textarea></label><label class="cpa-comment-hp" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><p class="cpa-comment-note"><span aria-hidden="true">♡</span>${words.note}</p><button type="submit">${words.submit}<span aria-hidden="true">→</span></button><output aria-live="polite"></output></form></div></div>`;
    // Open the wall with the same language, region and article as the comment form.
    const heading=section.querySelector('.cpa-article-comments__inner > header');
    if(wallMount){heading.querySelector("small").textContent=document.getElementById("wallAppTitle").textContent}else if(heading){
      const target=new URL('/child-advocacy-site/global-protection-wall/',location.origin);
      target.searchParams.set('region',location.hostname==='cn.globalprotectionwall.com'?'hk':'tw');
      target.searchParams.set('lang',locale);
      target.searchParams.set('article',item.key);
      target.hash='articleVoices';
      const wallLink=document.createElement('a');
      wallLink.href=target.href;
      wallLink.dataset.articleWallLink='';
      wallLink.textContent={'zh-Hant':'在留言牆瀏覽本篇留言','zh-Hans':'在留言墙浏览本篇留言',en:'View these comments on the wall',ja:'この記事のコメントをボードで見る'}[locale];
      wallLink.setAttribute('style','display:inline-flex;align-items:center;min-height:44px;margin-top:10px;padding:8px 15px;background:#f8f4e9;color:#194c48;border:1px solid #678985;border-radius:20px;font:600 1rem/1.55 system-ui,sans-serif;text-decoration:none;box-sizing:border-box;max-width:100%');
      heading.append(wallLink);
    }
    // Article content can contain source footers. Only the direct child is the
    // page footer; falling back to the final footer avoids mounting comments
    // inside a timeline or evidence section.
    const pageFooters = document.querySelectorAll("footer");
    const footer = document.querySelector("body > footer") || pageFooters[pageFooters.length - 1];
    if(wallMount)wallMount.append(section);else if (footer) footer.before(section); else document.body.appendChild(section);

    const list = section.querySelector("[data-comment-list]");
    const count = section.querySelector("[data-comment-count]");

    function showViews(data) {
      if (!views || data?.viewCount == null || !/^\d+$/.test(String(data.viewCount))) return;
      const n = Number(data.viewCount);
      if (!Number.isSafeInteger(n) || n <= Number(views.dataset.value ?? -1)) return;
      views.dataset.value = String(n);
      views.textContent = new Intl.NumberFormat(locale).format(n);
    }
    if (views) {
      const sync = () => {
        const el = document.querySelector(".cpa-article-engagement .is-view em");
        if (el) showViews({viewCount:el.textContent.replace(/[,\s]/g,"")});
      };
      sync();
      const observer = new MutationObserver(sync);
      observer.observe(document.body,{subtree:true,childList:true,characterData:true});
      setTimeout(()=>observer.disconnect(),20000);
    }
    request().then(data => {
      showViews(data);
      if(typeof CustomEvent==="function")document.dispatchEvent?.(new CustomEvent("cpa:article-metrics",{detail:{
        key:item.key,viewCount:data.viewCount,likeCount:data.likeCount,commentCount:data.commentCount
      }}));
      const comments = Array.isArray(data.comments) ? data.comments : [];
      count.textContent = new Intl.NumberFormat(locale === "zh-Hans" ? "zh-CN" : locale === "zh-Hant" ? "zh-TW" : locale).format(comments.length);
      list.replaceChildren(...(comments.length ? comments.map(commentNode) : [Object.assign(document.createElement("p"), { className: "cpa-comment-state", textContent: words.empty })]));
    }).catch(() => { count.textContent = "—"; list.innerHTML = `<p class="cpa-comment-state">${words.unavailable}</p>`; });

    const form = section.querySelector("form");
    form.querySelector('[name="nickname"]').placeholder = {
      "zh-Hant": "選填，留空顯示「訪客」", "zh-Hans": "选填，留空显示“访客”",
      en: "Optional, defaults to Visitor", ja: "任意、空欄の場合は「訪問者」"
    }[locale];
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const button = form.querySelector("button");
      const output = form.querySelector("output");
      if (button.disabled) return;
      const data = new FormData(form);
      const content = String(data.get("content") || "").trim();
      const warning = privacyNotice(data, locale);
      if (warning) {
        output.textContent = warning;
        output.dataset.state = "error";
        return;
      }
      if (content.length < 2 || content.length > 500) {
        output.textContent = submissionMessage({status: 422}, locale);
        output.dataset.state = "error";
        return;
      }
      button.disabled = true;
      output.textContent = words.submitting;
      try {
        const result = await request({ action: "comment", nickname: String(data.get("nickname") || "").trim() || words.visitor, content, website: data.get("website"), title: item.title, url: item.url });
        const receipt = submissionReceipt(result, locale, words.success);
        if (receipt.confirmed) form.reset();
        output.textContent = receipt.text;
        output.dataset.state = receipt.confirmed ? "success" : "unconfirmed";
      } catch (problem) {
        output.textContent = submissionMessage(problem, locale);
        output.dataset.state = "error";
      } finally { button.disabled = false; }
    });
  }

  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", mount, { once: true }) : mount();
})();
