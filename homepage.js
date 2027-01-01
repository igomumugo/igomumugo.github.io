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
  const comparison = page.querySelector('#feature-table');
  if (comparison) {
    const toggle = page.querySelector('.compare-toggle');
    const extraRows = Array.from(comparison.tBodies[0].rows).slice(10);
    function showAll(expanded) {
      extraRows.forEach(row => { row.hidden = !expanded; });
      toggle.setAttribute('aria-expanded', String(expanded));
    }
    if (extraRows.length) {
      showAll(false);
      toggle.hidden = false;
      toggle.addEventListener('click', event => {
        const expand = toggle.getAttribute('aria-expanded') === 'false';
        showAll(expand);
        if (expand && event.detail === 0) extraRows[0].querySelector('a')?.focus();
        if (!expand) toggle.scrollIntoView({ block: 'nearest' });
      });
    }
  }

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

  const gallery = document.getElementById('studio-gallery');
  if (gallery) {
    const appearance = gallery.querySelector('.studio-appearance');
    const themes = gallery.querySelector('.studio-themes');
    const screenshots = gallery.querySelectorAll('[data-workspace-theme]');
    const updateAppearance = () => {
      const mode = appearance.querySelector('input:checked').value;
      const theme = themes.querySelector('input:checked').value;
      screenshots.forEach(screenshot => {
        screenshot.hidden = screenshot.dataset.workspaceMode !== mode || screenshot.dataset.workspaceTheme !== theme;
      });
    };
    gallery.addEventListener('change', updateAppearance);
    updateAppearance();
    appearance.hidden = false;
    themes.hidden = false;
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
