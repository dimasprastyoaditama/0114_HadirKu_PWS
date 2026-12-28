# HadirKu REST API

Backend REST API untuk layanan manajemen kelas, presensi, tugas, profil pengguna, dan asisten chatbot AI **HadirKu**.

---

## 🌐 Tautan Pengumpulan & Dokumentasi
- **Repository GitHub:** https://github.com/dimasprastyoaditama/0114_HadirKu_PWS
- **Live Backend (Vercel):** https://0114-hadir-ku-pws.vercel.app
- **Swagger UI (API Docs):** https://0114-hadir-ku-pws.vercel.app/api-docs
- **Health Check:** https://0114-hadir-ku-pws.vercel.app/api/health
- **Entity Relationship Diagram (ERD):** [Link Google Docs ERD](https://docs.google.com/document/d/1DsGRzYH0W-mYzdzLKLamZ8cBfG0QUoVJaJqL6Kq_kGs/edit?usp=sharing)
- **Use Case Diagram:** [Link Google Docs Use Case](https://docs.google.com/document/d/1X4HkotRWRKSI1BV1_BZGAwExFZ2D7Abj82umMmZAOZg/edit?usp=sharing)

---

## ✨ Fitur Utama
- **Autentikasi & Otorisasi (JWT):** Registrasi, login (`access_token` & `refresh_token`), refresh token, dan logout dengan verifikasi token.
- **Manajemen Profil Pengguna:** Melihat dan memperbarui data profil pengguna yang sedang login.
- **Manajemen API Key:** Membuat, melihat daftar, mencabut (*revoke*), dan menghapus API Key (`x-api-key`) dengan proteksi JWT.
- **Manajemen Kelas, Sesi, Presensi & Tugas:** Pengelolaan data mata kuliah (`Course`), sesi pertemuan, kehadiran (`Attendance`), tugas (`Assignment`), pengumpulan tugas (`AssignmentSubmission`), dan rekap kehadiran mahasiswa menggunakan Sequelize ORM.
- **Integrasi Chatbot AI (`OpenRouter`):** Endpoint `/api/chat` untuk interaksi asisten virtual HadirKu dengan konteks database, dilengkapi antarmuka web sederhana (`chat.html`).
- **Dokumentasi & Pengujian Interaktif:** Swagger UI (`/api-docs`) dengan autentikasi Bearer Token & API Key serta koleksi Postman (`HadirKu_0114_PWS`).

---

## 🛠️ Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** PostgreSQL (Supabase) + Sequelize ORM
- **Keamanan & Validasi:** JWT (`Bearer Token`), API Key (`x-api-key`), middleware koneksi & *error handling*
- **Integrasi AI:** OpenRouter API
- **Dokumentasi:** Swagger UI / OpenAPI & Postman
- **Deployment:** Vercel

---

## 🔐 Cara Penggunaan API (Autentikasi)
API ini menggunakan dua skema autentikasi:

1. **Bearer Token (JWT)** — digunakan untuk endpoint profil dan manajemen API Key (`/api/profile`, `/api/api-keys`).
   - Lakukan login melalui `POST /api/auth/login` untuk mendapatkan `access_token`.
   - Kirim pada header:
     ```http
     Authorization: Bearer <access_token>
     ```
2. **API Key (`x-api-key`)** — digunakan untuk mengakses layanan aplikasi dan chatbot AI (`/api/chat`, rute kehadiran & tugas).
   - Buat API Key melalui `POST /api/api-keys` (menggunakan Bearer Token).
   - Kirim pada header:
     ```http
     x-api-key: <api_key>
     ```

---

## 📌 Daftar Endpoint Utama

| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Informasi status aplikasi |
| `GET` | `/api/health` | Public | Pemeriksaan kesehatan layanan API |
| `POST` | `/api/auth/register` | Public | Mendaftarkan akun pengguna baru |
| `POST` | `/api/auth/login` | Public | Login & mendapatkan `access_token` serta `refresh_token` |
| `POST` | `/api/auth/refresh` | Public | Memperbarui `access_token` |
| `POST` | `/api/auth/logout` | Bearer Token | Logout dan mencabut token |
| `GET` | `/api/profile` | Bearer Token | Mengambil profil pengguna |
| `PUT` | `/api/profile` | Bearer Token | Memperbarui profil pengguna |
| `POST` | `/api/api-keys` | Bearer Token | Membuat API Key baru |
| `GET` | `/api/api-keys` | Bearer Token | Melihat daftar API Key |
| `DELETE` | `/api/api-keys/:id` | Bearer Token | Menghapus / mencabut API Key |
| `POST` | `/api/chat` | `x-api-key` | Mengirim pesan ke chatbot HadirKu (OpenRouter AI) |

---

## 📅 Progress Pengerjaan (Riwayat GitHub)

| Tanggal | Fokus Pekerjaan | Status | Keterangan |
| :--- | :--- | :---: | :--- |
| **24 Des 2026** | Perancangan Model Tugas | ✅ Selesai | Penambahan model `Assignment` untuk data tugas perkuliahan. |
| **26 Des 2026** | Migrasi Sequelize ORM & API Key | ✅ Selesai | Penambahan model `AssignmentSubmission`, middleware koneksi DB & error handling, `verifyApiKey` pada rute assignment, controller API Key (`create`, `list`, `revoke`, `delete`), migrasi kueri penugasan & refaktorisasi controller (`auth`, `attendance`, `course`, `recapUser`) ke Sequelize ORM, serta penambahan `chatController`. |
| **28 Des 2026** | Keamanan, Swagger UI & Deployment | ✅ Selesai | Refaktorisasi `sessionController`, penambahan `apiKeyMiddleware`, `swagger.js` + custom CSS/JS Swagger UI, `vercel.json`, relasi model (`User`, `Course`, `Attendance`, `Assignment`, `RefreshToken`), `chat.html`, rute `apiKey` (JWT) & `chat` (API key), verifikasi token pada `logout`, pengaturan modul `pg`, endpoint root (`/`), dan perbaikan `sequelize.sync` agar hanya berjalan di lingkungan development. |

---

## ✅ Hasil Pengujian (Production)
Seluruh endpoint inti telah diuji pada `https://0114-hadir-ku-pws.vercel.app` menggunakan **Swagger UI** dan **Postman Collection (`HadirKu_0114_PWS`)**:
- `GET /api/health` → `200 OK`
- `POST /api/auth/login` → `200 OK`
- `GET /api/profile` → `200 OK`
- `PUT /api/profile` → `200 OK`
- `POST /api/chat` → `200 OK`

---

## 🚀 Menjalankan Secara Lokal

1. **Clone repository:**
   ```bash
   git clone [https://github.com/dimasprastyoaditama/0114_HadirKu_PWS.git](https://github.com/dimasprastyoaditama/0114_HadirKu_PWS.git)
   cd 0114_HadirKu_PWS
