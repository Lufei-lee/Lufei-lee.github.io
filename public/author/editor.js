const desk = document.getElementById('desk');
if (new URLSearchParams(location.search).get('lang') === 'en') desk.href += '?lang=en';
let draft;
try { draft = JSON.parse(sessionStorage.getItem('lufei-author-draft-v1')); } catch { /* No saved draft. */ }
if (draft?.title || draft?.body) {
  document.getElementById('text').value = [draft.title, draft.body].filter(Boolean).join('\n\n');
  document.getElementById('draft').hidden = false;
} else {
  location.replace(desk.href);
}
