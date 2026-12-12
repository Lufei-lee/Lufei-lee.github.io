const OWNER_ID = 174573804;
const SESSION = '__Host-author';
const FLOW = '__Host-login';
const maxAge = 30 * 86400;
const contents = 'https://api.github.com/repos/Lufei-lee/Lufei-lee.github.io/contents/public/writing/entries.json';
const agent = { 'User-Agent': 'Lufei-Author', Accept: 'application/json' };
const json = (value, status = 200) => Response.json(value, {status, headers: {'Cache-Control':'no-store'}});
const cookie = (name, value, age) => name + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + age;
function getCookie(request, name) {
  return (request.headers.get('Cookie') || '').split(/;\s*/).find(item => item.startsWith(name + '='))?.slice(name.length + 1);
}
function redirect(url, cookies) {
  const headers = new Headers({ Location: url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(null, { status:303, headers });
}
function base64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/, '');
}
async function exchange(env, params) {
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method:'POST', headers:{...agent, 'Content-Type':'application/json'},
    body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID, client_secret:env.GITHUB_CLIENT_SECRET, ...params}),
  });
  if (!res.ok) throw new Error('GitHub unavailable');
  return res.json();
}
function session(env, id) {
  if (!id || !/^[a-f0-9]{64}$/.test(id)) return null;
  try { return env.SESSIONS.get(env.SESSIONS.idFromString(id)); } catch { return null; }
}

// Each Durable Object is reachable only through its binding in this Worker.
export class AuthorSession {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; }
  async alarm() { await this.ctx.storage.deleteAll(); }
  async fetch(req) {
    const storage = this.ctx.storage;
    const action = new URL(req.url).pathname;
    if (action === '/init') {
      const record = await req.json();
      await storage.put('record', record);
      await storage.setAlarm(record.until);
      return json(true);
    }
    if (action === '/logout') { await storage.deleteAll(); return json(true); }
    if (action === '/take') {
      return storage.transaction(async txn => {
        const flow = await txn.get('record');
        await txn.delete('record');
        return json(flow?.until > Date.now() && flow.state ? flow : null);
      });
    }
    let record = await storage.get('record');
    if (record?.owner !== OWNER_ID || record.until <= Date.now()) return json({},401);
    if (action === '/status') return json({owner:true});
    if (action !== '/write') return json({},404);
    if (record.expires <= Date.now() + 60000) {
      // Serialize rotation: GitHub invalidates the previous refresh token on use.
      record = await this.ctx.blockConcurrencyWhile(async () => {
        const fresh = await storage.get('record');
        if (!fresh || fresh.until <= Date.now()) return null;
        if (fresh.expires > Date.now() + 60000) return fresh;
        const tokens = await exchange(this.env, {grant_type:'refresh_token',refresh_token:fresh.refresh});
        if (!tokens.access_token) return null;
        const next = {...fresh, token:tokens.access_token, refresh:tokens.refresh_token, expires:Date.now()+tokens.expires_in*1000};
        await storage.put('record',next);
        return next;
      });
      if (!record) return json({},401);
    }
    const input = await req.json();
    // Fix the target, branch and commit message server-side.
    if (typeof input.content !== 'string' || !/^[0-9a-f]{40}$/.test(input.sha)) return json({},400);
    const gh = await fetch(contents,{method:'PUT',headers:{...agent, Authorization:'Bearer '+record.token,'Content-Type':'application/json'},body:JSON.stringify({branch:'main',sha:input.sha,content:input.content,message:'Publish author writing'})});
    return json({ok:gh.ok},gh.status);
  }
}
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    if (method !== 'GET' && method !== 'HEAD' && request.headers.get('Origin') !== url.origin) return json({},403);
    const current = session(env,getCookie(request,SESSION));
    if (path === '/auth/start' && method === 'GET') {
      const id = env.SESSIONS.newUniqueId();
      const state = crypto.randomUUID();
      const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
      const challenge = base64url(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
      await env.SESSIONS.get(id).fetch('https://internal/init',{method:'POST',body:JSON.stringify({state,verifier,until:Date.now()+600000,lang:url.searchParams.get('lang')==='en'?'en':'zh'})});
      const params = new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,redirect_uri:url.origin+'/auth/callback',state,code_challenge:challenge,code_challenge_method:'S256',login:'Lufei-lee',allow_signup:'false'});
      return redirect('https://github.com/login/oauth/authorize?'+params,[cookie(FLOW,id.toString(),600)]);
    }
    if (path === '/auth/callback' && method === 'GET') {
      const flow = session(env,getCookie(request,FLOW));
      const pending = flow && await (await flow.fetch('https://internal/take')).json();
      if (!pending || pending.state !== url.searchParams.get('state') || !url.searchParams.get('code')) return json({error:'登录已取消或过期，请返回写作台重新登录。'},403);
      const tokens = await exchange(env,{code:url.searchParams.get('code'),redirect_uri:url.origin+'/auth/callback',code_verifier:pending.verifier});
      if (!tokens.access_token) return json({error:'GitHub authorization failed'},403);
      const user = await fetch('https://api.github.com/user',{headers:{...agent,Authorization:'Bearer '+tokens.access_token}});
      if (!user.ok || (await user.json()).id !== OWNER_ID) return json({error:'仅限站点作者使用'},403);
      const id = env.SESSIONS.newUniqueId();
      const until = Date.now()+maxAge*1000;
      await env.SESSIONS.get(id).fetch('https://internal/init',{method:'POST',body:JSON.stringify({owner:OWNER_ID,until,token:tokens.access_token,refresh:tokens.refresh_token,expires:tokens.expires_in?Date.now()+tokens.expires_in*1000:until})});
      return redirect('/?lang='+pending.lang,[cookie(FLOW,'',0),cookie(SESSION,id.toString(),maxAge)]);
    }
    if (path === '/auth/logout' && method === 'POST') {
      if (current) await current.fetch('https://internal/logout');
      return redirect('/',[cookie(SESSION,'',0)]);
    }
    if (path === '/api/status' && method === 'GET') return current ? current.fetch('https://internal/status') : json({},401);
    if (path === '/api/entries' && method === 'PUT') {
      if (!current) return json({},401);
      if (!(request.headers.get('Content-Type')||'').startsWith('application/json')) return json({},415);
      return current.fetch('https://internal/write',{method:'POST',body:request.body});
    }
    if (path.startsWith('/api/') || path.startsWith('/auth/')) return json({},404);
    return env.ASSETS.fetch(request);
  }
};
