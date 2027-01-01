(() => {
  const group = document.querySelector('[data-pro-packs]');
  if (!group) return;
  const krw = { annual: [19900,36900,49900,62900,74900], perpetual: [49000,90000,125000,156000,185000] };
  const usd = { annual: [1499,2799,3799,4799,5699], perpetual: [4000,7400,10200,12800,15100] };
  const controls = [...group.querySelectorAll('button[data-count]')];
  const notices = document.querySelectorAll('.fd-pricing .fd-tag, .fd-pricing .fd-closed');
  let selected = 1;
  let enabled = [];
  // Also support opening the Korean preview directly, without a locale fetch.
  function label(key, values, fallback) {
    const localized = window.FileDeskI18n?.t(key, values);
    return localized && localized !== key ? localized : fallback;
  }
  function update() {
    const language = document.documentElement.lang || 'ko';
    const korean = /^ko(?:-|$)/i.test(language);
    const prices = korean ? krw : usd;
    const currency = korean ? 'KRW' : 'USD';
    // Don't offer the fallback KRW checkout while a different locale is loading.
    const ready = document.documentElement.dataset.languageReady === language;
    const available = ready && enabled.some(key => key.startsWith(currency + '-'));
    for (const notice of notices) notice.hidden = available;
    const dollars = korean ? null : new Intl.NumberFormat(language, {minimumFractionDigits:2, maximumFractionDigits:2});
    function money(n) {
      if (korean) return n.toLocaleString('ko-KR') + '원';
      const value = dollars.format(n/100);
      return ['de','fr','es'].includes(language) ? value + '\u00a0US$' : 'US$' + value;
    }
    for (const control of controls) control.setAttribute('aria-pressed',String(Number(control.dataset.count) === selected));
    for (const plan of Object.keys(prices)) {
      const card = group.querySelector('[data-plan="'+plan+'"]');
      const single = prices[plan][0];
      const total = prices[plan][selected-1];
      const regularTotal = selected * single;
      const saving = regularTotal - total;
      // Round only the display average. Checkout and savings use the exact pack price.
      const amount = money(Math.round(total / selected));
      card.querySelector('.fd-per-mac').textContent = total % selected
        ? label('price.approx', {amount}, '약 ' + amount) : amount;
      const regular = card.querySelector('s');
      regular.hidden = saving === 0;
      regular.textContent = saving ? money(single) : '';
      card.querySelector('output').textContent = saving
        ? '−' + (100 * saving / regularTotal).toLocaleString(language, {maximumFractionDigits:1}) + '%' : '';
      card.querySelector('.fd-pack-breakdown').hidden = selected === 1;
      card.querySelector('.fd-total-label').textContent = selected === 1 ? ''
        : label('price.packTotal', {count:selected}, selected + '대 결제 총액');
      card.querySelector('.fd-pack-total').textContent = selected === 1 ? '' : money(total);
      card.querySelector('.fd-pack-saving').textContent = saving
        ? label('price.packSaving', {amount:money(saving)}, '총 ' + money(saving) + ' 절약') : '';
      const action = card.querySelector('a');
      const open = ready && enabled.includes(currency+'-'+plan+'-'+selected);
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
      enabled = Array.isArray(list) ? list.filter(key => /^(KRW|USD)-(annual|perpetual)-[1-5]$/.test(key)) : [];
      update();
    }).catch(()=>{});
  }
})();
