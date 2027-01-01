(() => {
  'use strict';
  const page = document.querySelector('.workshop-home');
  const menu = page.querySelector('.site-menu-button');
  const navigation = document.getElementById('home-navigation');

  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  });
  navigation.addEventListener('click', closeMenu);
  document.addEventListener('click', event => {
    if (!navigation.contains(event.target) && !menu.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menu.focus();
    }
  });

  page.classList.add('interactive');
  if (page.classList.contains('download-page')) {
    function formatDownloadSizes() {
      const locale = document.documentElement.lang;
      const megabytes = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
      page.querySelectorAll('[data-download-bytes]').forEach(label => {
        const size = megabytes.format(Number(label.dataset.downloadBytes) / 1e6);
        label.textContent = size + (locale === 'fr' ? ' Mo' : ' MB');
      });
    }
    document.addEventListener('filedesk:language', formatDownloadSizes);
    formatDownloadSizes();
    return;
  }

  const appearance = document.querySelector('.studio-appearance');
  if (appearance) {
    const screenshots = document.querySelectorAll('#studio-gallery [data-workspace-theme]');
    const updateAppearance = () => {
      const selected = appearance.querySelector('input:checked').value;
      screenshots.forEach(screenshot => {
        screenshot.hidden = screenshot.dataset.workspaceTheme !== selected;
      });
    };
    appearance.addEventListener('change', updateAppearance);
    updateAppearance();
    appearance.hidden = false;
  }

  const search = page.querySelector('.compare-search');
  if (search) {
    const input = search.querySelector('input');
    const status = search.querySelector('[role="status"]');
    const table = document.getElementById('feature-table');
    function filterFeatures() {
      const normalize = text => text.normalize('NFKC').toLocaleLowerCase(document.documentElement.lang);
      const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
      let count = 0;
      for (const row of table.tBodies[0].rows) {
        const label = normalize(row.cells[0].textContent + ' ' + (row.dataset.formats || '')).replace(/\s+/g, '');
        row.hidden = !terms.every(term => label.includes(term));
        if (!row.hidden) count++;
      }
      const t = window.FileDeskI18n?.t;
      status.textContent = terms.length && t ? t(count ? 'manual.matches' : 'manual.noMatches', { count }) : '';
      if (document.activeElement === input && table.getBoundingClientRect().top < 0) {
        search.closest('section').scrollIntoView({ block: 'start' });
      }
    }
    input.addEventListener('input', filterFeatures);
    document.addEventListener('filedesk:language', filterFeatures);
    search.hidden = false;
  }

  const lightbox = document.getElementById('studio-lightbox');
  const lightboxImage = lightbox.querySelector('img');
  let enlarged;
  function updateLightbox() {
    if (!enlarged) return;
    lightboxImage.src = enlarged.src;
    lightboxImage.alt = enlarged.alt;
  }
  page.querySelectorAll('.studio-enlarge').forEach(link => {
    link.addEventListener('click', event => {
      if (!lightbox.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      enlarged = link.querySelector('img');
      updateLightbox();
      lightbox.showModal();
    });
  });
  lightbox.querySelector('button').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox || (event.target === lightboxImage && lightbox.classList.contains('workspace-lightbox'))) {
      lightbox.close();
    }
  });
  lightbox.addEventListener('close', () => { enlarged = null; });
  document.addEventListener('filedesk:language', updateLightbox);
})();
