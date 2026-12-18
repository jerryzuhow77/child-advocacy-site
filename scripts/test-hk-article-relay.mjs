import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../workers/gpw-hk-article-interactions.js',import.meta.url),'utf8');
const HK='https://cn.globalprotectionwall.com',TW='https://jerryzuhow77.github.io';
const path='/child-advocacy-site/news/kaikai-mother-20261215/zh-Hans/';
const api=HK+'/child-advocacy-site/api/public/view-count';
const key='official-news-kaikai-mother-20261215';
const input={articleKey:key,channel:'official-article',action:'comment',url:TW+path+'?private=1#reply',content:'測試',nickname:'QA'};
let handler,results=[],calls=[];
const ctx={INBOX:{idFromName:key=>key,get:key=>({fetch:(...args)=>ctx.fetch(...args)})},URL,URLSearchParams,Request,Response,AbortController,TextDecoder,setTimeout,clearTimeout,console:{log(...args){
  assert.ok(!JSON.stringify(args).includes('測試'));
}},addEventListener(type,fn){handler=fn},fetch:async(url,opts)=>{
  calls.push({url,...opts});
  const result=results.shift()??200;
  if(result==='timeout') throw Object.assign(new Error(),{name:'AbortError'});
  return Response.json({ok:result===200,comments:[],commentCount:0},{status:result});
}};
vm.runInNewContext(source,ctx);
async function test(payload,headers,expected,n,upstream=[],country='CN'){
  results=[...upstream];calls=[];
  const request=new Request(api,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(payload)});
  request.cf={country};
  let pending;handler({request,respondWith:r=>pending=r});
  const r=await pending;
  assert.equal(r.status,expected);assert.equal(calls.length,n);
  return r;
}
const local={Origin:HK};
for(const origin of ['null','https://example.org',HK+'.example.org',TW])await test(input,{Origin:origin},403,0);
await test(input,{},403,0);
await test(input,{...local,'X-HK-Article-Relay':'1'},508,0);
await test(input,{'Sec-Fetch-Site':'same-origin'},403,0);
await test(input,{'Sec-Fetch-Site':'cross-site',Origin:HK},403,0);
await test(input,{'Sec-Fetch-Site':'same-origin',Referer:HK+path},200,1);
await test({...input,action:'admin'},local,400,0);
await test({...input,channel:'other'},local,400,0);
await test({...input,content:'中'.repeat(6000)},local,413,0);
await test(input,local,200,1);
assert.equal(calls[0].url,'https://inbox.internal/submit');
assert.equal(calls[0].headers.Origin, HK);
const sent=JSON.parse(calls[0].body);
assert.equal(sent.url,TW+path+'?cpa_source=hk');
assert.ok(sent.title.endsWith(HK+path));
assert.ok(!sent.title.includes('private'));
assert.equal(sent.articleKey,key);
assert.equal(sent.content,input.content);
for(const action of ['comment','like','view']){
  await test({...input,action},local,504,1,['timeout']);
  await test({...input,action},local,503,1,[503]);
  await test({...input,action},local,403,1,[403]);
}
const read={...input,action:'read'};
await test(read,local,200,1,[],'HK');
assert.equal(calls[0].url,'https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count');
await test(read,{},200,1);
assert.ok(!('content' in JSON.parse(calls[0].body)));
await test(read,local,200,2,['timeout',200]);
await test(read,local,200,2,[502,200]);
await test(read,local,504,2,['timeout','timeout']);
await test(read,local,429,1,[429]);
await test(read,local,403,1,[403]);
console.log('PASS: HK URLs, origin and channel guards, read recovery, no write retries');
