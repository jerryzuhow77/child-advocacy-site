import {mountName} from './form.mjs';
export function install(panel, {verifyOwner,requestHeaders}) {
  // Both callbacks come from the host. Never handle the password in this client.
  if(typeof requestHeaders!=='function'||typeof verifyOwner!=='function')throw Error('Missing first-party security hooks');
  return mountName(panel,async(method,payload)=>{
    const headers = new Headers(await requestHeaders(method));
    if(payload)headers.set('Content-Type','application/json');
    return fetch('/api/admin/me/login-name',{method,headers,credentials:'same-origin',
      cache:'no-store',redirect:'error',body:payload?JSON.stringify(payload):undefined});
  },verifyOwner);
}
