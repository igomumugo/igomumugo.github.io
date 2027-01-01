(() => {
  'use strict';
  // Keep existing links to content that has moved off the homepage.
  if (document.querySelector('.studio-hero')) {
    function followBookmark() {
      const hash = location.hash;
      if (!hash || document.getElementById(hash.slice(1))) return false;
      if (/^#(download|pro-download|standard-download|release-notes|release-heading|download-heading|download-signing|pro-intel|pro-intel-title)$/.test(hash)) {
        const fragment = hash === '#pro-download' || hash.startsWith('#pro-intel') ? hash : '';
        location.replace('download.html' + location.search + fragment);
      } else if (!document.getElementById('studio-gallery')) {
        return false;
      } else if (/^#(pricing|pricing-heading|purchase|fd-.*)$/.test(hash)) {
        location.replace('pricing.html' + location.search + hash);
      } else if (/^#(resources|new-features|earlier-new-features|new-heading|history-standard-.*|standard-release-.*|standard-changes|version-history|home-.*|pro|pro-.*|cloud|studio-panel-.*|index-pro-.*|videos|video-.*|intro-video)$/.test(hash)) {
        location.replace('resources.html' + location.search + hash);
      } else {
        return false;
      }
      return true;
    }
    if (followBookmark()) return;
    window.addEventListener('hashchange', followBookmark);
  }
  const supported = ['ko', 'en', 'ja', 'de', 'fr', 'es', 'zh-Hans', 'zh-Hant'];
  const storageKey = 'filedesk.site.language';
  const version = new URL(document.currentScript.src).searchParams.get('v') || '1';
  const select = document.getElementById('site-language');
  const status = document.createElement('p');
  status.className = 'language-status';
  status.setAttribute('role', 'status');
  select.closest('.header-actions').append(status);
  const cache = new Map();
  let locale = 'ko';
  let catalogue = {};
  let request = 0;
  function renderPoints(list, value, sentences) {
    const lines = sentences
      ? Array.from(sentences.segment(value), part => part.segment.trim())
      : value.split(/(?<=[.!?])\s+|(?<=[。！？])\s*/u);
    const items = lines.filter(Boolean).map(line => {
      const item = document.createElement('li');
      item.textContent = line;
      return item;
    });
    if (items.length > 5) {
      const more = document.createElement('li');
      more.className = 'feature-more';
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = catalogue['tour.more'];
      const rest = document.createElement('ul');
      rest.append(...items.splice(3));
      details.append(summary, rest);
      more.append(details);
      items.push(more);
    }
    list.replaceChildren(...items);
  }
  function normalize(value) {
    if (typeof value !== 'string') return null;
    const tag = value.toLowerCase().replaceAll('_', '-');
    if (/^zh-(hant|tw|hk|mo)(-|$)/.test(tag)) return 'zh-Hant';
    if (/^zh($|-)/.test(tag)) return 'zh-Hans';
    const base = tag.split('-')[0];
    return supported.includes(base) ? base : null;
  }
  function readPreference() {
    try { return normalize(localStorage.getItem(storageKey)); } catch { return null; }
  }
  function translate(key, values = {}) {
    return String(catalogue[key] ?? key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }
  function updateLinks() {
    document.querySelectorAll('a[href]').forEach(link => {
      const raw = link.getAttribute('href');
      if (!raw || raw.startsWith('#')) return;
      const url = new URL(raw, document.baseURI);
      if (url.origin !== location.origin || !/(\/|\.html)$/.test(url.pathname)) return;
      url.searchParams.set('lang', locale);
      link.href = url.pathname + url.search + url.hash;
    });
  }
  async function setLanguage(next, persist = false) {
    const currentRequest = ++request;
    status.textContent = '';
    select.setAttribute('aria-busy', 'true');
    try {
      if (!cache.has(next)) {
        const response = await fetch(`locales/${next}.json?v=${encodeURIComponent(version)}`);
        if (!response.ok) throw new Error('Language unavailable');
        const data = await response.json();
        if (typeof data['common.language'] !== 'string') throw new Error('Invalid language');
        cache.set(next, data);
      }
      if (currentRequest !== request) return;
      locale = next;
      catalogue = cache.get(next);
      document.documentElement.lang = locale;
      const sentences = typeof Intl.Segmenter === 'function'
        ? new Intl.Segmenter(locale, {granularity:'sentence'}) : null;
      document.querySelectorAll('[data-i18n]').forEach(element => {
        const value = catalogue[element.dataset.i18n];
        if (typeof value !== 'string') return;
        if (element.classList.contains('feature-points')) renderPoints(element, value, sentences);
        else element.innerHTML = value;
      });
      ['alt', 'aria-label', 'content'].forEach(attribute => {
        document.querySelectorAll(`[data-i18n-${attribute}]`).forEach(element => {
          const value = catalogue[element.getAttribute(`data-i18n-${attribute}`)];
          if (typeof value === 'string') element.setAttribute(attribute, value);
        });
      });
      document.querySelectorAll('img[data-local-shot]').forEach(image => {
        const [series, file] = image.dataset.localShot.split('/');
        const screenshotLanguage = locale === 'es' && !image.hasAttribute('data-spanish-shot') ? 'en' : locale;
        const src = `assets/screenshots/${series}/${screenshotLanguage}/${file}?v=${encodeURIComponent(version)}`;
        image.setAttribute('src', src);
        const link = image.closest('a[href^="assets/screenshots/"]');
        if (link) link.setAttribute('href', src);
      });
      document.querySelectorAll('img[data-manual-shot]').forEach(image => {
        const directory = locale === 'ko' ? '' : locale + '/';
        const src = `assets/manual/${directory}${image.dataset.manualShot}?v=${encodeURIComponent(version)}`;
        image.src = src;
        const link = image.closest('a[data-image]');
        if (link) link.href = src;
      });
      select.value = locale;
      if (persist) {
        try { localStorage.setItem(storageKey, locale); } catch { /* Storage is optional. */ }
        const url = new URL(location.href);
        url.searchParams.set('lang', locale);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
      updateLinks();
      document.documentElement.dataset.languageReady = locale;
      document.dispatchEvent(new CustomEvent('filedesk:language', { detail: { locale } }));
    } catch {
      if (currentRequest !== request) return;
      select.value = locale;
      status.textContent = catalogue['common.error'] || '언어를 불러오지 못했습니다. 다시 선택해 주세요. / Please select the language again.';
    } finally {
      if (currentRequest === request) select.removeAttribute('aria-busy');
    }
  }
  window.FileDeskI18n = { t: translate, get language() { return locale; } };
  // Walkthrough bookmarks can point to a folded topic or to an older anchor inside it.
  function revealFragment() {
    let target = document.querySelector(':target');
    // Older Standard release links now open the task overview.
    if (!target && /^#(?:standard-release-\d+|standard-changes|version-history)$/.test(location.hash)) {
      target = document.getElementById('standard-features') || document.getElementById('new-features');
    }
    if (!target) return;
    document.dispatchEvent(new Event('filedesk:fragment'));
    for (let details = target.closest('details'); details; details = details.parentElement.closest('details')) {
      details.open = true;
    }
    target.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  if (document.querySelector('.manual-topic, .studio-history, .tour-group, .download-help, #copyright')) {
    window.addEventListener('hashchange', revealFragment);
    document.addEventListener('filedesk:language', revealFragment, { once: true });
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (link && link.hash && link.hash === location.hash && !event.defaultPrevented &&
          !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) revealFragment();
    });
  }
  select.addEventListener('change', () => setLanguage(select.value, true));
  // English is the default; only a ?lang= link or the visitor's own saved choice changes it.
  const initial = normalize(new URL(location.href).searchParams.get('lang')) || readPreference() || 'en';
  setLanguage(initial);
})();
