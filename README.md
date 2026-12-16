# Animator vs. Stickman: Shadow Arena (Alan Becker Fan Game)

Game pertarungan 2D bergaya **Shadow Fight** dengan karakter dan kekuatan dari **Alan Becker (Animator vs. Animation / Animation vs. Minecraft)**. Dibangun menggunakan HTML5 Canvas, CSS3, dan Vanilla JavaScript modular tanpa dependency berat, sehingga siap langsung di-upload ke **GitHub** dan di-deploy ke **Vercel**.

## Struktur File
- `index.html` — Halaman utama (Login/Register, Main Menu, Character Select, Arena, Shop, Training, Developer Panel).
- `style.css` — Tampilan UI, HUD pertarungan, tema Shadow Fight x Alan Becker, responsif PC & Mobile.
- `data.js` — Sistem penyimpanan akun (Register tidak bisa duplikat, Login, Level, XP, Money, Unlock Karakter & Cosmetics).
- `damage.js` — Konfigurasi nyawa (HP), energi, defense, speed, dan damage setiap skill untuk 11 karakter.
- `characters.js` — Data lengkap 11 karakter Alan Becker beserta semua skill aslinya.
- `backgrounds.js` — Pengaturan arena pertarungan dan aset latar belakang.
- `physics.js` — Engine fisika 2D stickman, animasi sendi (skeletal animation), dan rotasi kepala mengikuti arah bidikan (head-aim).
- `keybind.js` — Kontrol keyboard & mouse (kepala mengikuti kursor mouse untuk mengarahkan skill).
- `analog.js` — Kontrol analog virtual mobile, tombol skill sentuh, dan touch-screen head aiming.
- `shop.js` — Toko Stickman, Toko Cosmetics, dan Ensiklopedia Informasi Stickman.
- `bot.js` — AI musuh dengan 4 tingkat kesulitan (`Easy`, `Normal`, `Hard`, `Impossible`).
- `devpanel.js` — Panel Developer (`Username: Mrfarid`, `Password: farid@255`) untuk mengatur damage, skill, background, dan data akun pemain.
- `game.js` — Engine utama pertarungan, efek visual skill, mode Training, dan sistem hadiah ekonomi.
- `images/` — Folder khusus aset gambar PNG (`backgrounds/`, `characters/`, `skills/`, `cosmetics/`).

## Cara Deploy ke GitHub & Vercel
1. Extract file ZIP ini ke folder lokal Anda.
2. Buat repository baru di **GitHub** dan upload seluruh isi folder ini (pastikan `index.html` berada di root repository).
3. Buka **Vercel** (`vercel.com`), klik **Add New Project**, pilih repository GitHub Anda, lalu klik **Deploy**.
