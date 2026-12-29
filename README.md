# HadirKu REST API

Backend REST API untuk layanan manajemen kelas, sesi pertemuan, presensi mahasiswa, tugas, pengumpulan tugas, rekap kehadiran, profil pengguna, dan asisten chatbot AI **HadirKu**.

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
- **Autentikasi & Otorisasi (JWT):** Registrasi, login (`access_token` & `refresh_token`), refresh token, dan logout dengan verifikasi token (`authController`).
- **Manajemen Profil Pengguna:** Melihat dan memperbarui data profil pengguna yang sedang login (`GET`/`PUT /api/profile`).
- **Manajemen API Key:** Membuat, melihat daftar, mencabut (*revoke*), dan menghapus API Key (`x-api-key`) dengan proteksi JWT (`apiKeyController`, `apiKeyMiddleware`).
- **Manajemen Mata Kuliah (`Courses`):** Pengelolaan data mata kuliah menggunakan Sequelize ORM (`courseController`).
- **Manajemen Sesi Pertemuan (`Sessions`):** Pengelolaan sesi/pertemuan kelas menggunakan Sequelize ORM (`sessionController`).
- **Presensi Mahasiswa (`Attendance`):** Pencatatan dan pengelolaan data kehadiran mahasiswa (`attendanceController`).
- **Penugasan & Pengumpulan Tugas (`Assignments`):** Pengelolaan tugas perkuliahan dan pengumpulan tugas (`Assignment` & `AssignmentSubmission` model) dengan proteksi `verifyApiKey`.
- **Rekap Kehadiran (`Recap`):** Pengelolaan rekapitulasi data kehadiran mahasiswa (`recapUserController`).
- **Asisten Chatbot AI (`OpenRouter`):** Endpoint `/api/chat` untuk interaksi chatbot dengan konteks database (`chatController`), dilengkapi antarmuka web sederhana (`chat.html`).
- **Dokumentasi & Pengujian Interaktif:** Swagger UI (`/api-docs`) dengan custom CSS/JS dan autentikasi Bearer Token + API Key, serta koleksi Postman (`HadirKu_0114_PWS`) lengkap dengan *Saved Examples*.

---

## 🛠️ Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** PostgreSQL (Supabase) + Sequelize ORM
- **Keamanan & Middleware:** JWT (`Bearer Token`), API Key (`x-api-key`), middleware koneksi database & *error handling*
- **Integrasi AI:** OpenRouter API
- **Dokumentasi & Pengujian:** Swagger UI / OpenAPI & Postman
- **Deployment:** Vercel

---

## 🔐 Cara Penggunaan API (Autentikasi)
API ini menggunakan dua skema autentikasi:

1. **Bearer Token (JWT)** — digunakan untuk endpoint profil dan manajemen API Key (`/api/profile`, `/api/api-keys`).
   - Dapatkan `access_token` melalui `POST /api/auth/login`.
   - Kirim pada header:
     ```http
     Authorization: Bearer <access_token>
     ```
2. **API Key (`x-api-key`)** — digunakan untuk mengakses layanan aplikasi dan chatbot AI (`/api/chat`, rute kehadiran, tugas, dan layanan terkait).
   - Buat API Key melalui `POST /api/api-keys` (menggunakan Bearer Token).
   - Kirim pada header:
     ```http
     x-api-key: <api_key>
     ```

---

## 📌 Daftar Endpoint

### 1. Web App, Health & Status
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Landing Page Web HadirKu + Floating Chatbot AI |
| `GET` | `/login` | Public | Halaman Login & Registrasi Mahasiswa |
| `GET` | `/dashboard` / `/app` | Client JWT | Web App HadirKu terpadu (Dosen/Mahasiswa + AI Assistant) |
| `GET` | `/chat` / `/chat.html` | Public / JWT | Halaman penuh HadirKu Assistant |
| `GET` | `/api/status` | Public | Status server, versi, dan kesiapan OpenRouter AI |
| `GET` | `/api/health` | Public | Pemeriksaan kesehatan layanan API & PostgreSQL |

### 2. Autentikasi (`Auth`)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Mendaftarkan akun Mahasiswa (`*.ac.id`) |
| `POST` | `/api/auth/login` | Public | Login & mendapatkan `access_token` serta `refresh_token` |
| `POST` | `/api/auth/refresh` | Public | Memperbarui `access_token` menggunakan `refresh_token` |
| `POST` | `/api/auth/logout` | Bearer Token | Logout dan mencabut refresh token |

### 3. Profil (`Profile`)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/profile` | Bearer Token | Mengambil profil pengguna yang sedang login |
| `PUT` | `/api/profile` | Bearer Token | Memperbarui data profil pengguna |

### 4. Manajemen API Key (`API Keys`)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/api-keys` | Bearer Token | Membuat API Key baru |
| `GET` | `/api/api-keys` | Bearer Token | Melihat daftar API Key milik pengguna |
| `PATCH` | `/api/api-keys/:id/revoke` | Bearer Token | Mencabut (*revoke*) API Key |
| `DELETE` | `/api/api-keys/:id` | Bearer Token | Menghapus API Key |

### 5. Akademik — 5 Fitur CRUDS Lengkap
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` | `/api/courses` (`?search=`) | Bearer / `x-api-key` | Daftar/cari & tambah mata kuliah |
| `GET` / `PUT` / `DELETE` | `/api/courses/:id` | Bearer / `x-api-key` | Detail, ubah & hapus mata kuliah |
| `POST` / `DELETE` | `/api/courses/:id/enrollments` (`/:mahasiswaId`) | Bearer / `x-api-key` | Tambah & keluarkan peserta MK |
| `GET` / `POST` | `/api/sessions/course/:courseId` (`?search=`) | Bearer / `x-api-key` | Daftar/cari & buka sesi pertemuan |
| `PUT` / `DELETE` | `/api/sessions/:sessionId` | Bearer / `x-api-key` | Ubah & hapus sesi pertemuan |
| `GET` | `/api/attendances/session/:sessionId` (`?search=`) | Bearer / `x-api-key` | Daftar/cari presensi (auto-close sesi) |
| `POST` | `/api/attendances/session/:sessionId/checkin` | Bearer / `x-api-key` | Check-in mandiri (MAHASISWA) |
| `POST` | `/api/attendances/session/:sessionId/manual` | Bearer / `x-api-key` | Input/update manual presensi (DOSEN) |
| `DELETE` | `/api/attendances/:id` | Bearer / `x-api-key` | Hapus catatan presensi (DOSEN) |
| `GET` / `POST` | `/api/assignments/course/:courseId` (`?search=`) | Bearer / `x-api-key` | Daftar/cari & buat tugas |
| `GET` / `PUT` / `DELETE` | `/api/assignments/:id` | Bearer / `x-api-key` | Detail, ubah & hapus tugas |
| `POST` | `/api/assignments/:id/submit` | Bearer / `x-api-key` | Pengumpulan tugas (hard cutoff) |
| `GET` | `/api/recaps/course/:courseId` | Bearer / `x-api-key` | Rekap kehadiran MK (DOSEN) |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/users/students` (`?search=`, `/:id`) | Bearer / `x-api-key` | CRUDS akun mahasiswa (DOSEN) |

### 6. Chatbot AI (`OpenRouter`)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/chat` | Bearer / `x-api-key` | Chatbot personal sesuai konteks akun pengguna |
| `POST` | `/api/web-chat` | Public (rate-limited) | Chatbot publik untuk landing page web tanpa `x-api-key` |

---

## 📅 Progress Mingguan

| Tanggal | Fokus Pekerjaan | Status | Keterangan |
| :--- | :--- | :---: | :--- |
| **24 Des 2026** | Perancangan Model Tugas | ✅ Selesai | Penambahan model `Assignment` untuk data tugas perkuliahan. |
| **26 Des 2026** | Migrasi Sequelize ORM & API Key | ✅ Selesai | Penambahan model `AssignmentSubmission`, middleware koneksi DB & error handling, `verifyApiKey` pada rute assignment, controller API Key (`create`, `list`, `revoke`, `delete`), migrasi kueri penugasan & refaktorisasi controller (`auth`, `attendance`, `course`, `recapUser`) ke Sequelize ORM, serta penambahan `chatController`. |
| **28 Des 2026** | Keamanan, Swagger UI & Deployment | ✅ Selesai | Refaktorisasi `sessionController`, penambahan `apiKeyMiddleware`, `swagger.js` + custom CSS/JS Swagger UI, `vercel.json`, relasi model (`User`, `Course`, `Attendance`, `Assignment`, `RefreshToken`), `chat.html`, rute `apiKey` (JWT) & `chat` (API key), verifikasi token pada `logout`, pengaturan modul `pg`, endpoint root (`/`), dan perbaikan `sequelize.sync` agar hanya berjalan di lingkungan development. |
| **29 Des 2026** | Web App Terpadu, 5/5 CRUDS & Sinkronisasi SRS/Swagger | ✅ Selesai | Landing page `index.html`, halaman `login.html` & `dashboard.html` terpadu dengan HadirKu Assistant personal (JWT tanpa `x-api-key` manual), `verifyApiKeyOrToken`, endpoint publik `/api/web-chat` & `/api/status`, pelengkapan `?search=` pada Sesi/Presensi/Tugas & `DELETE /api/attendances/:id`, hardening register (`MAHASISWA`), validasi `updateStudent`, serta sinkronisasi `swagger.js`. |

---

## ✅ Hasil Pengujian (Production)
Pengujian endpoint inti pada `https://0114-hadir-ku-pws.vercel.app` menggunakan **Swagger UI** dan **Postman Collection (`HadirKu_0114_PWS`)**:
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
