import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mountName} from '../client/form.mjs';

// Small DOM fixture for the submit handler. No external I/O or browser credentials.
async function openForm(t, request, verify = async () => true) {
  const field = {}, status = {}, button = {}, form = {};
  const nodes = {input: field, '[role=status]': status, button, form};
  const section = {querySelector: selector => nodes[selector]};
  const parent = {append: element => assert.equal(element, section)};
  globalThis.document = {createElement: () => section};
  t.after(() => { delete globalThis.document; });
  await mountName(parent, request, verify);
  const submit = () => form.onsubmit({preventDefault() {}});
  return {field,status,button,submit};
}
const initial = () => Response.json({alias:null,revision:0});

test('an incomplete identity check does not send a change',async t=>{
  const calls=[];
  const ui=await openForm(t,async method=>{calls.push(method);return initial()},async()=>false);
  ui.field.value='Editor_X';
  await ui.submit();
  assert.deepEqual(calls,['GET']);
  assert.equal(ui.button.disabled,false);
});

test('two submissions in flight lead to one verified update with no user ID',async t=>{
  const calls=[];
  const ui=await openForm(t,async(method,payload)=>{
    if(method==='GET')return initial();
    calls.push(payload);
    return Response.json({alias:'editor_x',revision:1});
  });
  ui.field.value='Editor_X';
  await Promise.all([ui.submit(),ui.submit()]);
  assert.deepEqual(calls,[{alias:'Editor_X',revision:0}]);
  assert.equal(ui.field.value,'editor_x');
  assert.match(ui.status.textContent,/已更新/);
});

test('a stale edit refreshes the stored name and revision without replaying the write',async t=>{
  let reads=0,writes=0;
  const ui=await openForm(t,async(method,payload)=>{
    if(method==='GET')return reads++===0?initial():Response.json({alias:'other_edit',revision:3});
    writes++;
    if(writes===1)return Response.json({error:'已異動'},{status:409});
    assert.equal(payload.revision,3);
    return Response.json({alias:'final_name',revision:4});
  });
  ui.field.value='Editor_X';
  await ui.submit();
  assert.equal(ui.field.value,'other_edit');
  assert.equal(writes,1);
  ui.field.value='final_name';
  await ui.submit();
  assert.equal(writes,2);
  assert.match(ui.status.textContent,/已更新/);
});

test('an unconfirmed response never displays success',async t=>{
  const ui=await openForm(t,async method=>method==='GET'?initial():Response.json({ok:true}));
  ui.field.value='Editor_X';
  await ui.submit();
  assert.equal(ui.button.disabled,true);
  assert.doesNotMatch(ui.status.textContent,/已更新/);
});
