/* Protech Monitoring — penghubung halaman GitHub Pages ke Apps Script (dengan PIN).
   Dipakai semua halaman: <script src="pm-api.js"></script>
   Ganti API dengan URL /exec hasil Deploy Apps Script "Protech Monitoring API". */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbwdT2k9d3m6wWZBXu8sIam1e-bgZD7GsD-iHVcJWLtDbfHpVY2u0flNIV8CMA-qBtEx7A/exec';
  var KEY = 'pm_pin';
  var mem = '';

  function getPin() { try { return localStorage.getItem(KEY) || mem; } catch (e) { return mem; } }
  function setPin(v) { mem = v || ''; try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); } catch (e) {} }

  async function api(params) {
    if (API.indexOf('GANTI_') === 0) throw { code: 'config', message: 'URL Apps Script belum diisi di pm-api.js' };
    var q = Object.assign({}, params, { pin: getPin() });
    var url = API + '?' + new URLSearchParams(q).toString(), last;
    for (var i = 0; i < 3; i++) {
      try {
        var r = await fetch(url, { credentials: 'omit', redirect: 'follow', cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        var j = JSON.parse(await r.text());
        if (j && j.error) throw { code: /PIN/.test(j.error) ? 'pin' : 'tool_error', message: j.error };
        return j;
      } catch (e) {
        last = e;
        if (e && e.code) break;
        await new Promise(function (res) { setTimeout(res, 1200 * (i + 1)); });
      }
    }
    throw (last && last.code) ? last : { code: 'server_unavailable', message: String((last && last.message) || last) };
  }

  /* Layar PIN. Setelah PIN benar, fn dijalankan ulang. */
  function gate(fn, pesan) {
    var old = document.getElementById('pm-gate'); if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'pm-gate';
    el.innerHTML =
      '<style>#pm-gate{position:fixed;inset:0;z-index:9999;background:#0d0e10;display:flex;align-items:center;justify-content:center;padding:20px;font-family:Barlow,system-ui,sans-serif}' +
      '#pm-gate form{background:#fff;border-radius:12px;padding:24px;width:min(340px,100%);display:flex;flex-direction:column;gap:12px;color:#0f2747}' +
      '#pm-gate h2{margin:0;font-size:20px}#pm-gate p{margin:0;font-size:14px;color:#40536f}' +
      '#pm-gate input{font:inherit;font-size:22px;letter-spacing:.3em;text-align:center;padding:10px;border:1px solid #cfd8e5;border-radius:8px}' +
      '#pm-gate button{font:inherit;font-weight:600;padding:10px;border:0;border-radius:8px;background:#1a73e8;color:#fff;cursor:pointer}' +
      '#pm-gate button:disabled{opacity:.6}#pm-gate .e{color:#c62828;font-size:14px;min-height:1em}</style>' +
      '<form autocomplete="off"><h2>Protech Monitoring</h2><p>Masukkan PIN akses</p>' +
      '<input type="password" inputmode="numeric" aria-label="PIN" required>' +
      '<button type="submit">Masuk</button><div class="e" role="alert"></div></form>';
    document.body.appendChild(el);
    var f = el.querySelector('form'), inp = el.querySelector('input'), b = el.querySelector('button'), e = el.querySelector('.e');
    e.textContent = pesan || '';
    inp.focus();
    f.onsubmit = async function (ev) {
      ev.preventDefault();
      b.disabled = true; e.textContent = 'Memeriksa…';
      setPin(inp.value.trim());
      try { await api({ fn: 'ping' }); el.remove(); run(fn); }
      catch (err) { setPin(''); e.textContent = (err && err.message) || 'Gagal'; b.disabled = false; inp.select(); }
    };
  }

  /* Jalankan fn (fungsi async pemuat data). Bila PIN belum ada / salah, tampilkan layar PIN dulu. */
  async function run(fn) {
    if (!getPin()) return gate(fn);
    try { await fn(); }
    catch (err) {
      if (err && err.code === 'pin') { setPin(''); return gate(fn, err.message); }
      throw err;
    }
  }

  function keluar() { setPin(''); location.reload(); }

  /* Untuk halaman yang dipindah dari artifact claude.ai: ganti window.claude agar
     mcp.callTool('Google Sheets','get_values'|'get_spreadsheet',…) diteruskan ke Apps Script. */
  function pasangStubClaude() {
    var mcp = { callTool: async function (server, tool, args) {
      try {
        if (tool === 'get_values') return { payload: await api({ fn: 'getValues', id: args.spreadsheetId, range: args.range }) };
        if (tool === 'get_spreadsheet') return { payload: await api({ fn: 'getSheets', id: args.spreadsheetId }) };
      } catch (err) {
        if (err && err.code === 'pin') { setPin(''); gate(function () { location.reload(); }, err.message); }
        throw err;
      }
      throw { code: 'tool_error', message: 'tool tidak tersedia: ' + tool };
    } };
    window.claude = { use: function (name) {
      if (name === 'mcp') return Promise.resolve(mcp);
      if (name === 'user') return Promise.resolve({ isOwner: function () { return Promise.resolve(false); } });
      return Promise.resolve(null);
    } };
  }

  window.PM = { api: api, run: run, keluar: keluar, pasangStubClaude: pasangStubClaude };
})();
