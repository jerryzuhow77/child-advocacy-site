// Minimal text-only guest submission for the two public homepages. No credentials, logs or storage.
const origins=['https://jerryzuhow77.github.io','https://cn.globalprotectionwall.com'];
const path='/child-advocacy-site/api/spring-wish';
const target='https://global-protection.jerryzuhow77.chatgpt.site/api/guest/submissions';

export default {
  async fetch(request) {
    const origin=request.headers.get('Origin');
    if (!origins.includes(origin) || new URL(request.url).pathname!==path)
      return new Response(null,{status:403});
    const headers={'Access-Control-Allow-Origin':origin,'Vary':'Origin',
      'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type',
      'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
    const reply=(status,body={ok:false})=>Response.json(body,{status,headers});
    if(request.method==='OPTIONS') return new Response(null,{status:204,headers});
    if(request.method!=='POST') return reply(405);
    if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return reply(415);
    const length=Number(request.headers.get('content-length'));
    if(!length||length>16384)return reply(413);
    const data=await request.json().catch(()=>null);
    const str=key=>typeof data?.[key]==='string'?data[key].trim():'';
    const nickname=str('nickname'),title=str('title'),content=str('content'),language=str('language');
    if(!nickname||nickname.length>24||!title||title.length>100||content.length<5||content.length>2000||
       !['en','ja','zh-Hant','zh-Hans'].includes(language)||data.safety!==true||data.terms!==true)
      return reply(400);
    const form=new FormData();
    for (const [name,value] of Object.entries({nickname,publicNickname:nickname,contactEmail:'',
      title,content,language,theme:'listen',customTheme:'',color:'moon',regionConsent:'false',
      photoSafetyConfirmed:'false',photoMetadata:'[]'})) form.set(name,value);
    try {
      const upstream=await fetch(target,{method:'POST',body:form,redirect:'error',signal:AbortSignal.timeout(16000)});
      if(!upstream.ok) return reply([400,413,422,429].includes(upstream.status)?upstream.status:502);
      const {accessCode}=await upstream.json();
      if(typeof accessCode!=='string'||!accessCode.trim()) return reply(502);
      return reply(200,{ok:true,accessCode});
    } catch {return reply(502)}
  }
};
