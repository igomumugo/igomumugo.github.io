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
  page.classList.add('interactive');
})();
