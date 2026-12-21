// Run in Node; deliberately no external calls. The production API is not mutated.
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const source=fs.readFileSync(new URL("../assets/four-language-toolbar-20260901.js",import.meta.url),"utf8");
const tick=()=>new Promise(resolve=>setImmediate(resolve));
class E {
  constructor(){this.children=new Map;this.attrs=new Map;this.dataset={};this.textContent="";this.classList={add(){},remove(){},toggle(){}};this.events={}}
  set innerHTML(v){this.html=v;if(!v.includes("is-like")){this.children.set("b",new E);return}for(const k of [".is-like",".is-comment",".is-bookmark",".is-view"]){const node=new E;for(const sub of ["span","b","em"]){const item=new E;item.textContent=sub==="em"?"—":"";node.children.set(sub,item)}this.children.set(k,node);this.children.set(k+" em",node.children.get("em"));this.children.set(k+" b",node.children.get("b"))}}
  querySelector(s){return this.children.get(s)||null}
  setAttribute(k,v){this.attrs.set(k,v)}getAttribute(k){return this.attrs.get(k)||null}removeAttribute(k){this.attrs.delete(k)}
  addEventListener(type,fn){this.events[type]=fn}
  append(node){if(node.attrs.has("aria-live"))this.children.set("output",node)}
  before(node){this.inserted=node}
  closest(){return null}
  querySelectorAll(){return []}
}
const locales=[["zh-Hant","","按讚"],["zh-Hans","zh-Hans/","点赞"],["en","en/","Like"],["ja","ja/","いいね"]];
for(const host of ["jerryzuhow77.github.io","cn.globalprotectionwall.com"]){
 for(const [lang,tail,expected] of locales){
  const location=new URL("https://"+host+"/child-advocacy-site/news/test-article/"+tail+"?lang="+lang+"&utm_source=tracking#section");
  // Taiwan Simplified may redirect as designed; its Hong Kong destination is tested instead.
  if(host==="jerryzuhow77.github.io"&&lang==="zh-Hans")continue;
  let start,bar,share,scroll=0,copied="",failLike=false;const calls=[],storage=new Map,session=new Map;
  const parent=new E,anchor=new E;parent.firstElementChild=anchor;anchor.before=node=>{bar=node;const before=bar.querySelector(".is-bookmark").before.bind(bar.querySelector(".is-bookmark"));bar.querySelector(".is-bookmark").before=x=>{share=x;before(x)}};
  const main=parent;const commentSection=new E;commentSection.scrollIntoView=()=>scroll++;commentSection.children.set('textarea[name="content"]',{focus(){},closest(){return null}});
  const links=new Set(),events={};const root={lang,dataset:{},classList:{add(){},remove(){}}};
  const context={document:{
    currentScript:{hasAttribute:()=>false},documentElement:root,readyState:"loading",title:"Test article",head:{appendChild(n){if(n.dataset.cpaArticleEngagementStyle==="")links.add("engagement")}},body:parent,
    createElement:()=>new E,querySelector:s=>s==="main"?main:s===".cpa-article-engagement"?bar:s==="[data-article-comments]"?commentSection:s==='script[data-cpa-site-layer="article-comments"]'?{}:null,
    addEventListener(type,fn){if(type==="DOMContentLoaded")start=fn;else events[type]=fn}
  },window:{},location,URL,URLSearchParams,AbortController,setTimeout:()=>1,clearTimeout(){},matchMedia:()=>({matches:true}),
  navigator:{language:lang,languages:[lang],clipboard:{writeText:async x=>{copied=x}}},
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},sessionStorage:{getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},crypto:{randomUUID:()=>"fixture-client"},
  fetch:async(url,opts)=>{if(String(url).includes("four-language-routes.json"))return new Promise(()=>{});if(String(url).includes("increment=0"))return {ok:true,json:async()=>({count:18})};const data=JSON.parse(opts.body);calls.push({url,data});return {ok:!failLike||data.action!=="like",status:503,json:async()=>({viewCount:23,likeCount:data.action==="like"?4:3,commentCount:2})}},
  };
  vm.runInNewContext(source,context);
  start(); // Do not await: route manifest is intentionally paused.
  assert.ok(bar,"engagement must mount immediately with slow manifest");
  assert.ok(bar.html.includes(expected));
  assert.ok(share);assert.ok(links.has("engagement"));
  await tick();await tick();
  assert.equal(bar.querySelector(".is-view em").textContent,"23");
  assert.equal(bar.querySelector(".is-like em").textContent,"3");
  assert.equal(bar.querySelector(".is-comment em").textContent,"2");
  assert.equal(calls.filter(x=>x.data.action==="view").length,1);
  assert.equal(calls[0].data.articleKey,"official-news-test-article");
  assert.equal(calls[0].url,host==="cn.globalprotectionwall.com"?"/child-advocacy-site/api/public/view-count":"https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count");
  const like=bar.querySelector(".is-like");
  failLike=true;await like.events.click();assert.equal(like.getAttribute("aria-pressed"),"false");
  failLike=false;await like.events.click();assert.equal(like.getAttribute("aria-pressed"),"true");
  assert.equal(bar.querySelector(".is-like em").textContent,"4");
  await like.events.click();assert.equal(calls.filter(x=>x.data.action==="like").length,2);
  const bookmark=bar.querySelector(".is-bookmark");
  bookmark.events.click();assert.equal(bookmark.getAttribute("aria-pressed"),"true");assert.ok(storage.get("cpa_article_bookmarks_v1").includes("official-news-test-article"));
  bookmark.events.click();assert.equal(bookmark.getAttribute("aria-pressed"),"false");
  bar.querySelector(".is-comment").events.click();assert.equal(scroll,1);
  await share.events.click();assert.equal(copied,"https://"+host+"/child-advocacy-site/news/test-article/"+tail+"?lang="+lang);
  events["cpa:article-metrics"]({detail:{key:"official-news-test-article",commentCount:7}});assert.equal(bar.querySelector(".is-comment em").textContent,"7");
  console.log("PASS",host,lang,"immediate controls, real metrics, like error/retry, moderated comment navigation, share and local save");
 }
}
