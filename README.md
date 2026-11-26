# Rumah Tangga — Anggaran Keluarga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/memelljk/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/memelljk/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Situs anggaran rumah tangga untuk keluarga Indonesia: catat pemasukan dan
pengeluaran, atur anggaran tiap kategori, kejar tujuan tabungan, dan baca
laporan bulanan — semua berjalan di peramban, tanpa akun dan tanpa jaringan.

Lihat kompetisinya di
[make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## Isi situs

- **Dashboard** — ringkasan bulan ini (pemasukan, pengeluaran, sisa), donat
  pengeluaran per kategori, progres anggaran, tujuan tabungan, transaksi
  terbaru, dan tren 7 bulan.
- **Transaksi** — tambah, ubah, dan hapus transaksi (tanggal, kategori,
  jumlah Rupiah, catatan, pemasukan/pengeluaran), lengkap dengan cari dan
  filter kategori.
- **Anggaran** — atur batas bulanan tiap kategori; peringatan bila pemakaian
  melewati 80% atau melebihi batas.
- **Tujuan** — dana darurat, liburan keluarga, renovasi dapur; tambah dana
  dan buat tujuan baru.
- **Laporan** — perbandingan dengan bulan lalu, grafik batang per kategori,
  dan pengeluaran terbesar.

Data contoh keluarga empat orang (November 2026) sudah terisi dan konsisten
antar halaman. Semua perubahan tersimpan di `localStorage` peramban; tombol
“Muat ulang contoh” mengembalikan data awal.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Situsnya berkas statis di `app/` — tanpa build step, tanpa dependensi, tanpa
permintaan jaringan. `main.ts` menyerahkan `app/` dan `screenshots/` ke
`/output` beserta `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur sumber

| Berkas | Tugas |
| --- | --- |
| `app/index.html` | Kerangka halaman, navigasi, pemilih bulan |
| `app/style.css` | Seluruh gaya situs |
| `app/data.js` | Data contoh, kategori, anggaran, tujuan |
| `app/state.js` | Keadaan, penyimpanan, dan hitungan ringkasan |
| `app/format.js` | Format Rupiah, tanggal, dan nama bulan |
| `app/charts.js` | Grafik SVG: donat, garis tren, batang |
| `app/views.js` | Tampilan kelima halaman |
| `app/main.js` | Perute hash dan pengikat acara |

## Lisensi

MIT — lihat `LICENSE`.
