import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { AuthorSession } from './worker.mjs';

test('Only the configured GitHub owner can obtain and use a publishing session', async t => {
  const objects = new Map();
  let sequence = 0;
  const env = { GITHUB_CLIENT_ID:'test', GITHUB_CLIENT_SECRET:'test', SESSIONS:{
    newUniqueId: () => (++sequence).toString(16).padStart(64,'0'),
    idFromString: id => id,
    get(id) {
      if (!objects.has(id)) {
        const values = new Map();
        const storage = {get:k=>values.get(k), put:(k,v)=>values.set(k,v), delete:k=>values.delete(k),
          deleteAll:()=>values.clear(), setAlarm:()=>{}, transaction:fn=>fn(storage)};
        objects.set(id,new AuthorSession({storage,blockConcurrencyWhile:fn=>fn()},env));
      }
      return {fetch:(url,init)=>objects.get(id).fetch(new Request(url,{...init,duplex:"half"}))};
    },
  }};
  let githubUser = 123;
  let writes = 0;
  t.mock.method(globalThis,'fetch',async (url,init) => {
    if (url.endsWith('/access_token')) return Response.json({access_token:'mock',expires_in:3600});
    if (url.endsWith('/user')) return Response.json({id:githubUser});
    assert.ok(url.endsWith('/contents/public/writing/entries.json'));
    assert.equal(JSON.parse(init.body).branch,'main');
    writes++;
    return Response.json({ok:true});
  });
  const origin='https://author.example';
  const call=(path,init)=>worker.fetch(new Request(origin+path,init),env);
  const login=async () => {
    const start=await call('/auth/start');
    const state=new URL(start.headers.get('location')).searchParams.get('state');
    return {path:'/auth/callback?code=mock&state='+state,headers:{Cookie:start.headers.get('set-cookie').split(';')[0]}};
  };
  const anon=await login();
  assert.equal((await call(anon.path,{headers:anon.headers})).status,403);
  githubUser=174573804;
  assert.equal((await call(anon.path,{headers:anon.headers})).status,403);
  const valid=await login();
  const signed=await call(valid.path,{headers:valid.headers});
  assert.equal(signed.status,303);
  const cookie=signed.headers.getSetCookie().find(c=>c.startsWith('__Host-author=')).split(';')[0];
  const headers={Origin:origin,Cookie:cookie,'Content-Type':'application/json'};
  const data=JSON.stringify({content:'W10=',sha:'a'.repeat(40)});
  assert.equal((await call('/api/status',{headers})).status,200);
  assert.equal((await call('/api/entries',{method:'PUT',headers:{...headers,Cookie:''},body:data})).status,401);
  assert.equal((await call('/api/entries',{method:'PUT',headers:{...headers,Origin:'https://elsewhere.example'},body:data})).status,403);
  assert.equal((await call('/api/entries',{method:'PUT',headers,body:data})).status,200);
  await call('/auth/logout',{method:'POST',headers});
  assert.equal((await call('/api/entries',{method:'PUT',headers,body:data})).status,401);
  assert.equal(writes,1);
});
