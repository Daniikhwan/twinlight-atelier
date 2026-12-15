# Twinlight Atelier — spot the differences before the light fades

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Daniikhwan/twinlight-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Daniikhwan/twinlight-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Di atelier cahaya kembar, setiap lukisan dilukis **dua kali** — dan versi
kembarnya diam-diam diubah. Tugasmu: temukan semua perbedaan sebelum
cahayanya memudar.

## Cara main

- **Klik** perbedaan di panel mana pun. Cincin emas menandainya di kedua
  lukisan, partikel beterbangan, dan nada chime naik mengikuti combo.
- **Klik salah** = tanda X merah, combo putus, dan cahaya berkurang 5 detik.
- **Petunjuk** (tombol / `H`, 3 per lukisan): cahaya menyorot satu sudut
  lukisan selama 2 detik — mempersempit pencarian tanpa menunjuk titiknya.
- **Kaca pembesar**: tahan klik kanan / `Z` / `Space` untuk memperbesar
  area di bawah kursor 2× di dalam lensa kuningan.
- **Keyboard penuh**: panah/WASD gerakkan reticle, `Tab` ganti panel,
  `Enter` (atau ketuk `Space`) tandai, `P` jeda, `M` suara, `R` ulangi,
  `Esc` menu.

## Enam lukisan

| # | Lukisan | Perbedaan |
|---|---------|-----------|
| 1 | Pelabuhan Fajar — perahu, mercusuar, burung camar | 7 |
| 2 | Pasar Malam — lampion, kios mie, kucing penjaga | 8 |
| 3 | Observatorium Gunung — kubah, komet, burung hantu | 9 |
| 4 | Terumbu Karang — penyu, ubur-ubur, karang bercabang | 10 |
| 5 | Toko Roti Senja — etalase kue dan kucing penjaganya | 11 |
| 6 | Stasiun Senja — kereta terakhir sebelum malam | 12 |

Perbedaannya beragam: warna berubah, benda hilang atau muncul, jumlah
berkurang, huruf/angka papan berubah, lampu padam, arah hadap berbalik,
pola lenyap. Semuanya adil — jelas begitu ditunjuk, tak kentara sekilas.
Animasi ambient (burung terbang, air berkilau, gelembung naik, lampion
bergoyang) selalu sinkron persis di kedua panel, jadi tidak pernah jadi
"perbedaan palsu".

Selesaikan lukisan untuk membuka berikutnya dan kumpulkan sampai 18
bintang (dari sisa waktu, kesalahan, dan petunjuk). **Remix Harian**
mengacak subset perbedaan dari seed tanggal hari ini — tantangan yang sama
untuk semua pemain, berganti setiap hari.

## Teknologi

- 100% prosedural: keenam scene dilukis dengan canvas vector (gradien,
  bentuk, tekstur) — tanpa satu pun file gambar.
- Audio 100% WebAudio synth: chime combo, thud kesalahan, fanfare, dan
  ambience per scene (ombak, pasar, malam, gelembung, toko roti, stasiun).
- Tanpa network request sama sekali; jalan offline dari file statis.
- Source dipecah per tugas di `game/src/`: painter toolkit, scene per
  berkas, logika perbedaan murni, HUD, marker, magnifier, input, audio,
  state machine, bootstrap.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Butuh Node 22+. Untuk hand-in make.fun: `MAKEFUN_OUTPUT_DIR=out node main.ts`
menyalin `game/` + `screenshots/` dan menulis `dossier.json`.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
