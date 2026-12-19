import {statements} from './schema.mjs';
const reserved=new Set('admin root moderator security webmaster superadmin administrator system support official global-protection'.split(' '));
export function canonical(v){
  if(typeof v!=='string'||!/^[A-Za-z][A-Za-z0-9._-]{3,31}$/.test(v))return null;
  const name=v.toLowerCase();
  return reserved.has(name)?null:name;
}
export function accounts(db,config) {
  statements(config); // validate the two static SQL identifiers
  const primary='"'+config.accountTable+'"',login='"'+config.loginColumn+'"';
  const statement=(sql,...bind)=>db.prepare(sql).bind(...bind);
  const enabled='p.can_alias=1 AND p.password_ready=1';
  return {
    current(id){
      return statement(`SELECT a.alias,coalesce(a.revision,0) AS revision FROM gpw_principals p
        LEFT JOIN gpw_login_alias a ON a.account_id=p.id WHERE p.id=? AND ${enabled}`,id).first();
    },
    async set(id,value,revision){
      const name=canonical(value);
      if(!name||typeof id!=='string'||!id||!Number.isSafeInteger(revision)||revision<0)return false;
      const q=revision===0
        ?statement('INSERT OR IGNORE INTO gpw_login_alias(account_id,alias,revision) VALUES(?,?,1)',id,name)
        :statement('UPDATE OR IGNORE gpw_login_alias SET alias=?,revision=revision+1 WHERE account_id=? AND revision=? AND alias<>?',name,id,revision,name);
      try{return (await q.run()).meta.changes===1}
      catch(e){if(/alias_collision|alias_forbidden/.test(e.message))return false;throw e}
    },
    resolve(input){
      const name=canonical(input);
      if(!name)return null;
      return statement(`SELECT a.account_id AS id,a.revision FROM gpw_login_alias a
        JOIN gpw_principals p ON p.id=a.account_id WHERE a.alias=? AND ${enabled}
        AND NOT EXISTS(SELECT 1 FROM ${primary} WHERE lower(trim(${login}))=a.alias)`,name).first();
    }
  };
}
