import {DatabaseSync} from 'node:sqlite';
import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import assert from 'node:assert/strict';
import {statements} from '../server/schema.mjs';
import {install} from '../server/install.mjs';
const sql=new DatabaseSync(':memory:');
const config={accountTable:'members',loginColumn:'username'};
sql.exec(`CREATE TABLE members(id TEXT PRIMARY KEY,username TEXT UNIQUE,email TEXT,active INTEGER,staff INTEGER,has_password INTEGER);
CREATE VIEW gpw_principals AS SELECT id, active AND staff AS can_alias,has_password AS password_ready FROM members;
INSERT INTO members VALUES('u1','firstadmin','first@example.invalid',1,1,1),('u2','secondadmin','second@example.invalid',1,1,1),('u3','Member_7','public@example.invalid',1,0,1);`);
for(const s of statements(config))sql.exec(s);
const db={prepare:s=>({bind:(...args)=>({first:async()=>sql.prepare(s).get(...args)??null,run:async()=>({meta:sql.prepare(s).run(...args)})})})};
const origin='https://wall.example';
let actor={id:'u1',active:true,canSetOwnAlias:true,canModerate:true};
let proof=false;
const {path,handleSelf:route,lookupForPassword:resolve}=install({
  db, schema:config,origin,identity:async()=>actor,authorizeChange:async()=>proof,
  resolveOriginal:async value=>sql.prepare('SELECT id FROM members WHERE lower(username)=lower(?) OR lower(email)=lower(?)').get(value,value)
});
const read=()=>route(new Request(origin+path));
const post=async(alias,revision=0,extra={},from=origin)=>route(new Request(origin+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:from},body:JSON.stringify({alias,revision,...extra})})).then(r=>r.status);
const count=()=>sql.prepare('SELECT count(*) n FROM gpw_login_audit').get().n;
const check=(name)=>console.log('PASS',name);
assert.deepEqual(await (await read()).json(),{alias:null,revision:0});
assert.equal(await post('editor_7'),403);
proof=true;
assert.equal((await route(new Request(origin+path+'?actor=u2'))).status,404);
assert.equal((await route(new Request(origin+path,{method:'PUT'}))).status,405);
assert.equal((await read()).headers.get('Cache-Control'),'private, no-store');
assert.equal(await post('editor_7',0,{extra:'a'.repeat(1025)}),422);
assert.equal((await route(new Request(origin+path,{method:'POST',headers:{'Content-Type':'text/plain',Origin:origin},body:'{}'}))).status,403);
assert.equal(await post('editor_7',0,{},'https://other.example'),403);
assert.equal(await post('editor_7',0,{account_id:'u2'}),422);
assert.equal(await post('ROOT'),422);
assert.equal(await post('account@outside.example'),422);
assert.equal(await post('member_7'),409);
actor.canModerate=false;
assert.equal(await post('Editor_7'),403);
actor.canModerate=true;assert.equal(count(),0);
check('reauthentication, origin, self only, reserved names, original username collision');
assert.equal(await post('Editor_7'),200);
assert.equal(await post('New_Name'),409);
assert.equal(count(),1);
assert.deepEqual(await (await read()).json(),{alias:'editor_7',revision:1});
assert.throws(()=>sql.exec("UPDATE members SET username='eDItor_7' WHERE id='u3'"),/alias_collision/);
assert.throws(()=>sql.exec("INSERT INTO members VALUES('u4','EDITOR_7','user@example.invalid',1,0,1)"),/alias_collision/);
actor.id='u2';assert.equal(await post('editor_7'),409);actor.id='u1';
check('real SQLite uniqueness on both login paths and version control');
const secret=randomBytes(32),salt=randomBytes(16),hash=scryptSync(secret,salt,32);
// Isolated password fixture. No credential input/output or session issuance.
async function accept(identifier,input){
 const candidate=await resolve(identifier);
 const ok=timingSafeEqual(scryptSync(input,salt,32),hash);
 return ok&&candidate?.id==='u1'&&await candidate.stillValid()&&sql.prepare('SELECT active FROM members WHERE id=?').get(candidate.id).active===1;
}
assert.equal(await accept('EDITOR_7',randomBytes(32)),false);
assert.equal(await accept('EDITOR_7',secret),true);
assert.equal(await accept('first@example.invalid',secret),true);
assert.equal(await accept('firstadmin',secret),true);
const inflight=await resolve('Editor_7');
assert.equal(await post('New.name',1),200);
assert.equal(await inflight.stillValid(),false);
assert.equal(await post('Other_27',1),409);
assert.equal(await resolve('Editor_7'),null);
assert.equal(await accept('New.Name',secret),true);
assert.equal(await accept('first@example.invalid',secret),true);
check('original login, email and password verification, rename invalidates old and in-flight lookup');
for(const column of ['staff','active','has_password']){
 sql.exec('UPDATE members SET '+column+"=0 WHERE id='u1'");
 assert.equal(await resolve('New.name'),null);
 assert.equal((await read()).status,403);
 assert.equal(await post('another',2),409);
 sql.exec('UPDATE members SET '+column+"=1 WHERE id='u1'");
}
check('disabled account, removed role and missing password fail closed');
sql.exec("CREATE TRIGGER simulate_failure BEFORE INSERT ON gpw_login_audit BEGIN SELECT RAISE(ABORT,'test failure'); END");
assert.equal(await post('change_me',2),503);
assert.equal(await accept('new.name',secret),true);
assert.equal(count(),2);
check('audit failure rolls back name change');
const oldOriginal=await resolve('firstadmin');
sql.exec("UPDATE members SET username='replaced' WHERE id='u1'");
assert.equal(await oldOriginal.stillValid(),false);
check('recheck original account after concurrent rename');
sql.close();
