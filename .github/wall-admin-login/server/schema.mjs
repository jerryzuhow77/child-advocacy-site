// Generate statements only from trusted application configuration, never HTTP input.
// "principals" is a view over the live account table, not a copy of its data.
// Expose id (stable string), can_alias (0 or 1), password_ready (0 or 1).
export function statements({accountTable, loginColumn}) {
  for(const s of [accountTable,loginColumn])
    if(typeof s!=='string'||!/^[A-Za-z_][A-Za-z_0-9]*$/.test(s))throw Error('Invalid identifier');
  const base='"'+accountTable+'"',login='"'+loginColumn+'"';
  const collision = "SELECT RAISE(ABORT,'alias_collision')";
  const allowed = `SELECT 1 FROM gpw_principals WHERE id=NEW.account_id AND can_alias=1 AND password_ready=1`;
  const original = `SELECT 1 FROM ${base} WHERE lower(trim(${login}))=NEW.alias`;
  const guard = `SELECT RAISE(ABORT,'alias_forbidden') WHERE NOT EXISTS (${allowed});
      ${collision} WHERE EXISTS (${original});`;
  const state = `SELECT RAISE(ABORT,'invalid_alias_version')`;
  return [
    `CREATE TABLE gpw_login_alias (
      account_id TEXT NOT NULL PRIMARY KEY,
      alias TEXT NOT NULL UNIQUE CHECK (
        length(alias) BETWEEN 4 AND 32 AND alias GLOB '[a-z]*' AND alias NOT GLOB '*[^a-z0-9._-]*'
      ),
      revision INTEGER NOT NULL CHECK(revision>=1)
    )`,
    `CREATE TABLE gpw_login_audit (
      seq INTEGER PRIMARY KEY, account_id TEXT NOT NULL, event TEXT NOT NULL,
      revision INTEGER NOT NULL, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
    ...['INSERT','UPDATE'].flatMap(op=>[
      `CREATE TRIGGER gpw_alias_guard_${op} BEFORE ${op} ON gpw_login_alias
        BEGIN ${guard}
          ${state} WHERE ${op==='INSERT'?'NEW.revision <> 1':'NEW.account_id <> OLD.account_id OR NEW.revision <> OLD.revision + 1'};
        END`,
      `CREATE TRIGGER gpw_alias_audit_${op} AFTER ${op} ON gpw_login_alias
        BEGIN INSERT INTO gpw_login_audit(account_id,event,revision)
          VALUES(NEW.account_id,'${op==='INSERT'?'alias_created':'alias_changed'}',NEW.revision);
        END`,
      `CREATE TRIGGER gpw_primary_guard_${op} BEFORE ${op==='UPDATE'?'UPDATE OF '+login:op} ON ${base}
        BEGIN ${collision} WHERE EXISTS (
          SELECT 1 FROM gpw_login_alias WHERE alias=lower(trim(NEW.${login}))
        ); END`
    ])
  ];
}
