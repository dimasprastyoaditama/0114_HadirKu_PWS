# HadirKu REST API

Backend REST API & Web App terpadu untuk layanan manajemen kelas, sesi pertemuan, presensi mahasiswa, tugas, pengumpulan tugas, rekap kehadiran, profil pengguna, dan asisten chatbot AI **HadirKu**.

---

## 1. Tautan Pengumpulan & Dokumentasi
- **Repository GitHub:** https://github.com/dimasprastyoaditama/0114_HadirKu_PWS
- **Live Web & Backend (Vercel):** https://0114-hadir-ku-pws.vercel.app
- **Entity Relationship Diagram (ERD):** [Link Google Docs ERD](https://docs.google.com/document/d/1DsGRzYH0W-mYzdzLKLamZ8cBfG0QUoVJaJqL6Kq_kGs/edit?usp=sharing)
- **Use Case Diagram:** [Link Google Docs Use Case](https://docs.google.com/document/d/1X4HkotRWRKSI1BV1_BZGAwExFZ2D7Abj82umMmZAOZg/edit?usp=sharing)

---

## 2. Fitur Utama & Tech Stack

### ✨ Fitur Utama
- **Autentikasi & Otorisasi (JWT):** Registrasi mandiri khusus `MAHASISWA` (`*.ac.id`), login (`access_token` & `refresh_token`), refresh token otomatis, dan logout dengan pencabutan token (`authController`).
- **Manajemen Profil Pengguna:** Melihat dan memperbarui biodata profil pengguna yang sedang login (`GET`/`PUT /api/profile`).
- **Manajemen API Key (`x-api-key`):** Membuat, melihat daftar, mencabut (*revoke*), dan menghapus API Key dengan proteksi JWT (`apiKeyController`, `apiKeyMiddleware`).
- **Manajemen Mata Kuliah (`Courses`):** CRUDS mata kuliah & pengelolaan peserta kelas (`courseController`).
- **Manajemen Sesi Pertemuan (`Sessions`):** CRUDS sesi kelas dengan mode `MANDIRI` & `ABSEN_PANGGIL`, pencarian (`?search=`), serta penutupan otomatis (*hard cutoff*) saat melewati jam tutup (`sessionController`).
- **Presensi Mahasiswa (`Attendances`):** Check-in mandiri Mahasiswa, input/update manual & hapus catatan presensi Dosen, serta pencarian (`?search=`) (`attendanceController`).
- **Penugasan & Pengumpulan Tugas (`Assignments`):** CRUDS tugas dengan pencarian (`?search=`) serta pengumpulan tugas Mahasiswa dengan *hard cutoff* waktu buka & deadline (`assignmentController`).
- **Rekap Kehadiran (`Recaps`) & Ekspor Lokal:** Rekap kehadiran per mata kuliah khusus Dosen (`recapUserController`) dengan ekspor `.CSV` dan `.TXT` di Web App.
- **HadirKu Assistant (OpenRouter AI):** Chatbot AI terintegrasi di Web App (JWT personal di `/dashboard` via `/api/chat` & chatbot publik di `/` via `/api/web-chat` tanpa perlu memasukkan `x-api-key` secara manual).
- **Antarmuka Web Terpadu:** Landing page (`/`), Login & Register (`/login`), Dashboard Dosen/Mahasiswa (`/dashboard`), dan halaman penuh Chatbot (`/chat`).
- **Dokumentasi & Pengujian Interaktif:** Swagger UI (`/api-docs`) dengan autentikasi `BearerAuth` + `ApiKeyAuth`, serta koleksi Postman (`HadirKu_0114_PWS`).

### 🛠️ Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** PostgreSQL (Supabase) + Sequelize ORM (9 model berelasi)
- **Keamanan & Middleware:** JWT (`Bearer Token`), `bcrypt`, API Key (`x-api-key`), middleware gabungan `verifyApiKeyOrToken`, RBAC (`requireRole`), koneksi DB & *error handling*
- **Integrasi AI:** OpenRouter API
- **Dokumentasi & Pengujian:** Swagger UI / OpenAPI 3.0 & Postman
- **Frontend Web Client:** HTML, CSS, JavaScript (Landing Page, Login, Dashboard, Chatbot)
- **Deployment:** Vercel

---

## 3. Cara Penggunaan API & Daftar Endpoint

### 🔐 Autentikasi
1. **Bearer Token (JWT)** — berlaku untuk **seluruh endpoint terproteksi** (profil, API Key, mata kuliah, sesi, presensi, tugas, rekap, data mahasiswa, dan `/api/chat`).
   - Dapatkan `access_token` melalui `POST /api/auth/login`.
   - Kirim header:
     ```http
     Authorization: Bearer <access_token>
     ```
2. **API Key (`x-api-key`)** — didukung pada seluruh endpoint akademik dan `/api/chat` melalui middleware `verifyApiKeyOrToken` (untuk integrasi eksternal & pengujian Postman/PWS).
   - Buat API Key melalui `POST /api/api-keys` (menggunakan Bearer Token) atau menu **API Keys (PWS)** di Dashboard Web.
   - Kirim header:
     ```http
     x-api-key: <api_key>
     ```

### 📌 Daftar Endpoint

#### Web App, Health & Status
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Landing Page Web HadirKu + Floating Chatbot AI |
| `GET` | `/login` | Public | Halaman Login & Registrasi Mahasiswa |
| `GET` | `/dashboard` / `/app` | Client JWT | Web App HadirKu terpadu (Dosen/Mahasiswa + AI Assistant) |
| `GET` | `/chat` / `/chat.html` | Public / JWT | Halaman penuh HadirKu Assistant |
| `GET` | `/api/status` | Public | Status server, versi, dan kesiapan OpenRouter AI |
| `GET` | `/api/health` | Public | Pemeriksaan kesehatan layanan API & PostgreSQL |

#### Autentikasi (`Auth`)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Mendaftarkan akun Mahasiswa (`*.ac.id`) |
| `POST` | `/api/auth/login` | Public | Login & mendapatkan `access_token` serta `refresh_token` |
| `POST` | `/api/auth/refresh` | Public | Memperbarui `access_token` menggunakan `refresh_token` |
| `POST` | `/api/auth/logout` | Bearer Token | Logout dan mencabut refresh token |

#### Profil & API Keys
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` / `PUT` | `/api/profile` | Bearer Token | Melihat dan memperbarui profil pengguna |
| `POST` / `GET` | `/api/api-keys` | Bearer Token | Membuat dan melihat daftar API Key |
| `PATCH` | `/api/api-keys/:id/revoke` | Bearer Token | Mencabut (*revoke*) API Key |
| `DELETE` | `/api/api-keys/:id` | Bearer Token | Menghapus API Key |

#### Akademik — 5 Fitur CRUDS Lengkap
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
| `POST` | `/api/assignments/:id/submit` | Bearer / `x-api-key` | Pengumpulan tugas (*hard cutoff*) |
| `GET` | `/api/recaps/course/:courseId` | Bearer / `x-api-key` | Rekap kehadiran MK (DOSEN) |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/users/students` (`?search=`, `/:id`) | Bearer / `x-api-key` | CRUDS akun mahasiswa (DOSEN) |

#### Chatbot AI (`OpenRouter`)
| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/chat` | Bearer / `x-api-key` | Chatbot personal sesuai konteks akun pengguna |
| `POST` | `/api/web-chat` | Public (rate-limited) | Chatbot publik untuk landing page web tanpa `x-api-key` |

---

## 4. Progress Mingguan (Weekly Progress)

Berikut adalah linimasa pengembangan proyek **HadirKu PWS** yang direkonstruksi secara riil berdasarkan riwayat *git commit*:

### 📅 Minggu 1 (22 Des 2026 – 28 Des 2026)

- **Inisialisasi & Koneksi Cloud Database** (`22 Des 2026` — 1 commit): Penambahan konfigurasi koneksi **PostgreSQL (Supabase)** menggunakan **Sequelize ORM**.
- **Perancangan 9 Model Database & Dependensi** (`24 Des 2026` — 9 commit): Konfigurasi dependensi & koneksi Sequelize PostgreSQL serta pembuatan model `User`, `ApiKey`, `RefreshToken`, `Course`, `CourseEnrollment`, `ClassSession`, `Attendance`, dan `Assignment`.
- **Migrasi Sequelize ORM, Middleware & API Key** (`26 Des 2026` — 10 commit): Penambahan model `AssignmentSubmission`, middleware koneksi DB & *error handling*, proteksi `verifyApiKey` pada rute assignment, `apiKeyController` (`create`, `list`, `revoke`, `delete`), refaktorisasi `authController`, `courseController`, `attendanceController`, dan `recapUserController` ke Sequelize ORM, migrasi kueri penugasan, serta penambahan `chatController`.
- **Relasi Model, Keamanan & Dokumentasi Swagger** (`28 Des 2026` — 16 commit, termasuk `9943943`): Refaktorisasi `sessionController`, penambahan `apiKeyMiddleware`, konfigurasi `swagger.js` + custom CSS/JS Swagger UI (`/api-docs`), konfigurasi `vercel.json`, pendefinisian relasi antarmodel (`User`, `Course`, `Attendance`, `Assignment`, `RefreshToken`), pembuatan `chat.html`, rute `apiKey` (JWT) & `chat` (API key), verifikasi token pada `logout`, pengaturan modul `pg`, endpoint root (`/`), perbaikan `sequelize.sync` khusus development, dan pembaruan `README.md`.

### 📅 Minggu 2 (29 Des 2026)

- **Landing Page Web & Integrasi Chatbot Publik** ( `75cb948`, `6846efc`, `710df0f`, `88e1797`, `b2187cc`, `55899db` ): Perbaikan pengaturan *static file* & route root (`/`), penambahan endpoint `GET /api/status` & `POST /api/web-chat`, *rate limiting*, sanitasi riwayat & konteks tambahan chatbot, serta pembaruan tampilan `index.html` dan `chat.html` lengkap dengan *quick prompts*.
- **Web App Terpadu & Autentikasi Gabungan** ( `0c86cbc`, `0cc716e`, `9e0ac92`, `934160a`, `5646257` ): Penambahan route `/login`, `/dashboard`, dan `/app`, middleware `verifyApiKeyOrToken` (mendukung `x-api-key` atau JWT Bearer), refaktorisasi `getSessionAttendances` agar memfilter data berdasarkan peran pengguna, penambahan halaman `login.html`, tautan autentikasi, serta pembaruan navigasi dan penanganan sesi chatbot.
- **Pelengkapan 5/5 CRUDS, Data Awal & Perbaikan UI** ( `6f761b3`, `bd22c16`, `2f77a8c`, `6d84c1d` ): Implementasi pencarian (`?search=`) untuk tugas & sesi serta endpoint `DELETE /api/attendances/:id`, pembaruan dokumentasi endpoint di `README.md`, penyesuaian email data awal agar konsisten, dan perbaikan *event listener* untuk penanganan *string ID* pada operasi course, attendance, assignment, dan student.

---

## 5. Hasil Pengujian (Production)

Pengujian endpoint inti pada `https://0114-hadir-ku-pws.vercel.app` menggunakan **Swagger UI**, **Web App**, dan **Postman Collection (`HadirKu_0114_PWS`)**:
- `GET /api/status` → `200 OK`
- `GET /api/health` → `200 OK`
- `POST /api/auth/login` → `200 OK`
- `GET /api/profile` → `200 OK`
- `PUT /api/profile` → `200 OK`
- `POST /api/chat` → `200 OK`
- `POST /api/web-chat` → `200 OK`

---

## 6. Menjalankan Secara Lokal

1. **Clone repository:**
   ```bash
   git clone https://github.com/dimasprastyoaditama/0114_HadirKu_PWS.git
   cd 0114_HadirKu_PWS
   ```

2. **Install dependensi:**
   ```bash
   npm install
   ```

3. **Konfigurasi file `.env`:**
   ```env
   PORT=3000
   NODE_ENV=development
   DATABASE_URL=postgresql://<user>:<password>@<host>:5432/<dbname>
   JWT_ACCESS_SECRET=<rahasia_access_token>
   JWT_REFRESH_SECRET=<rahasia_refresh_token>
   OPENROUTER_API_KEY=<api_key_openrouter>
   OPENROUTER_MODEL=meta-llama/llama-3.2-3b-instruct:free
   APP_URL=http://localhost:3000
   ```

4. **Jalankan server:**
   ```bash
   npm run dev
   ```
   Akses di `http://localhost:3000` (Web App), `http://localhost:3000/api-docs` (Swagger UI), dan `http://localhost:3000/api/health` (Health Check).
