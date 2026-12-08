# Protech Monitoring

Portal dashboard Produksi & Engineering (PROTECH), dibuka di https://protech-01.github.io/Protech-Monitoring/

- Data diambil dari Google Sheets lewat Apps Script "Protech Monitoring API" (hanya baca, wajib PIN).
- Repo ini Public: tidak ada data produksi yang disimpan di sini, hanya halaman tampilan.
- Dashboard lama di claude.ai tidak diubah; portal ini dibangun terpisah.

## File

| File | Isi |
| --- | --- |
| `index.html` | Portal (menu semua dashboard) |
| `pm-api.js` | Penghubung ke Apps Script + layar PIN, dipakai semua halaman |
| `quality.html` | Simulasi ringkasan Quality Agri |
