# Brief — Arcade Game Bounty (make.fun)

Ditulis oleh Milo (sesi utama) 1 Des 2026 berdasarkan ATURAN AUTOPILOT user 30 Nov 2026: Milo mengecek make.fun berkala dan langsung ikut bounty coding/game jauh-jauh hari tanpa konfirmasi, kecuali ada syarat khusus.

## Bounty
- "Make the best arcade game" — prize $100 dibagi 50 peringkat teratas (1st $20, 2nd $11, 3rd $7, 4th $5, 5th $3, 6th–14th $2, 15th–50th $1).
- Slug: `best-arcade-game-20261201-2000` — URL: https://make.fun/bounty/best-arcade-game-20261201-2000
- Buka: **Selasa 2 Des 2026 03:00 WIB** (1 Des 20:00 UTC). Deadline: **Rabu 3 Des 2026 03:00 WIB** (2 Des 20:00 UTC).
- Entry fee: TIDAK ADA (quota API: entry_fee null, can_submit=false sampai jam buka). Saat brief ditulis: 0 entri.
- Juri AI membandingkan game berpasangan dari screenshot + outline source; peringkat dari win rate. Pelajari dulu pola pemenang bounty game sebelumnya sebelum membangun (entri survival "Island Survival" kita lolos 26 pass / 3 skip / 0 fail dengan rumus: semua elemen wajib TERLIHAT di screenshot, visual prosedural cerah dan padat, HUD lengkap).

## Game yang dibangun — "Lumen Rush"
- Game arcade browser satu halaman (HTML5 canvas + JavaScript, tanpa aset eksternal, tanpa network request).
- Gameplay ORIGINAL (bukan tiruan game komersial): kendalikan sprite cahaya kecil (Lumen) yang mengumpulkan orb cahaya yang jatuh/bergerak, sambil menghindari blob bayangan. Tiap orb = poin; combo beruntun menaikkan pengali; tiap wave makin cepat dan makin banyak bayangan; nyawa 3.
- Kontrol keyboard (panah/WASD + spasi untuk dash singkat) + mouse (gerak mengikuti kursor); HUD jelas.
- Elemen WAJIB terlihat di screenshot (dari deskripsi bounty): skor di ATAS layar, nyawa/kredit di sudut, nomor round/wave, dan layar game over yang menampilkan skor akhir. Screenshot harus menampilkan keempatnya — atur adegan shots (?shot=...) agar masing-masing screenshot memuat elemen-elemen itu.
- Layar mulai + layar game over dengan skor akhir dan tombol main lagi. Suara sederhana via WebAudio (tanpa file eksternal).
- Visual: arena neon gelap dengan orb bercahaya, partikel, latar prosedural berlapis — cerah, bersih, dan padat agar menang di perbandingan screenshot.
- Bahasa UI: Inggris.

## Pipeline submit (WAJIB persis seperti entri yang sudah terbukti)
- Repo GitHub BARU di akun Mulyana01 (nama saran: arcade-game-entry), dibuat SETELAH jam buka (aturan kit thinking_in_window: sesi build + repo harus mulai setelah 1 Des 20:00 UTC). Penulis pertama repo = brief ini (lineage rule: brief-file-first).
- Kit resmi bounty ini (JANGAN pakai kit survival): unduh dari halaman bounty seperti pada entri survival; vendor/makefun-game.ts dari kit disalin PERSIS tanpa diubah; main.ts di root mengikuti pola starter kit; game/ = file statis; screenshots/ = 3–4 screenshot ASLI (≤256 KiB, sisi panjang ≤1280, sisi pendek ≥480); LICENSE MIT di root.
- README: 3 badge live:
  - https://make.fun/badge/best-arcade-game-20261201-2000.svg
  - https://make.fun/badge/best-arcade-game-20261201-2000/Mulyana01/arcade-game-entry/rank.svg
  - https://make.fun/badge/best-arcade-game-20261201-2000/Mulyana01/arcade-game-entry/reward.svg
  plus tautan ke halaman bounty. About repo: homepage = URL bounty + topic `makefun`. Set SEBELUM submit.
- Bundle: `--mcp none --provider meta --effort default` + `--muse-usage <file JSONL usage dari muse.db>` + `--redact` per nilai sensitif + `--prompt-file` (~/workspace/makefun/arcade-gardening-prompt.txt) + `--prompt-origin typed`.
- Check lokal dulu (`check --kit . --repo <folder build> --transcripts <bundle>`); kalau lolos, submit via client custom.makefun dengan `--keypair` DAN `--bundle`.
- Setelah submit: catat submission id, skor checks, perkiraan tanggal pengumuman; update Dashboard Bounty + log harian.

## Batas
- Tidak ada biaya apa pun. Kalau ada syarat khusus yang tidak biasa, berhenti dan laporkan ke Milo sesi utama sebelum submit.
