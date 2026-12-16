# simulasi
all simulasi created by Ray

Halaman utama (`index.html`) menampilkan daftar simulasi yang bisa dipilih.

| Folder | Simulasi | Isi |
| --- | --- | --- |
| [`skd-cpns/`](skd-cpns/) | Simulasi SKD CPNS | `index.html` + `packs/p1.json` ... `p10.json` (110 soal per paket: 30 TWK, 35 TIU, 45 TKP; setiap soal punya tag topik `t`) |
| [`bahasa-jepang/`](bahasa-jepang/) | Simulasi Bahasa Jepang | `index.html` + `packs/pemula-p1..p5.json`, `jlpt-p1.json`, `jtest-p1.json`, `jft-p1.json` + audio choukai di `audio/<ujian>-p1/` (Pemula, JLPT N4, J.TEST E-F, JFT-Basic) |
| [`toefl-itp/`](toefl-itp/) | Simulasi TOEFL ITP | `index.html` + `packs/p1.json` ... `p10.json` + 450 file audio Listening di `audio/` |

## Menjalankan

Simulasi memuat soal dengan `fetch()`, jadi harus dibuka lewat server web, bukan langsung dari file:

- **GitHub Pages:** aktifkan di Settings → Pages → Deploy from a branch → `main` / root. Halaman utama akan ada di `https://raykazuki.github.io/simulasi/`.
- **Lokal:** jalankan `python3 -m http.server` di folder repo, lalu buka `http://localhost:8000/`.

## Menambah simulasi baru

1. Buat folder baru berisi `index.html` simulasi (dan file pendukungnya).
2. Tambahkan satu entri di daftar `SIMULASI` di `index.html` halaman utama.
