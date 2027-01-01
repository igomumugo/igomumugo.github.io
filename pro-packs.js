(() => {
  const group = document.querySelector('[data-pro-packs]');
  if (!group) return;
  const krw = { annual: [19900,36900,49900,62900,74900], perpetual: [49000,90000,125000,156000,185000] };
  const usd = { annual: [1499,2799,3799,4799,5699], perpetual: [4000,7400,10200,12800,15100] };
  const dialog = group.querySelector('#purchase');
  const controls = [...dialog.querySelectorAll('button[data-count]')];
  const tiers = [...group.querySelectorAll('tr[data-tier]')];
  const plans = ['annual','perpetual'];
  let selected = 1;
  let plan = 'annual';
  let enabled = null;
  function update() {
    const language = document.documentElement.lang;
    const ready = document.documentElement.dataset.languageReady === language;
    const currency = language === 'ko' ? 'KRW' : 'USD';
    const prices = language === 'ko' ? krw : usd;
    const t = (key, values) => window.FileDeskI18n.t('price.' + key, values);
    const canBuy = (term,n) => ready && !!enabled?.includes(currency+'-'+term+'-'+n);
    for (const term of plans) {
      const card = group.querySelector('[data-plan="'+term+'"]');
      const available = controls.some(button => canBuy(term,button.dataset.count));
      card.querySelector('button').disabled = !available;
      card.querySelector('small').hidden = available || enabled === null || !ready;
    }
    const next = dialog.querySelector('.fd-next');
    next.hidden = true;
    next.removeAttribute('href');
    if (!ready) return;
    const format = new Intl.NumberFormat(language,{minimumFractionDigits:2, maximumFractionDigits:2});
    function money(amount) {
      if (currency === 'KRW') return amount.toLocaleString('ko-KR') + '원';
      const value = format.format(amount/100);
      return ['de','fr','es'].includes(language) ? value + '\u00a0US$' : 'US$' + value;
    }
    const countLabel = count => count === 1 && ['en','de'].includes(language)
      ? '1 Mac' : t('count',{count});
    const discount = (values,count) => {
      const full = values[0] * count;
      return (100 * (full-values[count-1]) / full).toLocaleString(language,{maximumFractionDigits:1}) + '%';
    };
    for (const row of tiers) {
      const count = Number(row.dataset.tier);
      row.querySelector('th').textContent = countLabel(count);
      for (const term of plans) {
        const cell = row.querySelector('[data-price="'+term+'"]');
        cell.querySelector('span').textContent = money(prices[term][count-1]);
        cell.querySelector('small').textContent = (count>1?'−':'') + discount(prices[term],count);
      }
    }
    dialog.querySelector('#fd-plan-title').textContent = t(plan);
    for (const button of controls) {
      const count = Number(button.dataset.count);
      button.disabled = !canBuy(plan,count);
      button.setAttribute('aria-pressed',String(count === selected));
      button.textContent = countLabel(count);
    }
    const single = prices[plan][0];
    const total = prices[plan][selected-1];
    const saving = selected * single - total;
    // Only the per-Mac display can be rounded. The checkout selects a fixed-price pack.
    const amount = money(Math.round(total/selected));
    dialog.querySelector('.fd-per-mac').textContent = total % selected ? t('approx',{amount}) : amount;
    const regular = dialog.querySelector('s');
    regular.hidden = !saving;
    regular.textContent = saving ? money(single) : '';
    dialog.querySelector('.fd-saving-line').hidden = !saving;
    dialog.querySelector('output').textContent = saving ? discount(prices[plan],selected) : '';
    dialog.querySelector('.fd-pack-saving').textContent = saving ? '−'+money(saving) : '';
    dialog.querySelector('.fd-total-label').textContent = selected===1 ? t('singleTotal') : t('packTotal',{count:selected});
    dialog.querySelector('.fd-pack-total').textContent = money(total);
    if (canBuy(plan,selected)) {
      next.href = '/checkout?' + new URLSearchParams({plan,seats:String(selected),lang:language,source:'pricing'});
      next.hidden = false;
    }
  }
  for (const term of plans) {
    const card = group.querySelector('[data-plan="'+term+'"]');
    card.querySelector('button').addEventListener('click',() => {
      plan = term;
      selected = 1;
      update();
      const first = controls.find(button=>!button.disabled);
      if (!first) return;
      selected = Number(first.dataset.count);
      update();
      dialog.showModal();
      first.focus({preventScroll:true});
    });
  }
  for (const button of controls) button.addEventListener('click', () => {
    if (!button.disabled) {
      selected = Number(button.dataset.count);
      update();
    }
  });
  dialog.querySelector('.fd-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  document.addEventListener('filedesk:language',update);
  update();
  if (location.origin === 'https://filedesk.win') {
    fetch('/checkout/options',{cache:'no-store'}).then(r=>r.ok ? r.json() : []).then(list=>{
      enabled = Array.isArray(list) ? list : [];
      update();
    }).catch(()=>{enabled=[];update();});
  } else { enabled=[]; update(); }
})();
