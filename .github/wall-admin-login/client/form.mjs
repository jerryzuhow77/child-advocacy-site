// Mount inside the authenticated first-party account security panel only.
export async function mountName(parent, request, reverify){
  const section=document.createElement('section');
  section.innerHTML='<h2>我的管理員登入帳號</h2><p>保留原本的 Email 和密碼。登入名稱不會公開。</p><form><label>自訂登入名稱 <input name="alias" autocapitalize="none" autocomplete="off" minlength="4" maxlength="32" required></label><p>以英文字母開頭，共 4 至 32 字元。英文字母不分大小寫。可使用數字、點、底線及連字號。</p><button disabled>驗證本人並儲存</button><p role="status" aria-live="polite"></p></form>';
  parent.append(section);
  const [field,button,status]=['input','button','[role=status]'].map(s=>section.querySelector(s));
  let revision=0,ready=false;
  const set=data=>{
    if(!Number.isSafeInteger(data?.revision)||data.revision<0||
      (data.alias!==null && typeof data.alias!=='string'))throw Error('Invalid response');
    revision=data.revision;
    field.value=data.alias||'';
  };
  async function load(){
    ready=false;button.disabled=true;
    const res=await request('GET');if(!res.ok)throw Error();
    set(await res.json());ready=true;button.disabled=false;
  }
  section.querySelector('form').onsubmit=async e=>{
    e.preventDefault();if(!ready||button.disabled)return;
    button.disabled=true;field.disabled=true;
    const alias=field.value.trim();
    try{
      if(await reverify()!==true){status.textContent='未完成驗證，未變更。';return}
      const res=await request('POST',{alias,revision});
      const result=await res.json();
      if(!res.ok){status.textContent=result.error||'儲存失敗';if(res.status===409)await load();return}
      if(result.alias!==alias.toLowerCase()||result.revision!==revision+1)throw Error('Unconfirmed');
      set(result);status.textContent='登入帳號已更新，請於下次登入時使用。原本的 Email 仍可登入。';
    }catch{ready=false;status.textContent='請重新整理核對變更結果。'}
    finally{field.disabled=!ready;button.disabled=!ready}
  };
  try{await load()}catch{status.textContent='暫時無法讀取帳號，請重新整理。'}
}
