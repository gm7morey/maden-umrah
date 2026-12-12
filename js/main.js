/* Maden Umrah Services — site behaviour */
(() => {
  const root = document.documentElement;
  const WA = '966550506877';
  const lang = () => root.lang;

  /* ---------- language ---------- */
  function setLang(l) {
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    root.classList.toggle('is-ar', l === 'ar');
    root.classList.toggle('is-en', l === 'en');
    document.title = l === 'ar'
      ? 'مادن لخدمات المعتمرين | برامج عمرة متكاملة'
      : 'Maden Umrah Services | Integrated Umrah Programs';
    document.querySelectorAll('[data-ar][data-en]').forEach(el => {
      const v = el.dataset[l];
      if (el.tagName === 'OPTION') el.textContent = v;
      else el.placeholder = v;
    });
    try { localStorage.setItem('maden-lang', l); } catch (e) {}
    if (window._madenMap) refreshPopups();
  }
  try { const s = localStorage.getItem('maden-lang'); if (s && s !== 'ar') setLang(s); } catch (e) {}
  document.getElementById('langBtn').addEventListener('click', () => setLang(lang() === 'ar' ? 'en' : 'ar'));

  /* ---------- header / menu ---------- */
  const header = document.getElementById('header');
  const toTop = document.getElementById('toTop');
  const onScroll = () => {
    header.classList.toggle('scrolled', scrollY > 40);
    toTop.classList.toggle('show', scrollY > 900);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  const menu = document.getElementById('menu');
  const burger = document.getElementById('burger');
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open'); burger.setAttribute('aria-expanded', false);
  }));

  /* scrollspy */
  const links = [...menu.querySelectorAll('a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.rv').forEach(el => io.observe(el));
  const showVisible = () => document.querySelectorAll('.rv:not(.in)').forEach(el => {
    const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('in');
  });
  addEventListener('load', showVisible); setTimeout(showVisible, 600);

  /* ---------- lightbox ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = lb.querySelector('img');
  document.querySelectorAll('.g-item').forEach(f => f.addEventListener('click', () => {
    const img = f.querySelector('img'); lbImg.src = img.src; lbImg.alt = img.alt; lb.classList.add('open');
  }));
  const closeLb = () => lb.classList.remove('open');
  lb.addEventListener('click', e => { if (e.target !== lbImg) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

  /* ---------- forms → WhatsApp ---------- */
  const val = id => (document.getElementById(id)?.value || '').trim();
  const selText = id => { const s = document.getElementById(id); return s ? s.options[s.selectedIndex].text : ''; };
  const openWA = lines => window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.filter(Boolean).join('\n')), '_blank', 'noopener');

  document.getElementById('quickForm').addEventListener('submit', e => {
    e.preventDefault();
    const ar = lang() === 'ar';
    openWA(ar ? [
      'السلام عليكم، أرغب في الاستفسار عن برنامج عمرة:',
      '• نوع البرنامج: ' + selText('q-type'),
      '• عدد المعتمرين: ' + val('q-count'),
      val('q-date') && '• موعد الوصول: ' + val('q-date'),
      '• مطار الوصول: ' + selText('q-airport')
    ] : [
      'Hello, I would like to ask about an Umrah program:',
      '• Program: ' + selText('q-type'),
      '• Pilgrims: ' + val('q-count'),
      val('q-date') && '• Arrival date: ' + val('q-date'),
      '• Arrival airport: ' + selText('q-airport')
    ]);
  });

  document.getElementById('mainForm').addEventListener('submit', e => {
    e.preventDefault();
    const nameField = document.getElementById('f-name').closest('.field');
    if (!val('f-name')) { nameField.classList.add('err'); document.getElementById('f-name').focus(); return; }
    nameField.classList.remove('err');
    const ar = lang() === 'ar';
    openWA(ar ? [
      'السلام عليكم، أرغب في حجز برنامج عمرة:',
      '• الاسم: ' + val('f-name'),
      val('f-country') && '• الدولة: ' + val('f-country'),
      '• نوع البرنامج: ' + selText('f-type'),
      '• الفندق المفضل: ' + selText('f-hotel'),
      '• عدد المعتمرين: ' + val('f-count'),
      val('f-date') && '• موعد الوصول: ' + val('f-date'),
      val('f-notes') && '• ملاحظات: ' + val('f-notes')
    ] : [
      'Hello, I would like to book an Umrah program:',
      '• Name: ' + val('f-name'),
      val('f-country') && '• Country: ' + val('f-country'),
      '• Program: ' + selText('f-type'),
      '• Preferred hotel: ' + selText('f-hotel'),
      '• Pilgrims: ' + val('f-count'),
      val('f-date') && '• Arrival date: ' + val('f-date'),
      val('f-notes') && '• Notes: ' + val('f-notes')
    ]);
  });

  /* ---------- hotels map ---------- */
  const HOTELS = [
    { id: 'maden', mono: 'م', ar: 'فندق مادن', en: 'Maden Hotel', lat: 24.4729583, lng: 39.6108774 },
    { id: 'taiba', mono: 'ط', ar: 'فندق مادن طيبة', en: 'Maden Taiba Hotel', lat: 24.4722905, lng: 39.6084725 },
    { id: 'nozol', mono: 'ن', ar: 'فندق نزل رويال', en: 'Nozol Royal Hotel', lat: 24.4728029, lng: 39.6104785 },
    { id: 'rawda', mono: 'ر', ar: 'فندق مادن الروضة', en: 'Maden Alrawda Hotel', lat: 24.4719177, lng: 39.6098409 }
  ];
  const MOSQUE = { ar: 'المسجد النبوي الشريف', en: "The Prophet's Mosque", lat: 24.4672, lng: 39.6111 };
  const markers = {};

  function popupHtml(h) {
    const ar = lang() === 'ar';
    const url = 'https://www.google.com/maps/dir/?api=1&destination=' + h.lat + ',' + h.lng;
    return '<b>' + (ar ? h.ar : h.en) + '</b><small>' + (ar ? 'المدينة المنورة' : 'Madinah') +
      '</small><br><a href="' + url + '" target="_blank" rel="noopener">' + (ar ? 'الاتجاهات ↗' : 'Directions ↗') + '</a>';
  }
  function refreshPopups() {
    HOTELS.forEach(h => markers[h.id] && markers[h.id].setPopupContent(popupHtml(h)));
    if (markers.mosque) markers.mosque.setPopupContent('<b>' + MOSQUE[lang()] + '</b>');
  }

  function initMap() {
    if (!window.L || window._madenMap) return;
    const map = L.map('map', { scrollWheelZoom: false, zoomControl: true }).setView([24.4705, 39.6100], 16);
    window._madenMap = map;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);

    const icon = (txt, cls = '') => L.divIcon({ className: '', html: '<div class="pin ' + cls + '"><b>' + txt + '</b></div>', iconSize: [40, 40], iconAnchor: [20, 40], popupAnchor: [0, -38] });
    const pts = [];
    HOTELS.forEach(h => {
      if (h.lat == null) return;
      markers[h.id] = L.marker([h.lat, h.lng], { icon: icon(h.mono), title: h.en }).addTo(map).bindPopup(popupHtml(h));
      markers[h.id].on('click', () => highlight(h.id));
      pts.push([h.lat, h.lng]);
    });
    markers.mosque = L.marker([MOSQUE.lat, MOSQUE.lng], { icon: icon('☪', 'mosque'), title: MOSQUE.en }).addTo(map).bindPopup('<b>' + MOSQUE[lang()] + '</b>');
    pts.push([MOSQUE.lat, MOSQUE.lng]);
    map.fitBounds(pts, { padding: [60, 60], maxZoom: 17 });
  }

  function highlight(id) {
    document.querySelectorAll('.h-item').forEach(el => el.classList.toggle('active', el.dataset.id === id));
  }

  document.querySelectorAll('.h-item').forEach(item => {
    const go = () => {
      const h = HOTELS.find(x => x.id === item.dataset.id);
      highlight(h.id);
      if (h.lat == null) { window.open(h.link, '_blank', 'noopener'); return; }
      const map = window._madenMap; if (!map) return;
      map.flyTo([h.lat, h.lng], 18, { duration: .8 });
      markers[h.id].openPopup();
    };
    item.addEventListener('click', e => { if (!e.target.closest('.go')) go(); });
    item.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  const mapEl = document.getElementById('map');
  if ('IntersectionObserver' in window) {
    const mo = new IntersectionObserver(es => { if (es[0].isIntersecting) { initMap(); mo.disconnect(); } }, { rootMargin: '300px' });
    mo.observe(mapEl);
  } else initMap();

  document.querySelectorAll('.yr').forEach(e => e.textContent = new Date().getFullYear());
})();

/* ---------- interactive cards ---------- */
(() => {
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cards = document.querySelectorAll('.s-card, .v-card, .tile, .h-item');
  cards.forEach(c => {
    c.classList.add('fx');
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
      if (fine && !c.classList.contains('h-item')) {
        c.classList.add('tilting');
        c.style.setProperty('--rx', ((.5 - y) * 8).toFixed(2) + 'deg');
        c.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg');
      }
    });
    c.addEventListener('pointerleave', () => { c.classList.remove('tilting'); c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  /* service cards → booking form with the matching program preselected */
  const typeIndex = [0, 1, 2, 0, 0, 3]; // visas, accommodation, transport, visits, tourism, VIP
  document.querySelectorAll('.s-card').forEach((card, i) => {
    const flood = document.createElement('span'); flood.className = 'flood'; card.prepend(flood);
    const num = document.createElement('span'); num.className = 's-num'; num.textContent = String(i + 1).padStart(2, '0'); card.append(num);
    const more = document.createElement('span'); more.className = 's-more';
    more.innerHTML = '<span lang="ar">اطلب الخدمة</span><span lang="en">Request service</span><svg><use href="#i-arrow"/></svg>';
    card.append(more);
    card.tabIndex = 0; card.setAttribute('role', 'button');
    const go = () => {
      const sel = document.getElementById('f-type'); if (sel) sel.selectedIndex = typeIndex[i] ?? 0;
      const notes = document.getElementById('f-notes');
      const title = card.querySelector('h3 [lang="' + document.documentElement.lang + '"]');
      if (notes && title && !notes.value) notes.value = (document.documentElement.lang === 'ar' ? 'مهتم بخدمة: ' : 'Interested in: ') + title.textContent.trim();
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      const fc = document.querySelector('.form-card');
      setTimeout(() => { fc.classList.remove('pulse'); void fc.offsetWidth; fc.classList.add('pulse'); document.getElementById('f-name').focus({ preventScroll: true }); }, 700);
    };
    card.addEventListener('click', go);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
})();
