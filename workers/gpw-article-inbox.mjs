// Private service binding. The public entry point cannot invoke moderation.
// A single coordinator per article prevents concurrent duplicate submissions.
// Only a digest and successful acknowledgement are retained in memory for 90s.
const endpoint='https://global-protection.jerryzuhow77.chatgpt.site/api/public/view-count';
const origin='https://cn.globalprotectionwall.com';
export class ArticleInbox {
  constructor(ctx) {
    this.ctx=ctx;
    this.sent=new Map();
    this.queue=[];
  }
  // Separate the guest request lifecycle from delivery. Work is in memory only.
  // Never report success until the publisher actually acknowledges the request.
  async enqueue(body,action) {
    if(this.queue.length>=32)return new Response(null,{status:429});
    let resolve;
    const ack=new Promise(done=>{resolve=done});
    const job={body,action,resolve,deadline:Date.now()+3400};
    this.queue.push(job);
    if(this.queue.length===1) {
      try {await this.ctx.storage.setAlarm(Date.now()+25);}
      catch {for(const j of this.queue.splice(0))j.resolve(new Response(null,{status:503}));}
    }
    const timer=setTimeout(()=>{
      const i=this.queue.indexOf(job);
      if(i>=0){this.queue.splice(i,1);resolve(new Response(null,{status:504}));}
    },3500);
    try{return await ack;}finally{clearTimeout(timer);}
  }
  async alarm() {
    const jobs=this.queue.splice(0);
    await Promise.all(jobs.map(async j=>{
      if(Date.now()>j.deadline) return j.resolve(new Response(null,{status:504}));
      j.resolve(await this.submit(j.body,j.action));
    }));
  }
  async fetch(request) {
    if(request.method!=='POST')return new Response(null,{status:405});
    const raw=await request.text();
    if(raw.length>16384)return new Response(null,{status:413});
    const data=JSON.parse(raw);
    if(!['read','comment','like','view'].includes(data.action) || data.channel!=='official-article')
      return new Response(null,{status:400});
    if(data.action!=='comment')return this.enqueue(raw,data.action);
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
    const id=Array.from(new Uint8Array(hash)).join('.');
    const now=Date.now();
    for(const [k,v] of this.sent)if(v.until<=now)this.sent.delete(k);
    const seen=this.sent.get(id);
    if(seen)return new Response(seen.ok?'{"ok":true,"pending":true}':null,
      {status:seen.ok?200:409,headers:{'Content-Type':'application/json'}});
    if(this.sent.size>=256)return new Response(null,{status:429});
    const entry={ok:false,until:now+90000};
    this.sent.set(id,entry);
    const res=await this.enqueue(raw,data.action);
    if(res.ok) {
      const value=await res.clone().json().catch(()=>null);
      entry.ok=!!value && !value.error && value.ok!==false && (value.pending===true || value.status==='pending');
    }else if(res.status<500)this.sent.delete(id);
    return res;
  }
  async submit(body,action) {
    const ctrl=new AbortController();
    const timer=setTimeout(()=>ctrl.abort(),action==='read'?4800:action==='comment'?17000:11000);
    try {
      const r=await fetch(endpoint,{method:'POST',body,headers:{'Content-Type':'application/json',
        Accept:'application/json',Origin:origin},redirect:'manual',signal:ctrl.signal});
      if(!r.ok)return new Response(null,{status:r.status>=400?r.status:502});
      const value=await r.json();
      return Response.json(value,{status:r.status});
    } catch {return new Response(null,{status:ctrl.signal.aborted?504:502});}
    finally {clearTimeout(timer);}
  }
}
export default {fetch(){return new Response(null,{status:404})}};
