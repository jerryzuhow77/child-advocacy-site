// Dedicated public article relay. No member sessions or administrative operations.
const PREFIX = '/child-advocacy-site/api/';
const HK = 'https://cn.globalprotectionwall.com';
const allowed = new Set(['read','like','view','comment']);
const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
function fail(status,stage='input') {
  return new Response(JSON.stringify({error:'interaction_'+status,stage}),
    {status,headers:{...headers,'X-Interaction-Stage':stage}});
}
  // Suppress only the published QA fixture while central moderation is pending.
  function publicMetrics(key, data) {
    if (key !== "official-news-kaikai-mother-20261215" || !Array.isArray(data.comments)) return data;
    const comments = data.comments.filter(c => !(c.nickname === "官網功能測試" && c.content === "功能測試，請勿公開"));
    const removed = data.comments.length - comments.length;
    if (!removed) return data;
    return { ...data, comments, commentCount: Math.max(comments.length, (Number(data.commentCount) || 0) - removed) };
  }

const assets=new Set(["/child-advocacy-site/assets/four-language-toolbar-20260901.js","/child-advocacy-site/assets/article-comments-20260828.js","/child-advocacy-site/assets/home-post-engagement-20260826.js","/child-advocacy-site/assets/site.js","/child-advocacy-site/assets/home-view-counter-20260811.js","/child-advocacy-site/assets/site-base-20260823.js","/child-advocacy-site/assets/mobile-nav-view-counter-20260823.js"]);
async function freshScript(src, request) {
  if(!['GET','HEAD'].includes(request.method)) return fail(405);
  const upstream=await fetch("https://jerryzuhow77.github.io"+src.pathname+"?hk-interactions=20261218-8",{
    method:request.method, redirect:'manual', cf:{cacheTtl:180}
  });
  if(!upstream.ok || !/javascript/i.test(upstream.headers.get('content-type')||'')) return fail(502);
  return new Response(upstream.body,{headers:{'Content-Type':'application/javascript; charset=utf-8',
      'Cache-Control':'public, max-age=180, must-revalidate','X-Content-Type-Options':'nosniff'}});
}
const TW='https://jerryzuhow77.github.io';
// ArticleInbox is a private binding shared across regions. Never send session cookies.
const INBOX_URL='https://inbox.internal/submit';
const RETRYABLE=new Set([502,503,504,520,522,524]);
function originPolicy(request,action) {
  const origin=request.headers.get('Origin');
  const site=request.headers.get('Sec-Fetch-Site');
  if(site && site!=='same-origin' && site!=='none') return false;
  if(origin!==null) return origin===HK;
  // Public, credential-free reads do not require an Origin. No CORS is enabled.
  if(action==='read') return true;
  // A WebView without Origin must still prove a same-origin browser request.
  let ref;
  try{ref=new URL(request.headers.get('Referer'))}catch{return false}
  return site==='same-origin' && ref.origin===HK && ref.pathname.startsWith('/child-advocacy-site/');
}
function articleUrl(value) {
  try {
    const u=new URL(value);
    if (![TW,HK].includes(u.origin) || u.username || u.password ||
        !u.pathname.startsWith('/child-advocacy-site/')) return null;
    return HK+u.pathname;
  } catch {return null}
}
async function relay(url,method,body,key,action) {
  const read=action==='read';
  for(let i=0;i<(read?2:1);i++){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),read?5300:action==='comment'?18500:12500);
    try {
      const opts={method,body,redirect:'manual',signal:controller.signal,
        headers:{'Content-Type':'application/json','Accept':'application/json','Origin':HK}};
      const upstream=url===INBOX_URL
        ? await INBOX.get(INBOX.idFromName(String(key))).fetch(url,opts)
        : await fetch(url,{...opts,cf:{cacheTtl:0}});
      if(!upstream.ok){
        if(read && !i && RETRYABLE.has(upstream.status) && !upstream.headers.has('Retry-After')) continue;
        const stage=url===INBOX_URL?'inbox':'upstream';
        return fail(upstream.status>=400?upstream.status:502,stage);
      }
      const result=await upstream.json();
      if(read && !Array.isArray(result?.comments)) return fail(502,'format');
      if(!result || typeof result!=='object' || Array.isArray(result)) return fail(502,'format');
      return new Response(JSON.stringify(publicMetrics(key,result)),{
        status:upstream.status,headers:{...headers,'X-Interaction-Stage':'upstream','X-Interaction-Attempt':String(i+1)}
      });
    }catch(e){
      if(read && !i) continue;
      return fail(controller.signal.aborted || e.name==='AbortError'?504:502,'transport');
    }finally{clearTimeout(timer)}
  }
}
async function handle(request) {
  const src=new URL(request.url);
  if(src.origin!==HK) return fail(404);
  if(assets.has(src.pathname)) return freshScript(src,request);
  if(src.pathname===PREFIX+'public/view-count'){
    if(request.method!=='POST') return fail(405);
    if(request.headers.has('X-HK-Article-Relay')) return fail(508,'loop');
    if(!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type')||'')) return fail(415);
    if(Number(request.headers.get('content-length'))>16384) return fail(413);
    const raw=await request.arrayBuffer();
    if(raw.byteLength>16384) return fail(413);
    let input;
    try{input=JSON.parse(new TextDecoder().decode(raw))}catch{return fail(400)}
    if(!allowed.has(input?.action) || (input.channel && input.channel!=='official-article')) return fail(400);
    const {action,articleKey,clientId}=input;
    if(!originPolicy(request,action)) return fail(403,'origin');
    if(action==='read') {
      input={action,channel:'official-article',articleKey,clientId};
    }
    if(action==='comment') {
      const url=articleUrl(input.url);
      if(url) {
        // The wall validates its link against the Taiwan publisher. Carry the
        // exact HK source in the displayed title and use a fixed mirror flag.
        const path=new URL(url).pathname;
        input.url=TW+path+'?cpa_source=hk';
        const label='【香港站】';
        const title=String(input.title||'').trim();
        const suffix=' · '+url;
        input.title=label+(title.length+label.length+suffix.length<=160
          ? title+suffix : title.slice(0,160-label.length));
      }
    }
    if(typeof articleKey!=='string'||articleKey.length>512||!articleKey) return fail(400);
    input.channel='official-article';
    // All new comments share submission deduplication. Preserve low latency for
    // non-mainland reads and counters on the existing healthy service.
    const target=action==='comment'||request.cf?.country==='CN'||request.headers.get('X-HK-Article-Edge')==='1'
      ? INBOX_URL : 'https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count';
    const result=await relay(target,'POST',JSON.stringify(input),articleKey,action);
    result.headers.set('X-Interaction-Action',action);
    return result;
  } else if(src.pathname===PREFIX+'views'){
    if(request.method!=='GET') return fail(405);
    if(request.headers.get('Sec-Fetch-Site')==='cross-site') return fail(403);
    const params=src.searchParams;
    if(!params.get('page') || !['0','1'].includes(params.get('increment'))) return fail(400);
    const query=new URLSearchParams();
    for(const k of ['page','increment','path','ts']) if(params.has(k)) query.set(k,params.get(k));
    const url='https://sweet-art-bed8child-advocacy-page-views.jerryzuhow77.workers.dev/views?'+query;
    return relay(url,'GET',undefined,undefined,'counter');
  } else return fail(404);
}
async function serve(request){
  const start=Date.now();
  const response=await handle(request);
  if(new URL(request.url).pathname===PREFIX+'public/view-count'){
    const country=request.cf?.country==='CN'?'CN':'other';
    const stage=response.headers.get('X-Interaction-Stage')||'other';
    // Omit names, addresses, messages, article paths, IDs and request headers.
    console.log('hk-relay-v8',country,response.headers.get('X-Interaction-Action')||'reject',stage,response.status,Date.now()-start);
    response.headers.set('X-Interaction-Build','hk-1218-8');
  }
  return response;
}
addEventListener('fetch',event=>event.respondWith(serve(event.request)));
