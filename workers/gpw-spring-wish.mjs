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
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),18000);
    const fail=(status,reason)=>reply(status,{ok:false,reason});
    try {
      // The browser's Origin is validated at the edge above. The backend is a
      // public guest client, with no browser session, cookies or user identity.
      const response=await fetch(target,{
        method:'POST',headers:{Accept:'application/json'},
        body:form,redirect:'manual',signal:controller.signal
      });
      if(!response.ok) {
        const code=response.status;
        return fail([400,413,422,429].includes(code)?code:502,'wall-'+code);
      }
      const result=await response.json().catch(()=>null);
      if(!result) return fail(502,'unexpected-response');
      if(typeof result.accessCode!=='string'||!result.accessCode.trim())return fail(502,'receipt-missing');
      return reply(200,{ok:true,accessCode:result.accessCode});
    } catch {
      return fail(502,controller.signal.aborted?'time-limit':'delivery-unconfirmed');
    } finally {
      clearTimeout(timer);
    }
  }
};
