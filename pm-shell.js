/* Protech Monitoring — kerangka bersama: menu samping, header, filter global.
   Setiap halaman cukup memuat pm-style.css, pm-api.js, pm-shell.js dan menulis:
   <body data-page="kinerja" data-title="Kinerja" data-crumb="Resmi · data admin" data-src="resmi" data-filters="unit,periode,sudut">
     <main class="pm-main" id="pm-main"> … isi halaman … </main>
   Menu, header, filter, dan layar PIN dibuat otomatis di sini. */
(function () {
  /* ---- daftar menu: ubah di sini, semua halaman ikut ---- */
  var MENU = [
    { id: 'beranda', label: 'Beranda', ico: 'B', href: 'index.html' },
    { sec: 'Live · data operator' },
    { id: 'prd', label: 'Production Report', ico: 'P', href: 'https://protech-01.github.io/Kalender-Kerja-PRD/' },
    { id: 'quality', label: 'Quality inline', ico: 'Q', href: 'quality-inline.html' },
    { id: 'kalender', label: 'Kalender Kerja', ico: 'K', href: 'https://protech-01.github.io/Kalender-Kerja-PRD/kalender' },
    { sec: 'Resmi · data admin' },
    { id: 'kinerja', label: 'Kinerja', ico: 'KP', href: 'kinerja.html' },
    { id: 'reject', label: 'Reject & Downtime', ico: 'R', href: 'segera.html#reject', soon: true },
    { id: 'oee', label: 'OEE & Reliability', ico: 'O', href: 'segera.html#oee', soon: true },
    { id: 'sparepart', label: 'Spare part & biaya', ico: 'S', href: 'segera.html#sparepart', soon: true },
    { id: 'mps', label: 'Rencana produksi', ico: 'M', href: 'segera.html#mps', soon: true },
    { sec: 'Orang' },
    { id: 'operator', label: 'Kinerja operator', ico: 'U', href: 'segera.html#operator', soon: true },
    { id: 'leader', label: 'KPI leader', ico: 'L', href: 'segera.html#leader', soon: true },
    { id: 'workload', label: 'Work load', ico: 'W', href: 'segera.html#workload', soon: true },
    { sec: 'Sistem' },
    { id: 'status', label: 'Status data', ico: 'D', href: 'segera.html#status', soon: true }
  ];
  var UNITS = ['Pabrik', 'B2B', 'Agri', 'Geoprotec', 'Geoprocel', 'Geowoven', 'Recycle'];
  var PERIODS = [['minggu', 'Minggu'], ['bulan', 'Bulan'], ['kuartal', 'Kuartal'], ['semester', 'Semester'], ['tahun', 'Tahun'], ['ytd', 'YTD']];
  var VIEWS = [['semua', 'Semua'], ['produksi', 'Produksi'], ['teknik', 'Teknik']];

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---- filter global: tersimpan di perangkat, ikut terbawa antarhalaman ---- */
  var F = { unit: 'Pabrik', periode: 'bulan', sudut: 'semua' };
  try { Object.assign(F, JSON.parse(ls('pm_filter') || '{}')); } catch (e) {}
  window.PMF = F;
  function setF(k, v) {
    F[k] = v; ls('pm_filter', JSON.stringify(F));
    document.dispatchEvent(new CustomEvent('pm-filter', { detail: Object.assign({}, F) }));
  }

  function build() {
    var b = document.body, page = b.dataset.page || '', main = document.getElementById('pm-main');
    var app = document.createElement('div'); app.className = 'pm-app';
    if (ls('pm_nav_mini') === '1') app.classList.add('mini');

    /* menu samping */
    var nav = '<nav class="pm-nav" aria-label="Menu portal"><div class="pm-brand"><span class="pm-logo" aria-hidden="true">PM</span><b>Protech Monitoring</b></div>';
    MENU.forEach(function (m) {
      if (m.sec) { nav += '<div class="pm-sec">' + esc(m.sec) + '</div><div class="pm-secline" aria-hidden="true"></div>'; return; }
      var ext = /^https?:/.test(m.href);
      nav += '<a class="pm-item" href="' + m.href + '"' + (m.id === page ? ' aria-current="page"' : '') + ' title="' + esc(m.label) + '"' + (ext ? ' rel="noopener"' : '') + '>' +
        '<span class="pm-ico" aria-hidden="true">' + m.ico + '</span><span class="pm-label">' + esc(m.label) + '</span>' + (m.soon ? '<span class="pm-soon" title="Segera">segera</span>' : '') + '</a>';
    });
    nav += '<div class="pm-navfoot"><button type="button" class="pm-navbtn pm-collapse" aria-label="Sembunyikan atau tampilkan menu"><span class="pm-ico" aria-hidden="true">&laquo;</span><span class="pm-label">Sembunyikan menu</span></button>' +
      '<button type="button" class="pm-navbtn pm-logout"><span class="pm-ico" aria-hidden="true">x</span><span class="pm-label">Keluar (hapus PIN)</span></button></div></nav><div class="pm-scrim"></div>';

    /* header */
    var fl = (b.dataset.filters || '').split(',').filter(Boolean), fh = '';
    if (fl.indexOf('unit') >= 0) fh += '<select class="pm-select" data-f="unit" aria-label="Unit">' + UNITS.map(function (u) { return '<option' + (u === F.unit ? ' selected' : '') + '>' + u + '</option>'; }).join('') + '</select>';
    if (fl.indexOf('periode') >= 0) fh += '<div class="pm-seg" role="group" aria-label="Periode">' + PERIODS.map(function (p) { return '<button type="button" data-f="periode" data-v="' + p[0] + '" aria-pressed="' + (p[0] === F.periode) + '">' + p[1] + '</button>'; }).join('') + '</div>';
    if (fl.indexOf('sudut') >= 0) fh += '<div class="pm-seg" role="group" aria-label="Sudut pandang">' + VIEWS.map(function (p) { return '<button type="button" data-f="sudut" data-v="' + p[0] + '" aria-pressed="' + (p[0] === F.sudut) + '">' + p[1] + '</button>'; }).join('') + '</div>';
    var src = b.dataset.src === 'live' ? '<span class="pm-src live" id="pm-src">Live · data operator</span>' : b.dataset.src === 'resmi' ? '<span class="pm-src" id="pm-src">Resmi · data admin (final H+2)</span>' : '';
    var top = '<header class="pm-top"><div class="pm-top-l"><button type="button" class="pm-burger" aria-label="Menu">&#9776;</button><div><div class="pm-crumb">' + esc(b.dataset.crumb || 'Protech Monitoring') + '</div><h1 class="pm-title">' + esc(b.dataset.title || document.title) + '</h1></div></div>' +
      '<div class="pm-filters">' + fh + src + '</div></header>';

    app.innerHTML = nav + '<div class="pm-body">' + top + '</div>';
    var body = app.querySelector('.pm-body');
    if (main) body.appendChild(main);
    b.insertBefore(app, b.firstChild);

    /* perilaku menu */
    var phone = function () { return window.matchMedia('(max-width:760px)').matches; };
    app.querySelector('.pm-burger').onclick = function () {
      if (phone()) app.classList.toggle('open');
      else { app.classList.toggle('mini'); ls('pm_nav_mini', app.classList.contains('mini') ? '1' : '0'); }
    };
    app.querySelector('.pm-collapse').onclick = function () { app.classList.toggle('mini'); ls('pm_nav_mini', app.classList.contains('mini') ? '1' : '0'); };
    app.querySelector('.pm-scrim').onclick = function () { app.classList.remove('open'); };
    app.querySelector('.pm-logout').onclick = function () { if (window.PM) PM.keluar(); };

    /* filter */
    app.querySelectorAll('[data-f]').forEach(function (el) {
      if (el.tagName === 'SELECT') el.onchange = function () { setF('unit', el.value); };
      else el.onclick = function () {
        var k = el.dataset.f;
        app.querySelectorAll('[data-f="' + k + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === el)); });
        setF(k, el.dataset.v);
      };
    });
  }

  /* ubah teks label sumber data (mis. "Resmi · data admin s/d 06 Des · 2 hari belum final") */
  window.PMShell = { setSource: function (t) { var e = document.getElementById('pm-src'); if (e) e.textContent = t; }, menu: MENU };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
