# Live Scoring System & Realtime Leaderboard

Sistem informasi berbasis web untuk lomba olimpiade cerdas cermat yang menyediakan manajemen skor secara langsung oleh juri/admin, serta papan klasemen (leaderboard) yang ter-*update* secara *real-time* ke layar proyektor peserta/penonton.

![Status](https://img.shields.io/badge/Status-Production_Ready-success)
![Node.js](https://img.shields.io/badge/Node.js-v18+-green)

---

## 🎯 Fitur Utama

- **Real-time Leaderboard**: Menggunakan WebSockets (Socket.IO) agar papan skor otomatis berubah tanpa perlu me-*refresh* halaman.
- **Admin Dashboard**: Panel khusus juri/admin untuk mengelola skor, tim, dan babak.
- **Manajemen Babak Dinamis**: Konfigurasi nilai untuk jawaban benar, salah, dan kosong untuk tiap babak (contoh: *Knowledge Gate*, *Speed Arena*).
- **Manajemen Tim**: *CRUD* data tim dan asal sekolah yang saling bertanding.
- **Role-based Authentication**: Akses sistem dilindungi menggunakan autentikasi JWT.
- **Modern & Responsive UI**: Antarmuka *display* elegan dengan corak premium untuk diproyeksikan ke layar besar.

---

## 💻 Tech Stack

### Frontend (User Interface & Display)
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 & shadcn/ui
- **State Management**: Zustand
- **API Client**: Axios
- **Realtime Client**: Socket.IO Client

### Backend (API & WebSocket Server)
- **Framework**: NestJS v11
- **Language**: TypeScript
- **Database**: PostgreSQL (direkomendasikan via Neon)
- **ORM**: Prisma
- **Realtime Server**: Socket.IO
- **Authentication**: JWT (JSON Web Tokens) & Passport

---

## ⚙️ Persyaratan Sistem (*Prerequisites*)

Sebelum menjalankan proyek ini, pastikan Anda telah menginstal:
- [Node.js](https://nodejs.org/en/) (minimal versi 18.x)
- [npm](https://www.npmjs.com/) atau [Yarn](https://yarnpkg.com/)
- Database **PostgreSQL** yang sudah berjalan (Bisa menggunakan database *cloud* gratis seperti [Neon.tech](https://neon.tech/) atau [Supabase](https://supabase.com/)).

---

## 🚀 Panduan Instalasi Lokal

Proyek ini terbagi menjadi 2 *folder* utama: `backend` dan `frontend`. Keduanya harus dijalankan secara paralel.

### 1. Setup Backend
Buka terminal dan masuk ke folder backend:
```bash
cd backend
npm install
```

Buat file `.env` di dalam folder `backend/` berdasarkan konfigurasi berikut:
```env
# Koneksi ke PostgreSQL
DATABASE_URL="postgresql://user:password@host:port/dbname?sslmode=require"

# JWT Secret untuk login Admin
JWT_SECRET="ganti_dengan_secret_yang_sangat_kuat"

# URL Frontend (Untuk konfigurasi CORS Socket.IO)
FRONTEND_URL="http://localhost:3000"

# Admin Default Credentials (untuk auto-seed)
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="admin123"
```

Inisialisasi *database* menggunakan Prisma:
```bash
# Push skema ke database
npx prisma db push

# Generate client Prisma
npx prisma generate

# Isi data awal (Admin, Default Rounds, Demo Teams)
npm run seed
```

Jalankan *server backend*:
```bash
npm run start:dev
```
*Backend akan berjalan di `http://localhost:4000`*.

### 2. Setup Frontend
Buka tab terminal baru dan masuk ke folder frontend:
```bash
cd frontend
npm install
```

Buat file `.env` di dalam folder `frontend/` berdasarkan konfigurasi berikut:
```env
# Arahkan ke URL Backend Anda
NEXT_PUBLIC_API_URL="http://localhost:4000/api"
NEXT_PUBLIC_SOCKET_URL="http://localhost:4000"
```

Jalankan *server frontend*:
```bash
npm run dev
```
*Frontend akan berjalan di `http://localhost:3000`*.

---

## 🌐 Panduan Deployment (Hosting)

Untuk mem-*publish* aplikasi ini ke internet, Anda perlu men-*deploy* Database, Backend, dan Frontend secara terpisah.

### Tahap 1: Deployment Database (Neon.tech)
1. Buat akun di [Neon.tech](https://neon.tech/).
2. Buat *Project* baru dan dapatkan *Connection String* PostgreSQL Anda.
3. Simpan *URL* tersebut untuk dimasukkan ke *Environment Variables* Backend.

### Tahap 2: Deployment Backend (Railway / Render / VPS)
*Rekomendasi menggunakan [Railway.app](https://railway.app/)*.
1. Hubungkan repository GitHub Anda ke Railway.
2. Buat *Service* baru dari repositori proyek ini, atur *Root Directory* ke `/backend`.
3. Tambahkan variabel di bagian **Variables**:
   - `DATABASE_URL` = *(URL dari Neon.tech)*
   - `JWT_SECRET` = *(Kunci rahasia Anda)*
   - `FRONTEND_URL` = *(URL Vercel Frontend Anda nantinya)*
4. Railway akan otomatis mendeteksi NestJS dan melakukan *build*.
5. Setelah berhasil, Railway akan memberikan **Public URL** (contoh: `https://backend-production.up.railway.app`). Catat URL ini.

*(Catatan: Jangan lupa jalankan command `npx prisma db push` dan `npm run seed` melalui terminal cloud / VPS Anda saat pertama kali setup).*

### Tahap 3: Deployment Frontend (Vercel)
*Rekomendasi menggunakan [Vercel](https://vercel.com/)*.
1. Buat *Project* baru di Vercel dan hubungkan ke repository GitHub Anda.
2. Atur **Framework Preset** ke `Next.js`.
3. Atur **Root Directory** ke `frontend`.
4. Tambahkan *Environment Variables*:
   - `NEXT_PUBLIC_API_URL` = `https://backend-production.up.railway.app/api` *(Ganti dengan URL Backend dari Tahap 2)*
   - `NEXT_PUBLIC_SOCKET_URL` = `https://backend-production.up.railway.app`
5. Klik **Deploy**. Vercel akan otomatis melakukan `npm run build` dan mem-*publish* web Anda.

---

## 📚 Penggunaan Aplikasi

1. **Halaman Display (Proyektor)**: Buka rute `/display`. Halaman ini hanya akan bereaksi terhadap perubahan skor secara *live*. Disarankan di-*fullscreen* (F11).
2. **Halaman Login Admin**: Buka rute `/login`. Masukkan `admin` / `admin123` (atau sesuai konfigurasi seed Anda).
3. **Manajemen Babak**: Buka `/admin/rounds`. Klik "Jadikan Babak Aktif" untuk memilih babak mana yang poinnya digunakan.
4. **Scoring**: Di halaman `/admin`, tekan tombol "Benar", "Salah", atau "Kosong" pada tim yang bersangkutan. Papan klasemen di layar proyektor akan langsung bergeser seketika.

---

*Dibuat untuk kebutuhan sistem informasi perlombaan cerdas cermat yang interaktif.*
