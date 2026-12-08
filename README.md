# FormaView

Penampil JSON, JSON Lines (NDJSON), Markdown, CSV, TSV, dan flowchart (Mermaid) dalam satu ekstensi Manifest V3. JSON dan Markdown memakai renderer [JSONView](https://github.com/bhollis/jsonview) dan [Markdown Viewer](https://github.com/simov/markdown-viewer). Target: Chrome/Chromium, Edge, dan Brave versi modern. Semua pemrosesan dokumen berlangsung lokal, tanpa backend.

## Tampilan
Tangkapan layar diambil dari Chromium dengan ekstensi yang dimuat dari `dist/`, memakai tema gelap (Dark) yang dipilih di Settings FormaView → General → Theme.

| ![JSON](docs/json.png) | ![Markdown dengan diagram Mermaid](docs/markdown-mermaid.png) |
| --- | --- |
| JSON: klik untuk collapse/expand; angka besar dipertahankan persis. | Markdown: blok Mermaid di dalamnya dirender otomatis tanpa mengaktifkan opsi Mermaid. |
| ![CSV/TSV](docs/csv.png) | ![Flowchart](docs/flowchart.png) |
| CSV/TSV dari file lokal: delimiter dan baris header dapat diatur. | File `.mmd`/`.mermaid` mandiri dirender menjadi SVG; tombol **Raw** menampilkan sumber. |
| ![NDJSON/JSON Lines](docs/ndjson.png) | |
| NDJSON: satu record JSON per baris dirender seperti dokumen JSON; baris rusak ditandai per baris tanpa menggagalkan record lain. | |

## Daftar isi

- [Tampilan](#tampilan)
- [Fitur](#fitur)
- [Build dan pasang](#build-dan-pasang)
- [Penggunaan](#penggunaan)
- [Izin dan keamanan](#izin-dan-keamanan)
- [Troubleshooting](#troubleshooting)
- [Pengembangan](#pengembangan)
- [Atribusi](#atribusi)

## Fitur

| Format | Membuka | Kemampuan |
| --- | --- | --- |
| JSON | URL `application/json` / `application/*+json`, file `.json` | Collapse/expand, salin tanpa pembulatan angka, pencarian teks, tema dan ukuran font |
| NDJSON/JSONL | File atau URL `.ndjson`/`.jsonl` | Satu record JSON per baris dirender seperti dokumen JSON (collapse/expand, angka besar dipertahankan); baris rusak ditandai dengan nomor baris tanpa menggagalkan record lain; tombol **Raw** menampilkan sumber |
| Markdown | File `.md`/`.markdown`; URL remote setelah origin ditambahkan di **Site Access** | ToC, source view, syntax highlighting, MathJax, autoreload lokal/localhost; blok Mermaid di dalamnya dirender otomatis; tema dokumen berpasangan (github ↔ github-dark, water ↔ water-dark) mengikuti Theme master |
| CSV/TSV | URL `.csv`/`.tsv`; file lokal via **Open CSV/TSV** pada popup | Tabel interaktif: pilih delimiter dan baris header, lihat tabel atau sumber teks; mengikuti tema System/Light/Dark |
| Flowchart | File atau URL `.mmd`/`.mermaid` | Diagram Mermaid menjadi SVG lokal (`securityLevel: strict`) mengikuti tema System/Light/Dark, tombol **Raw**, sintaks salah menampilkan sumber asli |

## Build dan pasang

Prasyarat: Node.js 22+, npm, dan `unzip`.

```sh
npm ci
npm run check
npm run build
npm test
```

1. Buka `chrome://extensions` (Edge: `edge://extensions`).
2. Aktifkan **Developer mode**.
3. Pilih **Load unpacked**, lalu direktori `dist/` pada proyek ini.
4. Untuk file lokal, buka Details ekstensi dan aktifkan **Allow access to file URLs**.
5. Nonaktifkan ekstensi JSONView/Markdown Viewer lama agar tidak merender dokumen yang sama dua kali.

Build memakai snapshot sumber lokal dan bundle resmi Markdown Viewer yang checksum-nya diverifikasi. Tidak mengunduh kode saat ekstensi berjalan. `dist/` merupakan hasil build dan dibuat ulang oleh `npm run build`.

Versi paket/manifes saat ini **0.5.0**; ZIP rilis disiapkan dari `dist/` untuk setiap rilis (terbaru `dist/formaview-0.5.0.zip`, artefak build yang tidak dipublikasikan dari repo).

## Penggunaan

- **JSON:** buka URL dengan `Content-Type: application/json` atau `application/*+json`, atau file lokal `.json`. Objek/array dapat diklik untuk collapse/expand. Tombol **Raw**, **Collapse all**, **Expand all**, dan **Settings** tersedia di atas dokumen. JSON salah tetap menampilkan sumber dan pesan error. Angka besar dipertahankan oleh renderer JSONView.
- **NDJSON/JSON Lines:** buka file/URL `.ndjson` atau `.jsonl`. Setiap baris berisi satu nilai JSON yang dirender terpisah dengan nomor barisnya; baris kosong dilewati, baris tidak valid ditandai `Line N — invalid JSON` beserta isi barisnya sementara record lain tetap tampil. Tombol **Raw** menampilkan sumber asli. Dokumen sangat besar menampilkan hingga 5000 baris pertama (jumlah record/error tetap dihitung untuk seluruh dokumen).
- **Pengaturan JSON:** tombol **Settings** pada dokumen JSON atau **JSON Settings** pada popup membuka tab JSON di halaman pengaturan gabungan. Pilih ukuran font 10–32 px, collapse awal, dan tanda kutip nama properti. Klik **Save JSON settings**, lalu reload dokumen JSON; **Reset JSON settings** mereset preferensi JSON dan tema ke System (pasangan tema dokumen Markdown seperti github/github-dark ikut menyesuaikan).
- **Salin dan pencarian JSON:** salin dokumen asli tanpa pembulatan angka, pilih properti untuk menyalin nilai/path, dan cari teks dengan navigasi hasil. Hasil dalam objek ter-collapse dibuka agar terlihat.
- **CSV/TSV:** URL CSV/TSV ditampilkan sebagai tabel. Pilih delimiter dan apakah baris pertama merupakan header; lihat tabel atau sumber teks. Field berkutip, newline dalam field, dan kutip ganda didukung. Input rusak menampilkan error tanpa membuang sumber; sel tidak dieksekusi sebagai HTML atau formula. Untuk file lokal gunakan **Open CSV/TSV** pada popup atau kartu CSV/TSV di General: Chrome mengunduh URL `file:` CSV sebelum content script berjalan. File pilihan diproses lokal, tidak diunggah.
- **Flowchart/Mermaid:** buka file `.mmd`/`.mermaid` lokal atau URL — diagram (flowchart, sequence, class, state, dan jenis Mermaid lain) dirender lokal menjadi SVG dengan tombol **Raw** untuk sumber aslinya. Blok ` ```mermaid ` di dalam Markdown juga ikut dirender otomatis, termasuk pada file lokal seperti README, tanpa perlu mengaktifkan opsi Mermaid Markdown terlebih dahulu (halaman tanpa fence Mermaid tidak memuat bundle Mermaid). Label dirender aman (`securityLevel: strict`): HTML dan skrip di dalam label tidak dijalankan. Sintaks salah menampilkan pesan error beserta sumber asli. File mandiri ini tidak ikut autoreload Markdown; reload halaman setelah mengubah file.
- **Markdown lokal:** buka file `.md`/`.markdown` setelah izin file diaktifkan.
- **Markdown remote:** klik ikon ekstensi → **Settings** → **Site Access**, tambahkan origin, kemudian reload dokumen. Default-nya hanya Markdown lokal yang aktif. Deteksi header dan pola path mengikuti pengaturan upstream.
- **Tema, source view Markdown, compiler, syntax highlighting, ToC, Mermaid, MathJax, dan autoreload:** gunakan bagian Markdown pada popup/Settings FormaView. Autoreload dibatasi ke file lokal/localhost seperti upstream; konten Markdown disanitasi sebelum dimasukkan sebagai HTML.
- Halaman HTML, JSON yang kebetulan memiliki akhiran `.md`, dan teks biasa tanpa pola Markdown tidak diambil alih oleh renderer Markdown.
- **Settings FormaView:** General menampilkan format, panduan izin, dan **Theme** (System/Light/Dark) yang berlaku untuk JSON, NDJSON, CSV/TSV, flowchart, popup, dan halaman pengaturan ini; pilihan tema di tab JSON dan opsi **Popup & Options Page** di tab Markdown tersinkron dengannya. Tema dokumen Markdown berpasangan (github ↔ github-dark, water ↔ water-dark) ikut berganti terang/gelap mengikuti Theme; tema tanpa pasangan dan tema khusus tetap dipilih di bagian Markdown. JSON menyimpan preferensi JSON selain tema; Markdown mempertahankan opsi renderer; Site Access mengatur aktivasi Markdown per origin. Pengaturan pengguna lama dipertahankan; bila tema JSON dan tema UI lama berbeda, tema UI dipakai sebagai nilai awal. Semua penampil memakai satu palet gelap yang sama (latar `#0d1117`, permukaan `#161b22`), termasuk kontrol upstream Markdown (input teks, switch, tombol, dan select) yang mengikuti palet tersebut di halaman pengaturan dan popup.

## Izin dan keamanan

- `webRequest`: mengenali tipe respons JSON tanpa mengubah isi request/response; juga membatasi autoreload Markdown remote.
- `declarativeNetRequestWithHostAccess` (Chromium 128+): hanya respons main-frame CSV/TSV, file `.mmd`/`.mermaid`, dan file `.ndjson`/`.jsonl` diubah menjadi teks biasa dan header download dilepas agar Chrome dapat menampilkan tabel/diagram/record, bukan mengunduhnya. Isi respons tidak diubah; HTML/JSON tidak dicocokkan aturan ini.
- `storage`: pengaturan JSON dan Markdown tersinkronisasi secara terpisah, serta catatan deteksi JSON sementara.
- `scripting`: memasukkan renderer Markdown, flowchart, dan NDJSON pada dokumen yang sesuai.
- `<all_urls>`: JSONView perlu membaca tipe respons dan merender JSON pada semua origin. Karena izin ini wajib untuk JSON, daftar **Site Access** Markdown mengatur aktivasi renderer Markdown, bukan pembatas izin host keseluruhan ekstensi. Pembatasan akses situs di Details browser tetap dihormati.
- HTML dari Markdown melewati DOMPurify; script, event handler, iframe, form, style inline, dan URL berbahaya dihapus. Gambar/link remote di dokumen tetap bisa mengakses server asalnya. Tidak ada backend atau analitik tambahan.

## Troubleshooting

- **File lokal JSON/Markdown/flowchart/NDJSON tampil sebagai teks biasa:** aktifkan **Allow access to file URLs** pada Details ekstensi di `chrome://extensions`, lalu reload dokumen.
- **CSV/TSV lokal tidak terbuka langsung:** Chrome mengunduh URL `file:` CSV sebelum ekstensi berjalan. Gunakan **Open CSV/TSV** pada popup atau kartu CSV/TSV di General; file pilihan diproses lokal dan tidak diunggah.
- **Markdown remote tidak berubah:** tambahkan origin situs di **Settings → Site Access**, lalu reload dokumen. Default-nya hanya Markdown lokal yang aktif.
- **Dokumen terender dua kali:** nonaktifkan ekstensi JSONView/Markdown Viewer lama; FormaView sudah memuat kedua renderer upstream.
- **Diagram tidak berubah setelah file `.mmd` diubah:** file flowchart mandiri tidak ikut autoreload Markdown; reload halaman secara manual. Autoreload hanya berlaku untuk Markdown lokal/localhost bila diaktifkan.
- **Markdown lokal belum ter-render pada pemuatan pertama:** reload halaman sekali.
- **CSV/flowchart/NDJSON remote terunduh, bukan tampil:** aturan `declarativeNetRequestWithHostAccess` membutuhkan Chromium 128+; perbarui browser.
- **Tema tidak berubah pada dokumen yang sudah terbuka:** reload dokumen JSON/NDJSON/CSV/flowchart; tema dibaca saat dokumen dimuat. Dokumen Markdown yang terbuka langsung ikut berganti bila tema dokumennya berpasangan (github ↔ github-dark, water ↔ water-dark).

## Pengembangan

- `src/`: adaptor background, injeksi berurutan, sanitasi, toolbar JSON, dan penampil CSV/TSV, flowchart, serta NDJSON.
- `scripts/build.mjs`: membuat satu manifest dan satu direktori ekstensi.
- `vendor/`: snapshot dua repositori dan arsip bundle resmi.
- `tests/smoke.mjs`: browser smoke terisolasi dengan server fixture lokal; proses browser/server selalu ditutup.
- `AGENTS.md`, `TODO.md`: aturan dan daftar pekerjaan, dibuat sebelum implementasi.

`npm test` memakai Chromium bawaan Playwright dan profil sementara dalam proyek. Jika browser belum tersedia: `npx playwright install chromium`. Test memakai headless Chromium agar tidak menyentuh profil pengguna.

`node tests/optional.mjs` menjalankan pemeriksaan tambahan untuk file lokal (JSON, Markdown, flowchart `.mmd`, NDJSON `.ndjson`, pemilih file CSV/TSV) dan autoreload Markdown lokal.

Firefox/Safari tidak ditargetkan oleh manifest build ini. Build Firefox memerlukan adaptor manifest/background tersendiri, bukan mengganti nama file manifest Chromium.

## Atribusi

Kedua proyek asli berlisensi MIT. Revisi, checksum, penulis, dan lisensi: [THIRD_PARTY.md](THIRD_PARTY.md). Produk ini bukan rilis resmi kedua upstream.
