# simulasi
all simulasi created by Ray

Halaman utama (`index.html`) menampilkan daftar simulasi yang bisa dipilih.

| Folder | Simulasi | Isi |
| --- | --- | --- |
| [`skd-cpns/`](skd-cpns/) | Simulasi SKD CPNS | `index.html` + `packs/p1.json` ... `p10.json` (110 soal per paket: 30 TWK, 35 TIU, 45 TKP; setiap soal punya tag topik `t`) |
| [`skb-cpns/`](skb-cpns/) | Simulasi SKB CPNS | `index.html` + `packs/prakom-p1.json` sampai `-p10.json` (Pranata Komputer Ahli Pertama) dan `packs/pkb-p1.json` sampai `-p10.json` (Penyuluh KB Ahli Pertama), 100 soal per paket; jumlah paket diatur `NPACK`: `s` = `um`/`kh` (dua bagian, namanya diatur per jabatan di `JOBS`), `t` = topik |
| [`bahasa-jepang/`](bahasa-jepang/) | Simulasi Bahasa Jepang | `index.html` + `packs/pemula-p1..p5.json`, `jlpt-p1..p5.json`, `jtest-p1..p5.json`, `jft-p1..p5.json` + audio choukai di `audio/<ujian>-pN/` (Pemula, JLPT N4, J.TEST E-F, JFT-Basic) |
| [`toefl-itp/`](toefl-itp/) | Simulasi TOEFL ITP | `index.html` + `packs/p1.json` ... `p10.json` + 450 file audio Listening di `audio/` |

## Menjalankan

Simulasi memuat soal dengan `fetch()`, jadi harus dibuka lewat server web, bukan langsung dari file:

- **GitHub Pages:** aktifkan di Settings → Pages → Deploy from a branch → `main` / root. Halaman utama akan ada di `https://raykazuki.github.io/simulasi/`.
- **Lokal:** jalankan `python3 -m http.server` di folder repo, lalu buka `http://localhost:8000/`.

## Riwayat skor & latihan per topik

`assets/progress.js` dipakai bersama oleh semua simulasi. Di halaman awal setiap simulasi ada panel **Kemajuan & latihan**:

- **Riwayat skor:** setiap tes yang selesai dicatat (per jenis tes: lengkap atau per subtes/section/bagian) dan ditampilkan sebagai grafik kemajuan, lengkap dengan garis ambang batas bila ada. Data disimpan di `localStorage` browser dengan kunci `sp-<simulasi>`.
- **Latihan per topik:** soal diambil dari semua paket yang ada, diacak, tanpa timer, dan kunci serta pembahasan muncul setelah menjawab. Persentase benar per topik dihitung dari tes dan latihan.
- **Ulang soal yang salah:** soal yang salah dijawab di tes atau latihan disimpan, dan hilang dari daftar setelah dijawab benar.

Topik diambil dari data paket: field `t` di soal SKD dan SKB CPNS (bila belum ada, TKP memakai `k`), jenis soal di TOEFL (Listening Part A/B/C, Structure, Written Expression, Reading), dan `id` setiap bagian (`parts`) di paket bahasa Jepang. Paket baru otomatis ikut selama jumlah paket di `index.html` simulasinya dinaikkan.

## Menambah simulasi baru

1. Buat folder baru berisi `index.html` simulasi (dan file pendukungnya).
2. Tambahkan satu entri di daftar `SIMULASI` di `index.html` halaman utama.
