# FormaView — TODO

## Persiapan
- [x] Baca deskripsi dan arsitektur awal kedua repositori sumber.
- [x] Buat AGENTS.md sebelum implementasi.
- [x] Buat TODO.md sebelum implementasi.
- [x] Ambil snapshot sumber dan catat revisi serta lisensi masing-masing.
- [x] Periksa manifest, build, deteksi dokumen, dan pengaturan kedua sumber sebelum menentukan integrasi.

## Implementasi
- [x] Gabungkan kedua renderer dalam satu ekstensi Manifest V3 tanpa konflik penanganan dokumen.
- [x] Pertahankan tampilan JSON berwarna dengan expand/collapse dan tampilan sumber.
- [x] Pertahankan rendering Markdown dan pengaturan akses origin dari Markdown Viewer.
- [x] Sediakan satu build yang dapat diulang dan satu direktori ekstensi siap load unpacked.
- [x] Tulis README instalasi, penggunaan, izin, batasan, dan atribusi sumber.

## Verifikasi
- [x] Jalankan pemeriksaan kode dan build yang relevan.
- [x] Uji JSON valid, JSON tidak valid, Markdown, teks biasa, dan pengaturan melalui browser dengan ekstensi dimuat.
- [x] Catat hasil pemeriksaan yang benar-benar dijalankan dan lokasi hasil build.

Hasil: `npm run check` dan `npm run build` lulus. `npm test`: 24 assertion formatter upstream lulus; smoke Chromium lulus untuk JSON, presisi angka besar, collapse/expand, sumber mentah, JSON salah, MIME +json, origin Markdown default/nonaktif dan penambahan via UI, Markdown/tabel/kode, sanitasi HTML berbahaya, tema/sumber Markdown via popup, teks/HTML tidak diubah, konflik path .md dengan MIME JSON, dan tombol Settings. Tidak ada console error service worker yang tertangkap selama smoke. Browser serta server smoke ditutup otomatis.

Hasil ekstensi: `dist/`. Bukti visual: `dist/markdown-smoke.png`. File lokal, Mermaid, MathJax, dan autoreload file lokal sudah lulus `node tests/optional.mjs`. Firefox tidak ditargetkan build ini.

## Pengaturan gabungan
- [x] Tambahkan tab JSON dan pintu masuk popup tanpa mengganti pengaturan Markdown.
- [x] Simpan tema, ukuran font, collapse awal, dan tanda kutip properti JSON secara terpisah; sediakan reset JSON.
- [x] Uji persistensi dan dampak pengaturan JSON melalui browser.

Pengaturan JSON: `npm run check`, `npm run build`, `npm test` (24 uji formatter dan smoke pengaturan JSON/Markdown), serta `node tests/optional.mjs` lulus. Browser menguji tema System/Light/Dark, ukuran font, collapse awal, tanda kutip, persistensi setelah reload, reset JSON tanpa mengubah preferensi Markdown, dan tautan popup. Bukti tampilan: `dist/json-settings-smoke.png` dan `dist/json-dark-smoke.png`.

## Roadmap FormaView

Nama produk: **FormaView**. Direktori proyek: `formaview/`. Fitur bertanda selesai sudah diimplementasikan; pemeriksaan rilis dijalankan melalui skrip proyek.

### Berikutnya
- [x] Uji kualitas sebelum rilis: autoreload pada localhost, aksesibilitas (navigasi keyboard, fokus, kontras palet gelap baru, Settings pada jendela sempit), fixture besar/bersarang, serta format ambigu/rusak untuk JSON, CSV/TSV, dan flowchart.
- [x] Naikkan versi paket/manifes ke 0.4.0 — tema terpusat, penyelarasan palet gelap, kontrol gelap, dan galeri gelap masuk rilis ini — lalu siapkan paket ZIP rilis (`dist/formaview-0.4.0.zip`, tanpa artefak smoke) beserta petunjuk pembaruan.
- [x] Putuskan satu format untuk dievaluasi/diimplementasikan berikutnya: **NDJSON** — parsing per baris memakai ketelitian JSON yang sudah ada, tanpa dependensi baru; YAML membutuhkan parser baru plus risiko alias/tag, XML rawan entitas/resource eksternal dan tabrakan dengan HTML.
- [x] Implementasikan penampil NDJSON: satu record JSON per baris, error ditandai per baris tanpa menggagalkan dokumen, angka besar dipertahankan; deteksi lewat ekstensi `.ndjson`/`.jsonl` dan MIME terkait tanpa mengambil alih JSON biasa.
- [ ] Bila dipilih setelahnya: kontrol aktif/nonaktif penampil per situs, ekspor/impor pengaturan, pintasan keyboard, dan bahasa Indonesia/Inggris pada antarmuka FormaView.

### Prioritas 1 — Identitas dan pengalaman dasar
- [x] Ganti nama produk menjadi FormaView pada manifest, judul halaman, popup, Settings, dan README; pertahankan atribusi JSONView/Markdown Viewer.
- [x] Buat ikon FormaView yang mudah dibedakan pada ukuran toolbar Chrome.
- [x] Rapikan popup dan Settings menjadi antarmuka FormaView: General, JSON, Markdown, dan Site Access; pertahankan preferensi pengguna yang sudah tersimpan.
- [x] Tambahkan tombol salin seluruh JSON serta salin nilai/path properti, dengan pemberitahuan berhasil atau gagal.
- [x] Tambahkan pencarian teks pada JSON dengan penanda hasil dan navigasi sebelumnya/berikutnya, termasuk hasil di dalam objek yang ter-collapse.
- [ ] Tambahkan kontrol aktif/nonaktif penampil per situs dengan penjelasan bahwa kontrol ini berbeda dari izin host Chrome.

### Prioritas 2 — Dukungan format baru (saran, perlu dipilih sebelum implementasi)
- [x] Tambahkan penampil CSV/TSV: tabel, header, field berkutip dengan delimiter/newline, pilihan delimiter, sumber asli dan error; jangan mengambil alih HTML atau JSON.
- [x] Tambahkan penampil flowchart/Mermaid mandiri (`.mmd`/`.mermaid`): render SVG lokal mengikuti tema sistem, toggle Raw, error mempertahankan sumber, dan normalisasi header unduhan remote; tanpa menambah izin baru.
- [x] Pusatkan tema System/Light/Dark di tab General: tersinkron antara preferensi JSON dan tema UI Markdown (popup/halaman pengaturan), diikuti penampil CSV/TSV, flowchart, dan NDJSON; perbaiki warna popup saat tema gelap; tema dokumen Markdown berpasangan (github ↔ github-dark, water ↔ water-dark) mengikuti Theme master, tema tanpa pasangan/custom tetap dipilih terpisah.
- [ ] Evaluasi YAML: tampilan terstruktur, pesan kesalahan yang jelas, dan parsing aman tanpa tag eksekusi atau ekspansi alias tak terbatas.
- [ ] Evaluasi XML: syntax highlighting dan collapse/expand tanpa mengambil alih HTML/SVG, tanpa memuat entitas atau resource eksternal.
- [x] Evaluasi JSON Lines/NDJSON: tampilkan record per baris dan kesalahan per record tanpa menggagalkan seluruh dokumen. (Diimplementasikan — lihat Hasil NDJSON di bawah.)

### Prioritas 3 — Kenyamanan dan distribusi (saran)
- [ ] Tambahkan ekspor/impor pengaturan dengan validasi isi dan versi; impor tidak boleh menambah izin browser secara diam-diam.
- [ ] Tambahkan pintasan keyboard untuk pencarian, Raw/Formatted, dan collapse/expand tanpa mengganggu input teks.
- [ ] Tambahkan bahasa Indonesia dan Inggris pada antarmuka FormaView.
- [ ] Tulis petunjuk pembaruan untuk pemakai ZIP rilis (ZIP per rilis sudah disiapkan dari `dist/`, terbaru 0.5.0, artefak build); evaluasi publikasi Chrome Web Store setelah nama, ikon, izin, dan kebijakan privasi siap.

### Kualitas sebelum rilis berikutnya
- [x] Uji autoreload pada localhost; pengujian sebelumnya baru membuktikan autoreload file lokal. (Terbukti lewat polling konten upstream pada `http://127.0.0.1`.)
- [ ] Uji label pembaca layar secara menyeluruh. (Navigasi keyboard, fokus terlihat, kontras palet, dan Settings pada jendela sempit 360px sudah terbukti pada probe kualitas pra-rilis 2026-12-08.)
- [ ] Tetapkan batas aman lanjutan untuk JSON/CSV sangat besar sebelum optimasi renderer lebih jauh. (Batas tampil NDJSON 5000 baris sudah ditetapkan; JSON 5000 item, CSV 5000 baris, dan NDJSON 6000 baris terukur pada probe masing-masing.)
- [x] Uji setiap format baru terhadap MIME/path yang ambigu, input rusak, dan konten berbahaya; pertahankan JSON presisi besar dan sanitasi Markdown.

Urutan yang disarankan: identitas FormaView → rapikan Settings/popup → salin dan pencarian JSON → pilih satu format baru, mulai dari CSV/TSV. Hindari menambah semua parser sekaligus. Backend, akun, cloud sync, dan AI tidak dibutuhkan untuk fungsi penampil lokal saat ini.

Hasil flowchart/Mermaid (2026-12-08): `npm run check` dan `npm run build` lulus; `npm test` lulus termasuk smoke `.mmd` (render SVG, toggle Raw, diagram sequence `.mermaid`, normalisasi header download `application/octet-stream`) dan `.mmd` rusak (error + sumber asli dipertahankan); `node tests/optional.mjs` lulus termasuk file lokal `.mmd` tanpa pengaturan Mermaid Markdown. Bukti tampilan: `dist/flowchart-smoke.png`. Versi paket/manifes naik ke 0.3.0. Blok ` ```mermaid ` di dalam Markdown kini juga dirender otomatis tanpa setting Mermaid Markdown (flag per-tab dari probe background, preferensi tersimpan tidak diubah; terverifikasi di smoke `diagram.md`, optional `local.md`, dan probe file README OP-Locker asli). Muatan pertama Markdown lokal di profil baru kadang perlu satu reload (flake lama, teramati juga sebelum perubahan ini).

Hasil tema terpusat (2026-12-08): `npm run check`, `npm run build`, `npm test`, dan `node tests/optional.mjs` lulus. Probe browser sekali pakai (dihapus setelah jalan) membuktikan: master Theme di General menyinkronkan select JSON dan UI Markdown, JSON/CSV/flowchart mengikuti tema terpilih di bawah OS terang/gelap, dan tautan popup FormaView kini berwarna gelap saat tema gelap. Tema dokumen Markdown tetap terpisah di bagian Markdown.

Koreksi tema dari screenshot pengguna (2026-12-08): filter `invert()` mode gelap upstream Markdown Viewer dinetralkan khusus halaman FormaView (`filter: none` pada `body.fv-settings`/`body.is-popup` gelap dan navbar) — sebelumnya filter itu membalik palet gelap FormaView sehingga judul/label tak terlihat dan kartu terang menyilaukan; `setBodyTheme` kini juga dipanggil saat init halaman pengaturan. Tema dokumen Markdown berpasangan (github ↔ github-dark, water ↔ water-dark) ikut Theme master; tema tanpa pasangan/custom tidak diubah. `npm run check`, `npm run build`, `npm test`, dan `node tests/optional.mjs` lulus; probe browser sekali pakai (dihapus) membuktikan computed `filter: none`, judul/label terang di atas latar gelap, kartu gelap, dokumen Markdown memakai `github-dark.css` dengan latar `rgb(13,17,23)`, dan popup tanpa filter dengan teks terang.

Penyelarasan palet gelap (2026-12-08): semua permukaan gelap kini satu keluarga GitHub-dark — latar `#0d1117`, permukaan `#161b22`, border `#30363d`, teks `#e6edf3`, muted `#8b949e`, aksen `#58a6ff`. JSON gelap kini memakai override (di `json-toolbar.js`, tanpa menyentuh CSS upstream) agar latar/teks/sintaks sekeluarga dengan Markdown `github-dark`; settings/popup/CSV/TSV/flowchart (termasuk variabel tema Mermaid) mengikuti token yang sama. Navbar pengaturan diperbaiki (`body.fv-settings .navbar` agar `filter: none` menang atas aturan upstream) dan `.m-select`/`.m-button` gelap diselaraskan. `npm run check`, `npm run build`, `npm test`, dan `node tests/optional.mjs` lulus; probe browser sekali pakai (dihapus) membuktikan computed `rgb(13,17,23)`/`rgb(22,27,34)`/`rgb(230,237,243)` konsisten di JSON, settings, dan CSV, navbar `filter: none`.

Koreksi teks kontrol upstream (2026-12-08): teks input asal/URL yang sebelumnya hitam (`rgba(0,0,0,0.87)`) di atas gelap kini terang di `src/settings.css` (selector `.mdc-text-field__input` agar menang atas MDC, placeholder muted, caret aksen), track switch diberi latar `#30363d` (sebelumnya transparan), knob switch aktif aksen, teks error terang, dan `color-scheme: dark` dipasang pada halaman pengaturan/popup gelap agar widget native ikut gelap. Probe browser sekali pakai (dihapus) membuktikan computed input `rgb(230,237,243)`, caret `#58a6ff`, track switch `rgb(48,54,61)`; `npm run check`, `npm test`, dan `node tests/optional.mjs` lulus setelah edit terakhir.

Hasil kualitas pra-rilis + versi 0.4.0 (2026-12-08): probe browser Chromium sekali pakai (dihapus) lulus 11/11 — autoreload localhost memperbarui heading tanpa navigasi; Settings 360px tanpa overflow horizontal (`scrollWidth` 360 = `innerWidth`); Tab menjangkau select dengan indikator fokus terlihat; JSON nested kedalaman 60 + 5000 item ter-render ±2,6 dtk (angka 30 digit utuh, collapse-all ±2 dtk); CSV 5000 baris ter-render penuh; flowchart 150 node menjadi SVG; HTML bernama `.json` tidak diambil alih; MIME JSON pada `.csv` dirender sebagai JSON; kutip CSV tak tertutup menampilkan sumber + `CSV/TSV error: Unclosed quoted field at end of document`; `.mmd` kosong menampilkan error tanpa SVG; HTML berisi teks flowchart tidak diubah. Kontras palet terhitung WCAG AA untuk teks normal pada semua pasangan utama (gelap: teks 16,02:1, muted 5,62–6,15:1, aksen 7,49:1; terang: teks 14,65:1). Versi paket/manifes naik ke 0.4.0 (`package.json` + `scripts/build.mjs`); `npm run check`, `npm run build`, `npm test` lulus sesudahnya. ZIP rilis `dist/formaview-0.4.0.zip` (2,4 MB, 538 file, manifes 0.4.0, terverifikasi `unzip -t`, tanpa `*-smoke.png`) disiapkan dari `dist/`; ZIP adalah artefak build (direktori `dist/` di-gitignore) dan belum dipublikasikan. Format berikutnya diputuskan: NDJSON.

Hasil NDJSON (2026-12-08): penampil NDJSON/JSONL terimplementasi sebagai format keempat — deteksi ekstensi `.ndjson`/`.jsonl` pada dokumen `text/plain` oleh probe background (sebelum Markdown), aturan DNR id 3 menormalkan unduhan, renderer `src/ndjson.js` memakai formatter JSONView upstream per record lewat jembatan `src/ndjson-format.js` (angka besar dipertahankan, collapse/expand per record), baris rusak ditandai `Line N — invalid JSON` tanpa menggagalkan record lain, baris kosong dilewati, tombol Raw menampilkan sumber, tema mengikuti Theme master (termasuk palet gelap GitHub-dark pada sintaks JSON), batas tampil 5000 baris pertama dengan total record/error tetap dihitung. `npm run check`, `npm run build`, `npm test` (termasuk smoke NDJSON remote, per-line error, `.jsonl`, normalisasi header download, `notes.txt` tak tersentuh), dan `node tests/optional.mjs` (file lokal `.ndjson`) lulus. Probe sekali pakai (dihapus) membuktikan dokumen 6000 baris ter-render ±7,4 dtk dengan status `6000 records · 0 errors · showing first 5000 of 6000 lines` dan tema gelap `rgb(13,17,23)`/`rgb(121,192,255)`. Versi paket/manifes naik ke 0.5.0; ZIP rilis `dist/formaview-0.5.0.zip` disiapkan dari `dist/` (artefak build, belum dipublikasikan).
