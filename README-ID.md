# Arena Boxing LIVE — Penonton Hadir Langsung Masuk Ring

Game website arena boxing untuk TikTok LIVE, dibuat atas permintaan Robin pada 25 Desember 2026. Judul HTML: **Arena Boxing LIVE — Penonton Hadir Langsung Masuk Ring**.

## Konsep utama
- **Setiap penonton yang hadir di LIVE langsung masuk ring dan bertarung, tanpa perlu komentar.**
- Nama akun TikTok penonton tampil di atas kepala petinjunya, lengkap dengan bar HP.
- **Pertandingan berjalan terus tanpa ronde dan tanpa berhenti.** Petinju bergerak otomatis mencari lawan terdekat, saling pukul, bisa critical dan KO. Penonton yang hadir langsung masuk walaupun pertandingan sedang berjalan; pemain terakhir yang berdiri adalah juara bertahan yang ditantang pendatang berikutnya. Tidak ada tulisan/timer di tengah atas arena.
- Bila belum ada penonton hadir, ring kosong dengan petunjuk bahwa penonton hadir otomatis masuk ring.
- Maksimal 24 petinju terlihat bertarung bersamaan agar HP host tetap ringan (bisa diturunkan 16/12 mode hemat). Antre hanya bila ring penuh, lalu otomatis masuk begitu ada yang KO. Semua penonton tetap tercatat di statistik.

## Energy tetap sama
Energy diberikan ke petinju penonton yang bersangkutan, bukan ke tim:

- Gift: **1 koin = 10 energy**
- Klik sukai/like: **100 like = 10 energy**, diakumulasi per username dan sisa like dibawa ke batch berikutnya
- Membagikan LIVE: **1x share = 1 energy**
- Follow: **+50 energy**, hanya 1x per username per nyawa
- Gabung tim Love Oranye: **+50 energy**, hanya 1x per username per nyawa

Efek energy:
- **Energy lebih besar bisa mengalahkan energy lebih kecil.** Damage pukulan dihitung dari perbandingan energy penyerang vs lawan: yang energy-nya jauh lebih besar memukul jauh lebih sakit dan mendorong lawan lebih jauh (knockback), yang energy-nya kecil pukulannya melemah tetapi tetap bisa memberi damage kecil dan bergerak lebih lincah.
- **Makin banyak energy, karakter makin besar.** Ukuran petinju membesar bertahap mengikuti akar energy pemain itu sendiri sampai sekitar 2,3x ukuran dasar, dengan transisi membesar yang terlihat saat energy masuk. Posisi depan/belakang ring tidak lagi mengubah ukuran, jadi pemain yang terlihat diperbesar memang pemain yang energy-nya besar; angka energy juga tampil di label nama di atas kepalanya. Petinju besar bergerak sedikit lebih lambat agar tetap seimbang.
- Menambah max HP dan memulihkan sebagian HP.
- Penanda tier di atas karakter: ⭐ mulai 100 energy, 🔥 + aura emas mulai 500 energy, 👑 mulai 1.000 energy.
- Petinju yang KO/HP habis langsung hilang dari ring. Ia bisa **reset/hidup lagi kapan pun dengan gift minimal 1 koin dari akunnya sendiri**: HP penuh, energy mulai lagi dari gift itu (1 koin = 10 energy), energy raksasa sebelum KO tidak dibawa, lalu langsung masuk ring lagi (antre paling depan bila ring penuh). Like/share/follow tidak menghidupkan lagi; Love Oranye/Heart Me saat KO menghidupkan lagi dengan 50 energy.
- Energy tampil di label nama dan leaderboard Top Energy. Panel kanan atas adalah TOP KO selama pertandingan continue.

## Tampilan
- Rasio **9:16 TikTok** full layar.
- Background stadion full layar dengan ring isometrik sudut pandang atas miring seperti referensi wrestling Robin, tetapi logo/aset digambar ulang orisinal dan dibuat lebih realistis: kanvas ring abu-abu bertekstur dengan jahitan/seam, bekas scuff, gradasi cahaya dan bayangan tepi, logo tengah ARENA BOXING LIVE yang tampak menyatu pudar di kanvas, apron depan/samping bergradasi dan berjahit bertuliskan BOXING LIVE dan PENONTON HADIR = MASUK RING, tali merah/putih/biru perspektif di empat sisi lengkap dengan spacer pengikat tali, bantalan turnbuckle biru/merah di empat sudut, tiang logam bergradasi, bayangan ring di lantai arena gelap, rig lampu gantung lima lampu menyala dengan kerucut sorot, tribun penonton berwarna dengan pagar pembatas. Pemain bergerak di permukaan ring isometrik; ukuran hanya ditentukan energy pemain itu sendiri.
- Tulisan atas tanpa border/kartu: judul ARENA BOXING LIVE, statistik penonton/di ring/total KO, tanpa timer di tengah atas.
- Karakter stickman hitam orisinal SVG, kepala bersih tanpa garis ikat kepala, celana dan sarung tinju berwarna beda tiap pemain, makin besar energy makin besar dan kekar. Gerakan memukul berartikulasi: jab, hook, uppercut, tendangan, footwork, dash, dan kepala tersentak saat kena pukul.
- Efek teks damage, CRIT, KO, dan +energy melayang di ring.
- Panduan energy, log kejadian, leaderboard Top Energy dan Top KO di bawah ring sebagai teks tanpa kotak.
- Di bagian kosong **kanan atas, di atas ring**, ada panel **🏆 TOP KO**: daftar nama pemain dengan KO terbanyak dan berapa kali KO, misalnya `@budi 3x KO`. Daftar diurutkan dari KO terbanyak, maksimal 5 nama, dan tetap tersimpan selama pertandingan continue sampai game direset semua.
- Panel Host berada di bawah stage agar tidak memenuhi layar game. Tombol Safe Zone TikTok menampilkan area UI TikTok LIVE.

## Status prototype dan konektor TikTok
File `index.html` adalah game mandiri satu file. Saat ini kehadiran penonton dan energy masih disimulasikan lewat Panel Host.

API JavaScript untuk konektor TikTok LIVE tahap berikutnya:

```js
window.ArenaBoxing.addViewer('username');        // penonton hadir/join LIVE -> langsung masuk ring, tanpa komentar
window.ArenaBoxing.addGift('username', koin);    // 1 koin = 10 energy; pemain KO: gift min 1 koin = reset/hidup lagi
window.ArenaBoxing.addLike('username', jumlah);  // tiap 100 like = 10 energy
window.ArenaBoxing.addShare('username', jumlah); // 1 share = 1 energy
window.ArenaBoxing.addFollow('username');        // +50, 1x/username/nyawa
window.ArenaBoxing.addOrangeHeart('username');   // +50, 1x/username/nyawa
```

Catatan penting: event “penonton hadir/join” dari TikTok LIVE harus diverifikasi saat konektor diuji. TikTok tidak selalu mengirim event join untuk setiap penonton senyap di semua wilayah/versi, dan jalur baca event LIVE yang umum bukan API resmi untuk semua kreator. Karena itu mode simulator/manual tetap disiapkan sebagai cadangan. Jangan pernah membagikan kata sandi, OTP, cookie, atau stream key TikTok ke website/server game.

## Cara tes di HP
1. Buka `index.html` di browser HP posisi portrait.
2. Isi username contoh, tekan **Penonton Hadir / Masuk Ring**. Satu petinju langsung muncul di ring dengan nama akunnya.
3. Tambah username lain dan tekan lagi. Begitu ada minimal dua petinju, mereka otomatis saling mendekat dan bertarung.
4. Tekan **Demo 12 Penonton Hadir** untuk melihat ring ramai.
5. Isi username petinju yang mau didukung, lalu tes gift, like, share, follow, dan Love Oranye. Energy dan HP petinju itu naik, pukulannya lebih sakit.
6. Pertandingan langsung berjalan terus tanpa ronde begitu ada dua petinju; penonton baru yang hadir langsung masuk di tengah pertandingan.
7. Bila petinju KO, isi username-nya lalu tekan gift **1 koin**: ia reset HP penuh, energy mulai lagi 10, dan langsung masuk ring lagi.
