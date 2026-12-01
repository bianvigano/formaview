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

Catatan ini merekam pekerjaan dan pemeriksaan pada tanggal di atas, bukan klaim bahwa pemeriksaan dijalankan ulang saat file riwayat dibuat.
