import {accounts} from './accounts.mjs';
import {handler,identifiers,path} from './routes.mjs';
// Use at the same origin as the existing first-party account service.
export function install({db,schema,origin,identity,authorizeChange,resolveOriginal}){
  if(!db?.prepare || ![identity,authorizeChange,resolveOriginal].every(f=>typeof f==='function'))
    throw Error('Missing first-party database or security hooks');
  const store=accounts(db,schema);
  return {path,handleSelf:handler({origin,accounts:store,identity,authorizeChange}),
    lookupForPassword:identifiers(store,resolveOriginal)};
}
