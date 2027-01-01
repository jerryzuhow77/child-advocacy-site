// Run with node scripts/test-article-comment-routing.mjs. Never writes to a live API.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const TW = "jerryzuhow77.github.io", HK = "cn.globalprotectionwall.com";
const route = "/child-advocacy-site/news/kaikai-mother-20261215/";
const articleKey = "official-news-kaikai-mother-20261215";
const fixture = { nickname: "官網功能測試", content: "功能測試，請勿公開" };
const tick = () => new Promise(resolve => setImmediate(resolve));
for (const hostname of [HK, TW]) {
  for (const [lang, folder, visitor] of [
    ["zh-Hant", "", "訪客"], ["zh-Hans", "zh-Hans/", "访客"], ["en", "en/", "Visitor"], ["ja", "ja/", "訪問者"]
  ]) {
    const html = read("news/kaikai-mother-20261215/" + folder + "index.html");
    assert.match(html, /article-comments-20260828\.js\?v=20260905-comment-key-3.*20261215-hk/);
    const location = new URL("https://" + hostname + route + folder + "?utm_source=test#reply");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
    const expected = hostname === HK ? "/child-advocacy-site/api/public/view-count" :
      "https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count";
    const calls = [];
    let receipt = {}, mode = 200, resets = 0;
    const fields = { nickname: " ", content: "  加油  ", website: "" };
    const button = {}, output = {dataset:{}}, count = {}, nickname = {};
    const form = {
      dataset: {}, reset() { resets++; },
      querySelector(s) { return s.includes("button") ? button : s === "output" ? output : nickname; },
      addEventListener(name, cb) { this["on" + name] = cb; }
    };
    const wallLinks = [];
    const commentHeader = { append: link => wallLinks.push(link) };
    const heading = { parentElement: commentHeader };
    const stub = () => ({
      style: {}, dataset: {}, append() {}, appendChild() {}, setAttribute() {}, replaceChildren() {}, addEventListener() {}, showModal() {},
      querySelector(s) { return s === "#articleCommentsTitle" ? heading : s === ".cpa-article-comments__inner > header" ? commentHeader : s === "form" ? form : s === "[data-comment-count]" ? count : s === "output" ? output : stub(); }
    });
    const ctx = {
      navigator: {language:"en-US"}, window: { __cpaFourLanguageToolbar:true }, location, URL, URLSearchParams, AbortController,
      setTimeout, clearTimeout,
      document: {
        readyState:"complete", documentElement:{lang}, head:stub(), body:stub(), createElement:stub,
        querySelectorAll:()=>[], querySelector:s=>s.includes("canonical") ? {href:canonical} : null
      },
      FormData: class { get(name) { return fields[name]; } },
      fetch: async (url, options) => {
        calls.push({url, body:JSON.parse(options.body), options});
        if (mode === "network-once") {
          mode = 200;
          throw new TypeError("network reset");
        }
        if (mode === "abort") throw Object.assign(new Error(), {name:"AbortError"});
        return {ok:mode === 200, status:mode, json:async()=>({
          ...receipt, comments:[fixture, {...fixture, content:"一般留言"}], commentCount:2, viewCount:3, likeCount:1
        })};
      }
    };
    vm.runInNewContext(read("assets/article-comments-20260828.js"),ctx);
    await tick();
    assert.equal(count.textContent,"1");
    assert.equal(wallLinks.length,1);
    const wallUrl = new URL(wallLinks[0].href);
    assert.equal(wallUrl.origin,location.origin);
    assert.equal(wallUrl.pathname,"/child-advocacy-site/global-protection-wall/");
    assert.equal(wallUrl.searchParams.get("region"),hostname === HK ? "hk" : "tw");
    assert.equal(wallUrl.searchParams.get("lang"),lang);
    assert.equal(wallUrl.searchParams.get("article"),articleKey);
    assert.equal(wallUrl.hash,"#articleVoices");
    assert.equal(calls[0].body.action,"read");
    assert.equal(calls[0].url,expected);
    assert.equal(calls[0].body.articleKey,articleKey);
    const submit = () => form.onsubmit({preventDefault(){}});
    fields.content = "  ";
    await submit();
    assert.equal(calls.length,1);
    fields.content = "  加油  ";
    for (mode of [422,429,403,503,"abort"]) {
      const before = calls.length;
      await Promise.all([submit(),submit()]);
      assert.equal(calls.length,before+1);
      assert.equal(output.dataset.state,"error");
      assert.ok(output.textContent);
      assert.equal(button.disabled,false);
      assert.equal(resets,0);
    }
    mode = 200;
    const beforePrivacy = calls.length;
    fields.content = "請聯絡 test@example.org";
    await submit();
    assert.equal(calls.length, beforePrivacy);
    fields.content = "  加油  ";
    await submit();
    assert.equal(output.dataset.state,"unconfirmed");
    assert.equal(resets,0);
    receipt = {status:"rejected"};
    await submit();
    assert.equal(output.dataset.state,"error");
    assert.equal(resets,0);
    receipt = {status:"pending",receiptId:"receipt-123"};
    await submit();
    assert.match(output.textContent,/receipt-123/);
    assert.equal(resets,1);
    assert.equal(output.dataset.state,"success");
    const check = ({url,body,options}) => {
      assert.equal(url,expected);
      assert.equal(body.action,"comment");
      assert.equal(body.nickname,visitor);
      assert.equal(body.content,"加油");
      assert.equal(body.articleKey,articleKey);
      assert.equal(body.url, "https://" + hostname + route + folder);
      assert.equal(options.credentials,"omit");
    };
    check(calls.at(-1));
    ctx.document.readyState="loading";
    ctx.document.addEventListener=()=>{};
    vm.runInNewContext(read("assets/home-post-engagement-20260826.js").replace(
      '  function start() {','  window.test = { article, openComments, request }; function start() {'),ctx);
    const home = ctx.window.test;
    const item = home.article({href:location.href,querySelector:()=>null, getAttribute:()=>null,textContent:"QA",dataset:{}},null);
    assert.equal(item.key,articleKey);
    await home.openComments(item);
    await tick();
    const beforeHome = calls.length;
    fields.nickname = "０９００１２３４５６";
    await submit();
    assert.equal(calls.length, beforeHome);
    fields.nickname = " ";
    receipt = {receiptId:"<script>"};
    await submit();
    assert.doesNotMatch(output.textContent, /<script>/);
    assert.equal(output.dataset.state, "unconfirmed");
    receipt = {commentStatus:"pending",trackingId:"receipt-456"};
    await submit();
    assert.match(output.textContent,/receipt-456/);
    assert.equal(output.dataset.state, "success");
    check(calls.at(-1));
    const other = await home.request({key:"official-news-other"});
    assert.equal(other.comments.length,2);
    mode = "network-once";
    const initial = calls.length;
    if (hostname === HK) {
      await home.request({key:articleKey});
      assert.equal(calls.length,initial+2);
      assert.equal(calls.at(-1).url,"https://wall.globalprotectionwall.com/api/public/official-article-interaction");
      assert.equal(calls.at(-1).options.credentials,"omit");
      assert.equal(calls.at(-1).body.action,"read");
    } else {
      await assert.rejects(home.request({key:articleKey}),/network reset/);
      assert.equal(calls.length,initial+1);
    }
    mode = "network-once";
    const beforeWrite = calls.length;
    await assert.rejects(home.request({key:articleKey},{action:"comment"}),/network reset/);
    assert.equal(calls.length,beforeWrite+1);
    assert.equal(calls.at(-1).url,hostname === HK ? "https://wall.globalprotectionwall.com/api/public/official-article-interaction" : expected);
    let redirected;
    location.replace = url => { redirected = url; };
    if (hostname === TW) {
      const source = new URL("https://" + TW + route + folder + "?cpa_source=hk&next=https://example.org");
      let destination;
      source.replace = url => { destination = url; };
      vm.runInNewContext(read("assets/four-language-toolbar-20260901.js"), {
        ...ctx, window:{}, location:source
      });
      assert.equal(destination, "https://" + HK + route + folder);
    }
    vm.runInNewContext(read("assets/four-language-toolbar-20260901.js").replace(
      "  async function init(){","  window.toolbarTest = request; async function init(){"),ctx);
    if (hostname === TW && lang === "zh-Hans") {
      assert.equal(redirected,"https://" + HK + route + folder + "?utm_source=test#reply");
      console.log("PASS",hostname,lang,"redirect to HK");
      continue;
    }
    for (const action of ["read","like","view"]) {
      const data = await ctx.window.toolbarTest(articleKey,{action});
      assert.equal(calls.at(-1).url,expected);
      assert.equal(calls.at(-1).body.action,action);
      assert.equal(data.commentCount,1);
      assert.equal(data.likeCount,1);
      assert.equal(data.viewCount,3);
    }
    console.log("PASS",hostname,lang);
  }
}
