# AGENTS.md

## Tujuan
Bangun FormaView, penampil JSON, Markdown, CSV, dan TSV melalui ekstensi Manifest V3. Pertahankan renderer JSONView (bhollis/jsonview) dan Markdown Viewer (simov/markdown-viewer). Target: Chrome, Chromium, Edge, dan Brave.

## Aturan kerja
- Baca file ini dan TODO.md sebelum mengubah proyek.
- Pertahankan mesin penampil dari kedua proyek sumber beserta lisensi dan atribusinya.
- Simpan kode upstream di vendor/; lakukan integrasi di luar vendor/ bila memungkinkan.
- Jangan mengubah direktori proyek lain, melakukan commit, push, atau publikasi tanpa permintaan.
- Jangan menambahkan layanan backend, CDN runtime, analitik, atau dependensi yang tidak diperlukan.
- Jangan merender HTML dokumen yang tidak tepercaya tanpa perlindungan renderer upstream.
- Perubahan izin browser harus dijelaskan dalam README.md; jangan menambahkan izin di luar kebutuhan kedua penampil.
- Hasil build harus dapat dipasang sebagai satu ekstensi, dengan deteksi JSON dan Markdown yang tidak saling mengambil alih halaman.
- Gunakan build dan pemeriksaan yang didefinisikan package.json. Verifikasi JSON, Markdown, teks biasa, dan pengaturan pada ekstensi yang benar-benar dimuat di browser.
- Perbarui TODO.md sesuai pekerjaan yang benar-benar selesai. Jangan mencatat pemeriksaan yang belum dijalankan.

## Sumber
- https://github.com/bhollis/jsonview (MIT)
- https://github.com/simov/markdown-viewer (MIT)
