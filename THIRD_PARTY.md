# Sumber dan lisensi

Proyek ini menggabungkan kode kedua ekstensi berikut, bukan produk resmi dari penulis upstream.

| Komponen | Revisi / artefak | Lisensi |
| --- | --- | --- |
| [JSONView](https://github.com/bhollis/jsonview) — Benjamin Hollis | a94cae9db094717f62cd6601e7c56aba825acbcb, versi 3.2.0 | MIT, vendor/jsonview/license.txt |
| [Markdown Viewer](https://github.com/simov/markdown-viewer) — Simeon Velichkov | ccf738f6af3f903fe8155a01e91084b27252511f, versi 5.3 | MIT, vendor/markdown-viewer/LICENSE |
| [Markdown Viewer release 5.3](https://github.com/simov/markdown-viewer/releases/tag/5.3) | markdown-viewer-v5.3.zip | Distribusi resmi upstream; dependencies dan versi tercatat di vendor/markdown-viewer/build/README.md |
| [DOMPurify](https://github.com/cure53/DOMPurify) | 3.3.3 | Apache-2.0 OR MPL-2.0, node_modules/dompurify/LICENSE |

SHA-256 arsip Markdown Viewer: `dd44263640b7dd83314dd1bbc50b3e150a53424bacc3f29b1df7cbda43ecc593`.

`vendor/markdown-viewer-v5.3.zip` disimpan agar bundle compiler, tema, Prism, Mermaid, MathJax, Mithril, Material Components, Bootstrap, csso, dan Panzoom tidak perlu dibangun ulang. Kode aplikasi Markdown menggunakan snapshot sumber dalam vendor/markdown-viewer. Renderer dan compiler tidak ditulis ulang; lapisan integrasi berada di src/ dan scripts/.

Lisensi penulis asli disalin ke dist/licenses/ pada setiap build. Lihat README upstream dan subdirektori build/ untuk asal dependensi transitif, termasuk kredit EmojiOne.

Perubahan lokal upstream JSONView: cabang angka terenkode dalam `src/jsonformatter.ts` mempertahankan digit sumber, bukan mengonversinya kembali ke Number; assertion presisi terkait disesuaikan. Compiler dan struktur renderer lainnya tetap dipakai dari upstream.
