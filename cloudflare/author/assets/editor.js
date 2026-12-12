'use strict';

const endpoint = 'https://api.github.com/repos/Lufei-lee/Lufei-lee.github.io/contents/public/writing/entries.json';
const en = new URLSearchParams(location.search).get('lang') === 'en';
const t = (zh, english) => en ? english : zh;
if (en) {
  document.documentElement.lang = 'en';
  document.title = 'Author desk · Lufei';
  document.querySelectorAll('[data-en]').forEach(el => { el.textContent = el.dataset.en; });
}
const field = id => document.getElementById(id);
const title = field('title');
const body = field('body');
const selector = field('entry');
let signedIn = false;
field('signin').href = '/auth/start' + (en ? '?lang=en' : '');
const statusLine = field('status');
const submit = document.querySelector('button[type="submit"]');
const storageKey = 'lufei-author-draft-v1';
let entries = [];
let active = { id: crypto.randomUUID(), original: null };

function saveDraft() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify({ ...active, title: title.value, body: body.value }));
  } catch { /* Editing remains available if browser storage is full. */ }
}

function fillOptions() {
  selector.length = 1;
  for (const entry of entries) selector.add(new Option(entry.title, entry.id));
  selector.value = active.original ? active.id : '';
}

function setEntry(entry) {
  active = { id: entry?.id || crypto.randomUUID(), original: entry || null };
  title.value = entry?.title || '';
  body.value = entry?.body || '';
  fillOptions();
}

async function request(url, options = {}) {
  const headers = { Accept: 'application/vnd.github+json', ...options.headers };

  const response = await fetch(url, { ...options, headers, cache: 'no-store', credentials: 'same-origin', redirect: 'error' });
  if (!response.ok) {
    if (response.status === 401 && url === '/api/entries') {
      signedIn = false;
      field('signin').hidden = false;
      field('signed').hidden = field('logout').hidden = true;
      saveDraft();
      throw Error(t('登录已过期，请重新登录。草稿已保留。', 'Please sign in again. Your draft is saved.'));
    }
    if ([401, 403, 404].includes(response.status)) throw Error(t('请检查作者登录状态、应用仓库权限或 GitHub 请求额度。', 'Check your sign-in, repository permissions, or GitHub rate limit.'));
    if ([409, 422].includes(response.status)) throw Error(t('仓库有新改动。本次未覆盖已有内容，请核对后重试。', 'The repository changed. Check the latest version and retry.'));
    throw Error('GitHub HTTP ' + response.status);
  }
  return response;
}

async function readEntries() {
  const response = await request(endpoint + '?ref=main');
  const file = await response.json();
  let data;
  if (file.encoding === 'base64') {
    const bytes = Uint8Array.from(atob(file.content), char => char.charCodeAt(0));
    data = JSON.parse(new TextDecoder().decode(bytes));
  } else {
    const raw = await request(endpoint + '?ref=' + encodeURIComponent('main'), { headers: { Accept: 'application/vnd.github.raw+json' } });
    data = await raw.json();
  }
  if (!Array.isArray(data)) throw Error(t('作品索引格式无效。', 'Invalid writing index.'));
  return { data, sha: file.sha, date: response.headers.get('date') };
}

function encodeEntries(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data, null, 2) + '\n');
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

async function initialize() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    if (draft?.id) {
      active = { id: draft.id, original: draft.original };
      title.value = draft.title;
      body.value = draft.body;
    }
  } catch { /* A new draft is available when storage is disabled. */ }
  try {
    signedIn = (await fetch('/api/status', { cache: 'no-store' })).ok;
    field('signin').hidden = signedIn;
    field('signed').hidden = field('logout').hidden = !signedIn;
  } catch { /* The draft remains editable offline. */ }
  try {
    entries = (await readEntries()).data;
    fillOptions();
  } catch {
    statusLine.textContent = t('暂时无法读取已发表随笔，仍可写草稿。', 'Could not load existing notes. You can still draft a new one.');
  }
}

selector.addEventListener('change', () => {
  const next = selector.value;
  const dirty = title.value !== (active.original?.title || '') || body.value !== (active.original?.body || '');
  if (dirty && !confirm(t('放弃当前编辑并切换作品？', 'Discard these edits and switch notes?'))) {
    fillOptions();
    return;
  }
  setEntry(entries.find(entry => entry.id === next));
  saveDraft();
  statusLine.textContent = '';
});
title.addEventListener('input', saveDraft);
body.addEventListener('input', saveDraft);

field('editor').addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  if (!title.value.trim() || !body.value.trim()) {
    statusLine.textContent = t('请填写标题和正文。', 'Enter a title and text.');
    return;
  }
  if (!signedIn) {
    saveDraft();
    location.assign(field('signin').href);
    return;
  }
  const newTitle = title.value.trim();
  const newBody = body.value.trim();
  submit.disabled = selector.disabled = title.readOnly = body.readOnly = true;
  statusLine.textContent = t('正在发布…', 'Publishing…');
  try {
    const { data, sha, date } = await readEntries();
    const existing = data.find(entry => entry.id === active.id);
    const identical = existing?.title === newTitle && existing?.body === newBody;
    if (!identical) {
      if (JSON.stringify(existing || null) !== JSON.stringify(active.original)) {
        throw Error(t('这篇作品已有新版本。请保留草稿，核对新版后再编辑。', 'This note has changed. Keep your draft and compare it with the latest version.'));
      }
      const now = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date ? new Date(date) : new Date());
      const post = { id: active.id, title: newTitle, body: newBody, published: existing?.published || now, updated: now };
      entries = existing ? data.map(item => item.id === active.id ? post : item) : [post, ...data];
      await request('/api/entries', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        branch: 'main', sha, message: existing ? 'Update a site note' : 'Publish a site note', content: encodeEntries(entries)
      }) });
    } else {
      entries = data;
    }
    setEntry(null);
    try { sessionStorage.removeItem(storageKey); } catch { /* Private browsing. */ }
    statusLine.textContent = t('已保存到网站仓库。GitHub Pages 完成构建后，作品将显示在首页。', 'Saved to the repository. Your note appears on the homepage after GitHub Pages deploys.');
  } catch (error) {
    statusLine.textContent = error.message || t('发布失败，草稿已保留。', 'Could not publish. Your draft is retained.');
  } finally {
    submit.disabled = selector.disabled = title.readOnly = body.readOnly = false;
  }
});
initialize();
