import {canonical} from './accounts.mjs';
export const path='/api/admin/me/login-name';
function reply(status,value){
  return Response.json(value,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
const deny=()=>reply(403,{error:'請重新驗證管理員身分，並確認已設定站內密碼。'});
async function limitedJson(req){
  if(!req.body||Number(req.headers.get('content-length'))>1024)return null;
  const reader=req.body.getReader();
  const buf=new Uint8Array(1024);
  let used=0;
  try {
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      if(used+value.byteLength>buf.length){await reader.cancel();return null}
      buf.set(value,used);
      used+=value.byteLength;
    }
    return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,used)));
  } catch {return null}
  finally {reader.releaseLock()}
}
export function handler({origin,accounts,identity,authorizeChange}){
  if(!origin.startsWith('https://')||new URL(origin).origin!==origin)throw Error('Exact HTTPS origin required');
  return async req=>{
    try{
      const u=new URL(req.url);
      if(u.origin!==origin||u.pathname!==path||u.search)return reply(404,{error:'無此路由'});
      if(!['GET','POST'].includes(req.method))return reply(405,{error:'不支援此方法'});
      const actor=await identity(req);
      if(typeof actor?.id!=='string'||!actor.id||actor.active!==true||actor.canSetOwnAlias!==true||actor.canModerate!==true)return deny();
      if(req.method==='GET'){
        const result=await accounts.current(actor.id);
        return result?reply(200,result):deny();
      }
      if(req.headers.get('origin')!==origin||!/^application\/json(;|$)/i.test(req.headers.get('content-type')||''))return deny();
      if(await authorizeChange(req,actor)!==true)return deny();
      const input=await limitedJson(req);
      const name=canonical(input?.alias);
      if(!name||Object.keys(input).sort().join(',')!=='alias,revision'||!Number.isSafeInteger(input.revision)||input.revision<0)
        return reply(422,{error:'名稱格式不符或屬保留名稱。'});
      if(!await accounts.set(actor.id,name,input.revision))return reply(409,{error:'名稱重複、未更改或資料有異動。請重新確認。'});
      return reply(200,{alias:name,revision:input.revision+1});
    }catch{return reply(503,{error:'暫時無法核對變更，請重新整理。'})}
  };
}
// Register on the server inside the original login process, after its rate limiter.
// Only resolve a candidate. No password, cookie, permission or login response here.
export function identifiers(accounts,resolveOriginal){
  return async input=>{
    const original=await resolveOriginal(input);
    if(original!=null){
      const id=original.id;
      if(typeof id!=='string'||!id)return null;
      return {id,stillValid:async()=>(await resolveOriginal(input))?.id===id};
    }
    const candidate=await accounts.resolve(input);
    if(!candidate)return null;
    return {id:candidate.id,stillValid:async()=>{
      const current=await accounts.resolve(input);
      return current?.id===candidate.id&&current?.revision===candidate.revision;
    }};
  };
}
