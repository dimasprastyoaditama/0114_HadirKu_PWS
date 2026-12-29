const swaggerJSDoc = require('swagger-jsdoc');

module.exports = swaggerJSDoc({
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'HadirKu REST API',
      version: '1.0.0',
      description: 'API layanan manajemen kelas, presensi, tugas, dan chatbot HadirKu.',
    },
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT untuk autentikasi pengguna dan manajemen profil/API key.',
        },
        ApiKeyAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-api-key',
          description: 'API Key untuk akses layanan aplikasi dan chatbot.',
        },
      },
      schemas: {
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'nama_lengkap'],
          properties: {
            email: { type: 'string', format: 'email', example: 'mahasiswa@umy.ac.id' },
            password: { type: 'string', format: 'password', example: 'password123' },
            nama_lengkap: { type: 'string', example: 'Nama Mahasiswa' },
            nim_nidn: { type: 'string', example: '2024010001' },
            prodi: { type: 'string', example: 'Informatika' },
          },
          description: 'Pendaftaran mandiri selalu membuat akun dengan peran MAHASISWA.',
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', example: 'mahasiswa@umy.ac.id' },
            password: { type: 'string', format: 'password', example: 'password123' },
          },
        },
        RefreshTokenRequest: {
          type: 'object',
          properties: {
            refresh_token: { type: 'string' },
            refreshToken: { type: 'string' },
          },
          description: 'Kirim refresh_token atau refreshToken.',
        },
        LogoutRequest: {
          type: 'object',
          properties: {
            refresh_token: { type: 'string' },
            refreshToken: { type: 'string' },
          },
          description: 'Refresh token opsional; dapat dikirim sebagai refresh_token atau refreshToken.',
        },
        ProfileUpdateRequest: {
          type: 'object',
          properties: {
            nama_lengkap: { type: 'string', example: 'Nama Lengkap' },
            nim_nidn: { type: 'string', example: '2024010001' },
            prodi: { type: 'string', example: 'Informatika' },
            password: { type: 'string', format: 'password' },
          },
        },
        ApiKeyCreateRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Aplikasi Android' },
            expires_at: { type: 'string', format: 'date-time', nullable: true },
          },
        },
        CourseRequest: {
          type: 'object',
          required: ['kode_mk', 'nama_mk', 'semester'],
          properties: {
            kode_mk: { type: 'string', example: 'IF101' },
            nama_mk: { type: 'string', example: 'Pemrograman Dasar' },
            sks: { type: 'integer', example: 3 },
            semester: { type: 'string', example: 'Ganjil 2026/2027' },
            ruang: { type: 'string', example: 'Lab 1', nullable: true },
            jadwal_hari_jam: { type: 'string', example: 'Senin 08:00-10:30', nullable: true },
          },
        },
        CourseUpdateRequest: {
          type: 'object',
          properties: {
            kode_mk: { type: 'string', example: 'IF101' },
            nama_mk: { type: 'string', example: 'Pemrograman Dasar' },
            sks: { type: 'integer', example: 3 },
            semester: { type: 'string', example: 'Ganjil 2026/2027' },
            ruang: { type: 'string', example: 'Lab 1', nullable: true },
            jadwal_hari_jam: { type: 'string', example: 'Senin 08:00-10:30', nullable: true },
          },
        },
        EnrollmentRequest: {
          type: 'object',
          properties: {
            mahasiswa_id: { type: 'integer', example: 12 },
            identifier: { type: 'string', example: '2024010001 atau mahasiswa@umy.ac.id' },
          },
          description: 'Isi mahasiswa_id atau identifier (NIM/email mahasiswa).',
        },
        SessionRequest: {
          type: 'object',
          required: ['pertemuan_ke', 'topik', 'hari_tanggal', 'jam_buka', 'jam_tutup'],
          properties: {
            pertemuan_ke: { type: 'integer', example: 1 },
            topik: { type: 'string', example: 'Pengenalan Pemrograman' },
            hari_tanggal: { type: 'string', format: 'date', example: '2026-09-01' },
            jam_buka: { type: 'string', example: '08:00:00' },
            jam_tutup: { type: 'string', example: '10:00:00' },
            mode_presensi: { type: 'string', enum: ['MANDIRI', 'ABSEN_PANGGIL'], example: 'MANDIRI' },
            status: { type: 'string', enum: ['OPEN', 'CLOSED'], example: 'OPEN' },
          },
        },
        SessionUpdateRequest: {
          type: 'object',
          properties: {
            pertemuan_ke: { type: 'integer', example: 1 },
            topik: { type: 'string', example: 'Pengenalan Pemrograman' },
            hari_tanggal: { type: 'string', format: 'date', example: '2026-09-01' },
            jam_buka: { type: 'string', example: '08:00:00' },
            jam_tutup: { type: 'string', example: '10:00:00' },
            mode_presensi: { type: 'string', enum: ['MANDIRI', 'ABSEN_PANGGIL'], example: 'MANDIRI' },
            status: { type: 'string', enum: ['OPEN', 'CLOSED'], example: 'OPEN' },
          },
        },
        ManualAttendanceRequest: {
          type: 'object',
          required: ['mahasiswa_id', 'status'],
          properties: {
            mahasiswa_id: { type: 'integer', example: 12 },
            status: { type: 'string', enum: ['HADIR', 'IZIN', 'SAKIT', 'ALPA'] },
            catatan: { type: 'string', nullable: true },
          },
        },
        AssignmentRequest: {
          type: 'object',
          required: ['judul', 'waktu_buka', 'deadline_at'],
          properties: {
            judul: { type: 'string', example: 'Tugas 1' },
            instruksi: { type: 'string', nullable: true, example: 'Kerjakan soal pada lampiran.' },
            waktu_buka: { type: 'string', format: 'date-time' },
            deadline_at: { type: 'string', format: 'date-time' },
          },
        },
        AssignmentUpdateRequest: {
          type: 'object',
          properties: {
            judul: { type: 'string', example: 'Tugas 1' },
            instruksi: { type: 'string', nullable: true, example: 'Kerjakan soal pada lampiran.' },
            waktu_buka: { type: 'string', format: 'date-time' },
            deadline_at: { type: 'string', format: 'date-time' },
          },
        },
        AssignmentSubmissionRequest: {
          type: 'object',
          required: ['berkas_atau_tautan'],
          properties: {
            berkas_atau_tautan: { type: 'string', example: 'https://example.com/tugas.pdf' },
            catatan_mhs: { type: 'string', nullable: true },
          },
        },
        StudentCreateRequest: {
          type: 'object',
          required: ['email', 'nama_lengkap', 'nim_nidn'],
          properties: {
            email: { type: 'string', format: 'email', example: 'mahasiswa@umy.ac.id' },
            password: { type: 'string', format: 'password' },
            nama_lengkap: { type: 'string', example: 'Nama Mahasiswa' },
            nim_nidn: { type: 'string', example: '2024010001' },
            prodi: { type: 'string', example: 'Informatika' },
          },
        },
        StudentUpdateRequest: {
          type: 'object',
          required: ['email', 'nama_lengkap', 'nim_nidn'],
          properties: {
            email: { type: 'string', format: 'email' },
            nama_lengkap: { type: 'string' },
            nim_nidn: { type: 'string' },
            prodi: { type: 'string', nullable: true },
            password: { type: 'string', format: 'password', nullable: true },
          },
        },
        ChatRequest: {
          type: 'object',
          required: ['message'],
          properties: {
            message: { type: 'string', example: 'Kapan jadwal kuliah saya berikutnya?' },
          },
        },
      },
    },
    paths: {
      '/api/status': {
        get: {
          tags: ['Health'],
          summary: 'Status publik layanan HadirKu REST API & kesiapan AI',
          responses: {
            200: { description: 'Metadata status server.' },
          },
        },
      },
      '/api/health': {
        get: {
          tags: ['Health'],
          summary: 'Periksa status layanan API',
          responses: {
            200: {
              description: 'Layanan aktif.',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'OK' },
                      app: { type: 'string', example: 'HadirKu REST API' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Daftarkan akun pengguna',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
          },
          responses: {
            201: { description: 'Registrasi berhasil.' },
            400: { description: 'Email, password, nama lengkap, atau domain email tidak valid.' },
            409: { description: 'Email sudah terdaftar.' },
          },
        },
      },
      '/api/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login dan dapatkan access token serta refresh token',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
          },
          responses: {
            200: { description: 'Login berhasil; mengembalikan access_token, refresh_token, dan data user.' },
            400: { description: 'Email dan password wajib diisi.' },
            401: { description: 'Email atau password salah.' },
          },
        },
      },
      '/api/auth/refresh': {
        post: {
          tags: ['Auth'],
          summary: 'Perbarui access token',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/RefreshTokenRequest' } } },
          },
          responses: {
            200: { description: 'Access token baru berhasil dibuat.' },
            401: { description: 'Refresh token tidak dikirim.' },
            403: { description: 'Refresh token tidak valid atau kedaluwarsa.' },
          },
        },
      },
      '/api/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Logout dan cabut refresh token bila disediakan',
          security: [{ BearerAuth: [] }],
          requestBody: {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LogoutRequest' } } },
          },
          responses: {
            200: { description: 'Logout berhasil.' },
            401: { description: 'Access token tidak ada atau kedaluwarsa.' },
          },
        },
      },
      '/api/profile': {
        get: {
          tags: ['Profile'],
          summary: 'Dapatkan profil pengguna yang sedang login',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'Profil pengguna.' },
            401: { description: 'Access token tidak ada atau kedaluwarsa.' },
          },
        },
        put: {
          tags: ['Profile'],
          summary: 'Perbarui profil pengguna yang sedang login',
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ProfileUpdateRequest' } } },
          },
          responses: {
            200: { description: 'Profil berhasil diperbarui.' },
            401: { description: 'Access token tidak ada atau kedaluwarsa.' },
          },
        },
      },
      '/api/api-keys': {
        get: {
          tags: ['API Keys'],
          summary: 'Lihat daftar API key milik pengguna',
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: 'Daftar API key; nilai key rahasia tidak dikembalikan.' },
            401: { description: 'Access token tidak ada atau kedaluwarsa.' },
          },
        },
        post: {
          tags: ['API Keys'],
          summary: 'Buat API key baru',
          description: 'API key lengkap hanya ditampilkan pada respons pembuatan ini.',
          security: [{ BearerAuth: [] }],
          requestBody: {
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ApiKeyCreateRequest' } } },
          },
          responses: {
            201: { description: 'API key berhasil dibuat.' },
            401: { description: 'Access token tidak ada atau kedaluwarsa.' },
          },
        },
      },
      '/api/api-keys/{id}/revoke': {
        patch: {
          tags: ['API Keys'],
          summary: 'Nonaktifkan API key',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'API key berhasil dinonaktifkan.' },
            401: { description: 'Access token tidak ada atau kedaluwarsa.' },
            404: { description: 'API key tidak ditemukan.' },
          },
        },
      },
      '/api/api-keys/{id}': {
        delete: {
          tags: ['API Keys'],
          summary: 'Hapus API key secara permanen',
          security: [{ BearerAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'API key berhasil dihapus.' },
            401: { description: 'Access token tidak ada atau kedaluwarsa.' },
            404: { description: 'API key tidak ditemukan.' },
          },
        },
      },
      '/api/courses': {
        get: {
          tags: ['Courses'],
          summary: 'Lihat daftar mata kuliah',
          description: 'Hasil dibatasi sesuai pengguna yang terautentikasi.',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari kode, nama, atau ruang mata kuliah.' },
            { name: 'semester', in: 'query', schema: { type: 'string' } },
          ],
          responses: {
            200: { description: 'Daftar mata kuliah.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
          },
        },
        post: {
          tags: ['Courses'],
          summary: 'Buat mata kuliah (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CourseRequest' } } },
          },
          responses: {
            201: { description: 'Mata kuliah berhasil dibuat.' },
            400: { description: 'Field wajib tidak valid atau belum diisi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            409: { description: 'Kode mata kuliah sudah terdaftar.' },
          },
        },
      },
      '/api/courses/{id}': {
        get: {
          tags: ['Courses'],
          summary: 'Lihat detail mata kuliah',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Detail mata kuliah beserta peserta.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
            404: { description: 'Mata kuliah tidak ditemukan.' },
          },
        },
        put: {
          tags: ['Courses'],
          summary: 'Perbarui mata kuliah milik dosen (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/CourseUpdateRequest' } } },
          },
          responses: {
            200: { description: 'Mata kuliah berhasil diperbarui.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid, peran bukan DOSEN, atau mata kuliah bukan milik pengguna.' },
            404: { description: 'Mata kuliah tidak ditemukan.' },
          },
        },
        delete: {
          tags: ['Courses'],
          summary: 'Hapus mata kuliah milik dosen (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Mata kuliah berhasil dihapus.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid, peran bukan DOSEN, atau mata kuliah bukan milik pengguna.' },
            404: { description: 'Mata kuliah tidak ditemukan.' },
          },
        },
      },
      '/api/courses/{id}/enrollments': {
        post: {
          tags: ['Courses'],
          summary: 'Daftarkan mahasiswa ke mata kuliah (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, description: 'ID mata kuliah.', schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/EnrollmentRequest' } } },
          },
          responses: {
            201: { description: 'Mahasiswa berhasil didaftarkan.' },
            400: { description: 'ID mahasiswa atau identifier wajib diisi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Mahasiswa tidak ditemukan.' },
            409: { description: 'Mahasiswa sudah terdaftar di mata kuliah.' },
          },
        },
      },
      '/api/courses/{id}/enrollments/{mahasiswaId}': {
        delete: {
          tags: ['Courses'],
          summary: 'Keluarkan mahasiswa dari mata kuliah (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [
            { name: 'id', in: 'path', required: true, description: 'ID mata kuliah.', schema: { type: 'integer' } },
            { name: 'mahasiswaId', in: 'path', required: true, schema: { type: 'integer' } },
          ],
          responses: {
            200: { description: 'Mahasiswa berhasil dikeluarkan dari kelas.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Peserta tidak ditemukan di kelas.' },
          },
        },
      },
      '/api/sessions/course/{courseId}': {
        get: {
          tags: ['Sessions'],
          summary: 'Lihat & cari sesi pertemuan suatu mata kuliah',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [
            { name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari topik, tanggal, mode, atau status sesi.' },
          ],
          responses: {
            200: { description: 'Daftar sesi dan ringkasan presensi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
          },
        },
        post: {
          tags: ['Sessions'],
          summary: 'Buat sesi pertemuan (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SessionRequest' } } },
          },
          responses: {
            201: { description: 'Sesi pertemuan berhasil dibuat.' },
            400: { description: 'Field sesi wajib tidak diisi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
          },
        },
      },
      '/api/sessions/{sessionId}': {
        put: {
          tags: ['Sessions'],
          summary: 'Perbarui sesi pertemuan (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/SessionUpdateRequest' } } },
          },
          responses: {
            200: { description: 'Sesi pertemuan berhasil diperbarui.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Sesi pertemuan tidak ditemukan.' },
          },
        },
        delete: {
          tags: ['Sessions'],
          summary: 'Hapus sesi pertemuan (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Sesi pertemuan berhasil dihapus.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Sesi pertemuan tidak ditemukan.' },
          },
        },
      },
      '/api/attendances/session/{sessionId}': {
        get: {
          tags: ['Attendances'],
          summary: 'Lihat & cari presensi peserta pada sesi',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [
            { name: 'sessionId', in: 'path', required: true, schema: { type: 'integer' } },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari nama, NIM, atau status kehadiran.' },
          ],
          responses: {
            200: { description: 'Data sesi dan presensi peserta.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
            404: { description: 'Sesi pertemuan tidak ditemukan.' },
          },
        },
      },
      '/api/attendances/session/{sessionId}/checkin': {
        post: {
          tags: ['Attendances'],
          summary: 'Lakukan presensi mandiri (khusus MAHASISWA)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Presensi mandiri berhasil dicatat.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid, peran bukan MAHASISWA, sesi tertutup/bukan mode mandiri, atau mahasiswa tidak terdaftar.' },
            404: { description: 'Sesi pertemuan tidak ditemukan.' },
          },
        },
      },
      '/api/attendances/session/{sessionId}/manual': {
        post: {
          tags: ['Attendances'],
          summary: 'Catat atau perbarui presensi mahasiswa (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ManualAttendanceRequest' } } },
          },
          responses: {
            200: { description: 'Status kehadiran berhasil diperbarui.' },
            400: { description: 'mahasiswa_id atau status tidak valid.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
          },
        },
      },
      '/api/attendances/{id}': {
        delete: {
          tags: ['Attendances'],
          summary: 'Hapus catatan presensi (khusus DOSEN pemilik MK)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Data presensi berhasil dihapus.' },
            401: { description: 'Autentikasi tidak disertakan atau tidak valid.' },
            403: { description: 'Akses ditolak.' },
            404: { description: 'Data presensi tidak ditemukan.' },
          },
        },
      },
      '/api/assignments/course/{courseId}': {
        get: {
          tags: ['Assignments'],
          summary: 'Lihat & cari daftar tugas pada mata kuliah',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [
            { name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } },
            { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari judul, instruksi, atau status tugas.' },
          ],
          responses: {
            200: { description: 'Daftar tugas dan informasi pengumpulan sesuai peran pengguna.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
          },
        },
        post: {
          tags: ['Assignments'],
          summary: 'Buat tugas pada mata kuliah (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AssignmentRequest' } } },
          },
          responses: {
            201: { description: 'Tugas berhasil dibuat.' },
            400: { description: 'Judul, waktu buka, atau deadline wajib tidak diisi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
          },
        },
      },
      '/api/assignments/{id}': {
        get: {
          tags: ['Assignments'],
          summary: 'Lihat detail tugas dan data pengumpulan',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Detail tugas beserta data pengumpulan yang sesuai peran.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
            404: { description: 'Tugas tidak ditemukan.' },
          },
        },
        put: {
          tags: ['Assignments'],
          summary: 'Perbarui tugas (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AssignmentUpdateRequest' } } },
          },
          responses: {
            200: { description: 'Tugas berhasil diperbarui.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Tugas tidak ditemukan.' },
          },
        },
        delete: {
          tags: ['Assignments'],
          summary: 'Hapus tugas (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Tugas berhasil dihapus.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Tugas tidak ditemukan.' },
          },
        },
      },
      '/api/assignments/{id}/submit': {
        post: {
          tags: ['Assignments'],
          summary: 'Kumpulkan tugas (khusus MAHASISWA)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/AssignmentSubmissionRequest' } } },
          },
          responses: {
            200: { description: 'Tugas berhasil dikumpulkan.' },
            400: { description: 'Berkas atau tautan tugas wajib diisi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid, peran bukan MAHASISWA, atau tenggat sudah berakhir.' },
            404: { description: 'Tugas tidak ditemukan.' },
          },
        },
      },
      '/api/recaps/course/{courseId}': {
        get: {
          tags: ['Recaps'],
          summary: 'Lihat rekap kehadiran mahasiswa pada mata kuliah',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'courseId', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Rekap kehadiran mahasiswa dan total pertemuan.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
            404: { description: 'Mata kuliah tidak ditemukan.' },
          },
        },
      },
      '/api/users/students': {
        get: {
          tags: ['Recaps'],
          summary: 'Lihat daftar mahasiswa (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'search', in: 'query', schema: { type: 'string' }, description: 'Cari berdasarkan nama, NIM, atau email.' }],
          responses: {
            200: { description: 'Daftar mahasiswa.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
          },
        },
        post: {
          tags: ['Recaps'],
          summary: 'Buat akun mahasiswa (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/StudentCreateRequest' } } },
          },
          responses: {
            201: { description: 'Akun mahasiswa berhasil dibuat.' },
            400: { description: 'Email, nama lengkap, atau NIM tidak valid/tidak diisi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            409: { description: 'Email atau NIM sudah terdaftar.' },
          },
        },
      },
      '/api/users/students/{id}': {
        put: {
          tags: ['Recaps'],
          summary: 'Perbarui data mahasiswa (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/StudentUpdateRequest' } } },
          },
          responses: {
            200: { description: 'Data mahasiswa berhasil diperbarui.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Data mahasiswa tidak ditemukan.' },
            409: { description: 'Email atau NIM sudah terdaftar.' },
          },
        },
        delete: {
          tags: ['Recaps'],
          summary: 'Hapus akun mahasiswa (khusus DOSEN)',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
          responses: {
            200: { description: 'Akun mahasiswa berhasil dihapus.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau peran bukan DOSEN.' },
            404: { description: 'Data mahasiswa tidak ditemukan.' },
          },
        },
      },
      '/api/chat': {
        post: {
          tags: ['Chat'],
          summary: 'Kirim pesan ke HadirKu Assistant',
          security: [{ BearerAuth: [] }, { ApiKeyAuth: [] }],
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ChatRequest' } } },
          },
          responses: {
            200: { description: 'Respons dari HadirKu Assistant.' },
            400: { description: 'Pesan wajib diisi.' },
            401: { description: 'API key tidak disertakan.' },
            403: { description: 'API key tidak valid atau kedaluwarsa.' },
          },
        },
      },
      '/api/web-chat': {
        post: {
          tags: ['Chat'],
          summary: 'Kirim pesan publik ke HadirKu Assistant (UI Web tanpa x-api-key)',
          requestBody: {
            required: true,
            content: { 'application/json': { schema: { $ref: '#/components/schemas/ChatRequest' } } },
          },
          responses: {
            200: { description: 'Respons dari HadirKu Assistant.' },
            400: { description: 'Pesan wajib diisi atau terlalu panjang.' },
            429: { description: 'Terlalu banyak permintaan dalam waktu singkat.' },
          },
        },
      },
    },
  },
  apis: [],
});
