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
- [ ] Evaluasi YAML: tampilan terstruktur, pesan kesalahan yang jelas, dan parsing aman tanpa tag eksekusi atau ekspansi alias tak terbatas.
- [ ] Evaluasi XML: syntax highlighting dan collapse/expand tanpa mengambil alih HTML/SVG, tanpa memuat entitas atau resource eksternal.
- [ ] Evaluasi JSON Lines/NDJSON: tampilkan record per baris dan kesalahan per record tanpa menggagalkan seluruh dokumen.

### Prioritas 3 — Kenyamanan dan distribusi (saran)
- [ ] Tambahkan ekspor/impor pengaturan dengan validasi isi dan versi; impor tidak boleh menambah izin browser secara diam-diam.
- [ ] Tambahkan pintasan keyboard untuk pencarian, Raw/Formatted, dan collapse/expand tanpa mengganggu input teks.
- [ ] Tambahkan bahasa Indonesia dan Inggris pada antarmuka FormaView.
- [ ] Siapkan paket ZIP rilis dan petunjuk pembaruan; evaluasi publikasi Chrome Web Store setelah nama, ikon, izin, dan kebijakan privasi siap.

### Kualitas sebelum rilis berikutnya
- [ ] Uji autoreload pada localhost; pengujian sebelumnya baru membuktikan autoreload file lokal.
- [ ] Uji navigasi keyboard, fokus, label pembaca layar, kontras, dan Settings pada jendela sempit.
- [ ] Ukur renderer dengan fixture kecil yang mewakili dokumen besar/bersarang; tetapkan batas aman dan pesan yang jelas sebelum optimasi lebih jauh.
- [ ] Uji setiap format baru terhadap MIME/path yang ambigu, input rusak, dan konten berbahaya; pertahankan JSON presisi besar dan sanitasi Markdown.

Urutan yang disarankan: identitas FormaView → rapikan Settings/popup → salin dan pencarian JSON → pilih satu format baru, mulai dari CSV/TSV. Hindari menambah semua parser sekaligus. Backend, akun, cloud sync, dan AI tidak dibutuhkan untuk fungsi penampil lokal saat ini.

Hasil flowchart/Mermaid (2026-12-08): `npm run check` dan `npm run build` lulus; `npm test` lulus termasuk smoke `.mmd` (render SVG, toggle Raw, diagram sequence `.mermaid`, normalisasi header download `application/octet-stream`) dan `.mmd` rusak (error + sumber asli dipertahankan); `node tests/optional.mjs` lulus termasuk file lokal `.mmd` tanpa pengaturan Mermaid Markdown. Bukti tampilan: `dist/flowchart-smoke.png`. Versi paket/manifes naik ke 0.3.0. Blok ` ```mermaid ` di dalam Markdown kini juga dirender otomatis tanpa setting Mermaid Markdown (flag per-tab dari probe background, preferensi tersimpan tidak diubah; terverifikasi di smoke `diagram.md`, optional `local.md`, dan probe file README OP-Locker asli). Muatan pertama Markdown lokal di profil baru kadang perlu satu reload (flake lama, teramati juga sebelum perubahan ini).
