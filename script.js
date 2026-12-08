{
  // ---- Settings you may want to change ----
  const WHATSAPP = '8801714418363';   // number that receives enquiries, with country code, no +
  const FACEBOOK = '';                // paste the Facebook page link here and its button appears

  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
  };
  let lang = store.get('lang') === 'en' ? 'en' : 'bn';
  const L = (bn, en) => lang === 'en' ? en : bn;

  // ---- Enquiry form ----
  const goods = { id: 'goods', bn: 'কী পাঠাবেন', en: 'What are you sending?', opts: [['ডকুমেন্ট', 'Documents'], ['স্যাম্পল', 'Samples'], ['জরুরি পণ্য', 'Urgent goods'], ['অন্যান্য পণ্য', 'Other goods']] };
  const item = { id: 'item', bn: 'পণ্যের নাম', en: 'Product', ph: ['যেমন: কাপড়', 'e.g. fabric'], req: true };
  const weight = { id: 'weight', bn: 'ওজন (কেজি)', en: 'Weight (kg)', ph: ['যেমন: ৫', 'e.g. 5'] };
  const TABS = {
    hand: { bn: 'হ্যান্ডকেরি', en: 'Hand carry', dir: 'both', f: [goods, weight] },
    air: { bn: 'বাই এয়ার', en: 'By air', dir: 'one', f: [item, weight] },
    source: { bn: 'পণ্য সোর্সিং', en: 'Sourcing', f: [{ ...item, bn: 'কোন পণ্য খুঁজছেন', en: 'What product do you need?' }, { id: 'qty', bn: 'পরিমাণ', en: 'Quantity', ph: ['যেমন: ২০০ পিস', 'e.g. 200 pieces'] }] },
    pay: { bn: 'পেমেন্ট', en: 'Payment', f: [{ id: 'amount', bn: 'পরিমাণ (RMB)', en: 'Amount (RMB)', ph: ['যেমন: ৫০০০', 'e.g. 5000'], req: true }, { id: 'for', bn: 'কীসের পেমেন্ট', en: 'What is it for?', ph: ['যেমন: সাপ্লায়ারের বিল', 'e.g. supplier invoice'] }] },
    ware: { bn: 'ওয়্যারহাউস', en: 'Warehouse', f: [item, { id: 'cartons', bn: 'কার্টন সংখ্যা', en: 'Number of cartons', ph: ['যেমন: ১২', 'e.g. 12'] }] }
  };
  let tab = 'hand', toBD = true;
  const values = {};
  const places = () => {
    const p = [L('চায়না', 'China'), L('বাংলাদেশ', 'Bangladesh')];
    return toBD || TABS[tab].dir === 'one' ? p : p.reverse();
  };
  const drawTabs = () => {
    $('#tabs').innerHTML = Object.entries(TABS).map(([k, t]) => `<button type="button" role="tab" id="t-${k}" data-k="${k}" aria-controls="form" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}">${L(t.bn, t.en)}</button>`).join('');
    $('#form').setAttribute('aria-labelledby', 't-' + tab);
  };
  const drawFields = () => {
    const t = TABS[tab], [a, b] = places();
    const swap = t.dir === 'both' ? `<button type="button" id="swap" aria-label="${L('দিক বদলান', 'Swap direction')}"><svg><use href="#i-swap"/></svg></button>` : '<span></span>';
    const dir = t.dir ? `<div class="dir"><div>${L('কোথা থেকে', 'From')}<b>${a}</b></div>${swap}<div>${L('কোথায়', 'To')}<b>${b}</b></div></div>` : '';
    $('#fields').innerHTML = dir + t.f.map(f => `<label for="f-${f.id}">${L(f.bn, f.en)}${f.opts
      ? `<select id="f-${f.id}">${f.opts.map((o, i) => `<option value="${i}">${L(...o)}</option>`).join('')}</select>`
      : `<input id="f-${f.id}" autocomplete="off" placeholder="${L(...f.ph)}"${f.req ? ' required' : ''}>`}</label>`).join('');
    t.f.forEach(f => {
      const el = $('#f-' + f.id);
      if (values[f.id] != null) el.value = values[f.id];
      el.oninput = () => { values[f.id] = el.value; };
    });
  };
  const pick = k => {
    tab = k; drawTabs(); drawFields();
    const b = $('#t-' + k), bar = $('#tabs');
    bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2;
    b.focus({ preventScroll: true });
  };
  $('#tabs').onclick = e => { const b = e.target.closest('[data-k]'); if (b) pick(b.dataset.k); };
  $('#tabs').onkeydown = e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return;
    e.preventDefault();
    const k = Object.keys(TABS); pick(k[(k.indexOf(tab) + step + k.length) % k.length]);
  };
  $('#fields').onclick = e => { if (e.target.closest('#swap')) { toBD = !toBD; drawFields(); $('#swap').focus(); } };
  $('#form').onsubmit = e => {
    e.preventDefault();
    const t = TABS[tab];
    const lines = [L('আসসালামু আলাইকুম, আমি এই সার্ভিস সম্পর্কে জানতে চাই:', 'Hello, I would like to ask about this service:'), `*${L(t.bn, t.en)}*`];
    if (t.dir) lines.push(places().join(' → '));
    t.f.forEach(f => {
      const el = $('#f-' + f.id), v = f.opts ? el.selectedOptions[0].text : el.value.trim();
      if (v) lines.push(`${L(f.bn, f.en)}: ${v}`);
    });
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  };
  $$('[data-pick]').forEach(a => a.onclick = e => {
    e.preventDefault(); pick(a.dataset.pick); $('.quote').scrollIntoView({ block: 'center' });
  });

  // ---- Language ----
  const texts = $$('[data-en]').map(el => [el, el.textContent, el.dataset.en]);
  const alts = $$('[data-en-alt]').map(el => [el, el.alt, el.dataset.enAlt]);
  const clocks = () => $$('time[data-tz]').forEach(t => {
    const now = new Intl.DateTimeFormat(L('bn-BD', 'en-US'), { timeZone: t.dataset.tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date());
    t.textContent = L('এখন ', 'Now ') + now;
  });
  const speak = () => {
    document.documentElement.lang = lang;
    texts.forEach(([el, bn, en]) => { el.textContent = L(bn, en); });
    alts.forEach(([el, bn, en]) => { el.alt = L(bn, en); });
    const b = $('#lang');
    b.textContent = L('English', 'বাংলা'); b.lang = L('en', 'bn');
    b.setAttribute('aria-label', L('Switch to English', 'বাংলায় দেখুন'));
    drawTabs(); drawFields(); clocks();
  };
  $('#lang').onclick = () => { lang = L('en', 'bn'); store.set('lang', lang); speak(); };
  speak(); setInterval(clocks, 20000);

  // ---- Menu, copy buttons, Facebook ----
  const menu = open => { $('#nav').classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', open); };
  $('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
  $('#nav').onclick = () => menu(false);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  $$('.copy').forEach(b => b.onclick = async () => {
    const adr = b.parentElement.querySelector('address');
    try { await navigator.clipboard.writeText(adr.textContent); b.textContent = L('কপি হয়েছে', 'Copied'); }
    catch { getSelection().selectAllChildren(adr); b.textContent = L('ঠিকানা সিলেক্ট হয়েছে', 'Address selected'); }
    setTimeout(() => { b.textContent = L('ঠিকানা কপি করুন', 'Copy address'); }, 2000);
  });
  if (FACEBOOK) { $('#fb').href = FACEBOOK; $('#fb').hidden = false; }

  // ---- The plane and clouds drift a little with the mouse ----
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    const layers = $$('[data-depth]');
    $('.hero').addEventListener('pointermove', e => layers.forEach(l => {
      l.style.setProperty('--x', (.5 - e.clientX / innerWidth) * l.dataset.depth + 'px');
      l.style.setProperty('--y', (.5 - e.clientY / innerHeight) * l.dataset.depth + 'px');
    }));
  }
}
