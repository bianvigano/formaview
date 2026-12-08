# Riwayat FormaView

## 2026-12-01 — Integrasi awal dan publikasi GitHub

### Penampil gabungan
- Menggabungkan renderer JSONView dan Markdown Viewer menjadi satu ekstensi Chromium Manifest V3.
- Mempertahankan kode upstream, atribusi, dan lisensi; integrasi berada di `src/` dan skrip build.
- Mempertahankan presisi angka JSON besar, collapse/expand, tampilan sumber, dan pesan JSON rusak.
- Mempertahankan fitur Markdown: tema, compiler, syntax highlighting, tabel, ToC, Mermaid, MathJax, dan autoreload.
- Menambahkan sanitasi Markdown dengan DOMPurify serta pemisahan deteksi agar HTML dan JSON tidak diambil alih oleh Markdown.

### FormaView 0.2.0
- Mengganti identitas produk menjadi **FormaView**, termasuk manifest, ikon, popup, dan judul Settings.
- Merapikan Settings menjadi **General**, **JSON**, **Markdown**, dan **Site Access**.
- Menyimpan pengaturan JSON pada key `jsonViewer`, terpisah dari preferensi Markdown lama.
- Menambahkan salin seluruh JSON, nilai, dan path properti tanpa pembulatan angka besar.
- Menambahkan pencarian JSON, highlight, navigasi hasil, pembukaan ancestor ter-collapse, dan pemulihan collapse saat pencarian dibersihkan.
- Menambahkan penampil **CSV/TSV saja**: tabel, header opsional, delimiter koma/tab/titik koma, Raw/Formatted, serta error yang mempertahankan sumber teks.
- Merender sel sebagai teks; tidak menjalankan HTML atau formula.
- Menambahkan aturan respons CSV/TSV agar URL remote dapat ditampilkan, bukan langsung diunduh Chrome. Memerlukan Chromium 128+ dan `declarativeNetRequestWithHostAccess`.
- Menambahkan **Open CSV/TSV** untuk file lokal melalui file picker, karena navigasi langsung `file:` CSV dapat diunduh sebelum content script berjalan. File diproses lokal tanpa unggahan.

### Perbaikan popup
- Memperbaiki menu yang menyusut menjadi kolom sempit akibat batas `100vw` pada ukuran awal popup Chrome.
- Menetapkan lebar dan lebar minimum popup 390 px.
- Menambahkan pemeriksaan regresi viewport awal 100 px; memeriksa screenshot tab, dropdown, dan tautan popup.

### Nama direktori dan publikasi
- Mengganti direktori proyek dari `json-markdown-viewer/` menjadi `formaview/`.
- Membuat repository publik: https://github.com/bianvigano/formaview.
- Push awal pada branch `main`, commit `04854867c58eb6a2d9536ed6834089a833e0b728` (`feat: publish FormaView JSON Markdown and CSV viewer`).
- Menyertakan snapshot sumber dan lisensi upstream; tidak mengunggah `node_modules/`, `dist/`, profil pengujian, atau metadata Git upstream.
- Metadata Git upstream lokal dipertahankan sebagai direktori `.upstream-git/` yang diabaikan Git proyek.

### Verifikasi yang sudah dijalankan
- `npm run check` dan `npm run build`: lulus; dijalankan kembali setelah penggantian direktori.
- `npm test`: 24 tes formatter, assertion utilitas JSON, parser/deteksi CSV/TSV, dan smoke ekstensi Chromium lulus pada implementasi fitur.
- Setelah perbaikan popup: build, pemeriksaan sintaks smoke, dan `node tests/smoke.mjs` lulus, termasuk regresi ukuran popup.
- `node tests/optional.mjs`: file lokal JSON/Markdown, file picker CSV/TSV, Mermaid, MathJax, dan autoreload file lokal lulus. Satu eksekusi sebelumnya mengalami timeout rendering Markdown lokal; eksekusi diagnostik dan pengulangan akhir lulus tanpa perubahan kode renderer.
- Screenshot Settings mobile, popup, dan tabel CSV diperiksa; label/kontrol terbaca dan markup berbahaya tampil literal.
- Pengujian memakai profil Chromium sementara, bukan profil pengguna; browser/server ditutup melalui blok cleanup.

### Batas yang tetap berlaku
- Belum menambahkan YAML, XML, atau NDJSON.
- Site Access mengatur aktivasi Markdown, bukan izin host keseluruhan ekstensi.
- Autoreload file lokal sudah diuji; autoreload localhost belum dibuktikan oleh pengujian tersebut.
- Firefox/Safari dan publikasi Chrome Web Store belum termasuk hasil ini.


## 2026-12-08 — Flowchart mandiri, tema terpusat, kualitas pra-rilis, dan NDJSON (0.3.0–0.5.0)

Bagian ini menggantikan catatan batas pada bagian 2026-12-01 di atas: NDJSON kini tersedia, dan autoreload localhost sudah terbukti (bukan hanya file lokal).

### Flowchart/Mermaid mandiri (0.3.0)
- Menambahkan penampil file `.mmd`/`.mermaid` mandiri: diagram dirender lokal menjadi SVG (`securityLevel: strict`) mengikuti tema, dengan tombol **Raw**; sintaks salah menampilkan error dan mempertahankan sumber asli.
- Blok Mermaid (fence `mermaid`/`mmd`) di dalam Markdown kini dirender otomatis tanpa opsi Mermaid Markdown diaktifkan, lewat flag per-tab dari probe background; preferensi tersimpan tidak diubah.
- Aturan DNR id 2 menormalkan respons unduhan flowchart menjadi teks biasa agar tampil, bukan terunduh. Commit `99a0e40`.

### Tema terpusat dan palet gelap (0.4.0)
- Satu Theme master System/Light/Dark di tab General tersinkron antara preferensi JSON (key `jsonViewer`) dan tema UI Markdown (popup/halaman pengaturan), diikuti penampil CSV/TSV, flowchart, dan NDJSON.
- Tema dokumen Markdown berpasangan (github ↔ github-dark, water ↔ water-dark) mengikuti Theme master; tema tanpa pasangan atau tema khusus tetap dipilih terpisah di bagian Markdown.
- Palet gelap disatukan ke keluarga GitHub-dark (latar `#0d1117`, permukaan `#161b22`, border `#30363d`, teks `#e6edf3`, muted `#8b949e`, aksen `#58a6ff`), termasuk override sintaks JSON gelap dan kontrol upstream Markdown (input, switch, select, tombol) yang sebelumnya tak terbaca pada latar gelap.
- Galeri README diperbarui dengan tangkapan layar tema gelap. Commit `b48c089` (tema/palet), `1222f79` (galeri).

### Kualitas pra-rilis (0.4.0)
- Probe browser Chromium sekali pakai lulus 11/11: autoreload localhost memperbarui halaman tanpa navigasi; Settings 360 px tanpa overflow horizontal; Tab mencapai select dengan indikator fokus terlihat; JSON kedalaman 60 dengan 5000 item ter-render (angka 30 digit utuh); CSV 5000 baris ter-render penuh; flowchart 150 node menjadi SVG.
- Kasus ambigu/rusak terverifikasi tidak salah ambil: HTML bernama `.json` tidak diubah, MIME JSON pada `.csv` dirender sebagai JSON, kutip CSV tak tertutup menampilkan sumber beserta error, `.mmd` kosong menampilkan error tanpa SVG, HTML berisi teks flowchart tidak diubah.
- Kontras palet terhitung WCAG AA untuk teks normal pada semua pasangan utama terang/gelap.
- Versi paket/manifes naik ke 0.4.0 dan ZIP rilis `dist/formaview-0.4.0.zip` disiapkan (kemudian digantikan ZIP 0.5.0). Commit `66d1113`.

### NDJSON/JSONL (0.5.0)
- Menambahkan penampil `.ndjson`/`.jsonl`: satu record JSON per baris dirender memakai formatter JSONView upstream (angka besar dipertahankan persis, collapse/expand per record), baris rusak ditandai per baris (`Line N — invalid JSON`) tanpa menggagalkan record lain, baris kosong dilewati, tombol **Raw** menampilkan sumber, batas tampil 5000 baris pertama dengan jumlah record/error tetap dihitung untuk seluruh dokumen.
- Deteksi lewat probe background pada dokumen `text/plain` berekstensi NDJSON, sebelum klasifikasi Markdown; aturan DNR id 3 menormalkan unduhan. Dokumen JSON biasa tidak diambil alih karena JSONView hanya aktif lewat MIME JSON.
- Verifikasi pada implementasinya: `npm run check`, `npm run build`, `npm test` (smoke NDJSON remote, error per baris, `.jsonl`, normalisasi header download, isolasi `notes.txt`), `node tests/optional.mjs` (file lokal `.ndjson`), dan probe sekali pakai (dokumen 6000 baris ter-render ±7,4 dtk dengan status `6000 records · 0 errors · showing first 5000 of 6000 lines`; tema gelap terukur).
- Versi paket/manifes naik ke 0.5.0; ZIP rilis `dist/formaview-0.5.0.zip` disiapkan dari `dist/` (artefak build, belum dipublikasikan). Commit `fd3ee73`.

### Batas yang tetap berlaku
- YAML dan XML belum dievaluasi/diimplementasikan; keputusan memilih NDJSON sebagai format berikutnya tercatat di `TODO.md`.
- Firefox/Safari dan publikasi Chrome Web Store belum menjadi target hasil ini.
- ZIP rilis adalah artefak build lokal (`dist/` di-gitignore), bukan lampiran rilis GitHub.

Catatan ini merekam pekerjaan dan pemeriksaan pada tanggal di atas, bukan klaim bahwa pemeriksaan dijalankan ulang saat file riwayat dibuat.
