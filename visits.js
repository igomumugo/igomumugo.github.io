(() => {
  'use strict';
  const endpoint = 'https://filedesk-visits.imusiro.workers.dev';
  const key = 'filedesk.site.visit.v1';
  const lifetime = 30 * 60 * 1000;
  function session() {
    if (location.protocol !== 'https:' || !['filedesk.win', 'www.filedesk.win', 'igomumugo.github.io'].includes(location.hostname)) return null;
    try {
      const now = Date.now();
      const saved = JSON.parse(localStorage.getItem(key) || 'null');
      if (saved && typeof saved.id === 'string' && saved.expires > now && saved.expires <= now + lifetime) return saved.id;
      const value = {id: crypto.randomUUID(), expires: now + lifetime};
      localStorage.setItem(key, JSON.stringify(value));
      return value.id;
    } catch { return null; }
  }
  const id = session();
  if (!id) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  fetch(endpoint + '/visit', {
    method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
    headers: {'Content-Type': 'application/json'}, body: JSON.stringify({id}), signal: controller.signal
  }).catch(() => {}).finally(() => clearTimeout(timeout));
})();
