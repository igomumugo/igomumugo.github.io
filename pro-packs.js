(() => {
  const group = document.querySelector('[data-pro-packs]');
  if (!group) return;
  const prices = { annual: [19900,36900,49900,62900,74900], perpetual: [49000,90000,125000,156000,185000] };
  const controls = [...group.querySelectorAll('button[data-count]')];
  let selected = 1;
  let enabled = [];
  // Also support opening the Korean preview directly, without a locale fetch.
  function label(key, values, fallback) {
    const localized = window.FileDeskI18n?.t(key, values);
    return localized && localized !== key ? localized : fallback;
  }
  function update() {
    const language = document.documentElement.lang || 'ko';
    const won = n => language === 'ko' ? n.toLocaleString('ko-KR') + '원' : '₩' + n.toLocaleString('ko-KR');
    for (const control of controls) control.setAttribute('aria-pressed',String(Number(control.dataset.count) === selected));
    for (const plan of Object.keys(prices)) {
      const card = group.querySelector('[data-plan="'+plan+'"]');
      const single = prices[plan][0];
      const total = prices[plan][selected-1];
      const regularTotal = selected * single;
      const saving = regularTotal - total;
      // Round only the display average. Checkout and savings use the exact pack price.
      const amount = won(Math.round(total / selected));
      card.querySelector('.fd-per-mac').textContent = total % selected
        ? label('price.approx', {amount}, '약 ' + amount) : amount;
      const regular = card.querySelector('s');
      regular.hidden = saving === 0;
      regular.textContent = saving ? won(single) : '';
      card.querySelector('output').textContent = saving
        ? '−' + (100 * saving / regularTotal).toLocaleString(language, {maximumFractionDigits:1}) + '%' : '';
      card.querySelector('.fd-pack-breakdown').hidden = selected === 1;
      card.querySelector('.fd-total-label').textContent = selected === 1 ? ''
        : label('price.packTotal', {count:selected}, selected + '대 결제 총액');
      card.querySelector('.fd-pack-total').textContent = selected === 1 ? '' : won(total);
      card.querySelector('.fd-pack-saving').textContent = saving
        ? label('price.packSaving', {amount:won(saving)}, '총 ' + won(saving) + ' 절약') : '';
      const action = card.querySelector('a');
      const open = enabled.includes(plan+'-'+selected);
      action.hidden = !open;
      card.querySelector('small').hidden = open;
      if (open) action.href = '/checkout?' + new URLSearchParams({plan, seats:String(selected),lang:language});
      else action.removeAttribute('href');
    }
  }
  controls.forEach(button => button.addEventListener('click', () => {
    selected = Number(button.dataset.count);
    update();
  }));
  document.addEventListener('filedesk:language',update);
  update();
  if (location.origin === 'https://filedesk.win') {
    fetch('/checkout/options',{cache:'no-store'}).then(r => r.ok ? r.json() : []).then(list => {
      enabled = Array.isArray(list) ? list : [];
      update();
    }).catch(()=>{});
  }
})();
