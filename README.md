# Protech Monitoring

Portal dashboard Produksi & Engineering (PROTECH), dibuka di https://protech-01.github.io/Protech-Monitoring/

- Data diambil dari Google Sheets lewat Apps Script "Protech Monitoring API" (hanya baca, wajib PIN).
- Repo ini Public: tidak ada data produksi yang disimpan di sini, hanya halaman tampilan.
- Dashboard lama di claude.ai tidak diubah; portal ini dibangun terpisah.

## File

| File | Isi |
| --- | --- |
| `pm-style.css` | Template bersama: warna, font, menu samping, kartu, tabel |
| `pm-shell.js` | Kerangka bersama: menu samping (bisa disembunyikan, tersembunyi di HP), header, filter Unit/Periode/Sudut pandang |
| `pm-api.js` | Penghubung ke Apps Script + layar PIN |
| `index.html` | Beranda portal |
| `kinerja.html` | Kinerja: 7 KPI resmi, scorecard unit, Top 5 jenis reject, tindakan (menunggu server KPI) |
| `quality-inline.html` | Quality inline Agri & Geoprotec |
| `segera.html` | Halaman yang belum dibangun: isi, sumber data, jadwal |
| `quality.html` | Simulasi awal ringkasan Quality Agri |

Menu, daftar unit dan pilihan periode diatur di `pm-shell.js`; tampilan di `pm-style.css`.
