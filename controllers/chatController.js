const { Course, Assignment, ClassSession, User } = require('../models');

const DEFAULT_MODEL = 'meta-llama/llama-3.2-3b-instruct:free';
const MAX_HISTORY_MESSAGES = 6;
const WEB_CHAT_WINDOW_MS = 60 * 1000;
const WEB_CHAT_MAX_REQUESTS = 20;
const webChatRateBuckets = new Map();

function isWebChatRateLimited(ipKey) {
  const now = Date.now();
  const bucket = webChatRateBuckets.get(ipKey);
  if (!bucket || now > bucket.resetAt) {
    webChatRateBuckets.set(ipKey, { count: 1, resetAt: now + WEB_CHAT_WINDOW_MS });
    return false;
  }
  if (bucket.count >= WEB_CHAT_MAX_REQUESTS) {
    return true;
  }
  bucket.count += 1;
  return false;
}

function sanitizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (item) =>
        item &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string' &&
        item.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 1000),
    }));
}

async function askOpenRouter({ message, contextLines, history = [] }) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    const err = new Error('OPENROUTER_API_KEY belum dikonfigurasi di Environment Variable server.');
    err.statusCode = 500;
    throw err;
  }

  const systemPrompt = `Kamu adalah HadirKu Assistant, asisten virtual cerdas untuk aplikasi presensi digital & manajemen kelas perkuliahan HadirKu (UMY).
Informasi fitur utama HadirKu:
- Autentikasi JWT (Access Token & Refresh Token) untuk Dosen & Mahasiswa menggunakan email akademik *.ac.id.
- Manajemen Mata Kuliah (CRUDS Dosen; Read & Search Mahasiswa).
- Sesi Kelas dengan 2 mode presensi: Presensi Mandiri (MANDIRI, mahasiswa check-in saat sesi OPEN sebelum jam tutup) dan Absen Panggil (ABSEN_PANGGIL, dicatat langsung oleh Dosen dengan status HADIR/IZIN/SAKIT/ALPA).
- Hard cutoff otomatis pada presensi sesi dan pengumpulan tugas begitu melewati tanggal/jam tutup atau deadline.
- Ekspor & manajemen berkas lokal rekap kehadiran (.CSV / .TXT) di folder Downloads perangkat Android.
- Pengelolaan biodata mandiri & data mahasiswa oleh Dosen.

Jawablah dengan bahasa Indonesia yang ramah, ringkas, terstruktur, dan jelas.
Jangan pernah mengarang data pribadi pengguna atau membocorkan rahasia sistem.
Gunakan konteks data berikut jika relevan dengan pertanyaan pengguna:
${contextLines.join('\n')}`;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...sanitizeHistory(history),
    { role: 'user', content: message.trim() },
  ];

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
      'X-Title': '0114_HadirKu_PWS',
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL,
      messages,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    const err = new Error('Gagal mendapatkan respons dari OpenRouter.');
    err.statusCode = response.status;
    err.details = data;
    throw err;
  }

  const reply =
    data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content
      ? data.choices[0].message.content.trim()
      : 'Maaf, saya tidak dapat menghasilkan jawaban saat ini.';

  return { reply, model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL };
}

// Endpoint eksternal terproteksi x-api-key: POST /api/chat
exports.chat = async (req, res) => {
  try {
    const { message, history } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Pesan (message) wajib diisi.',
      });
    }

    const contextLines = [];
    if (req.user.role === 'DOSEN') {
      const courses = await Course.findAll({
        where: { dosen_id: req.user.id },
        attributes: ['id', 'kode_mk', 'nama_mk', 'semester', 'ruang', 'jadwal_hari_jam'],
        limit: 10,
      });
      contextLines.push(`Role user: DOSEN (${req.user.nama_lengkap})`);
      contextLines.push(`Mata kuliah yang diampu: ${JSON.stringify(courses)}`);
    } else {
      const courses = await Course.findAll({
        include: [
          {
            model: User,
            as: 'students',
            where: { id: req.user.id },
            attributes: [],
            through: { attributes: [] },
          },
        ],
        attributes: ['id', 'kode_mk', 'nama_mk', 'semester', 'ruang', 'jadwal_hari_jam'],
        limit: 10,
      });
      contextLines.push(`Role user: MAHASISWA (${req.user.nama_lengkap})`);
      contextLines.push(`Mata kuliah yang diikuti: ${JSON.stringify(courses)}`);
    }

    const assignments = await Assignment.findAll({
      attributes: ['judul', 'deadline_at', 'course_id'],
      order: [['deadline_at', 'ASC']],
      limit: 5,
    });
    contextLines.push(`Tugas terdekat di sistem: ${JSON.stringify(assignments)}`);

    const sessions = await ClassSession.findAll({
      attributes: ['course_id', 'pertemuan_ke', 'topik', 'hari_tanggal', 'status', 'mode_presensi'],
      order: [['hari_tanggal', 'DESC']],
      limit: 5,
    });
    contextLines.push(`Sesi pertemuan terbaru: ${JSON.stringify(sessions)}`);

    const { reply, model } = await askOpenRouter({ message, contextLines, history });

    return res.json({
      success: true,
      reply,
      model,
    });
  } catch (err) {
    console.error('Error chatController.chat:', err.message);
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'Terjadi kesalahan saat memproses pesan chatbot.',
      ...(err.details ? { error: err.details } : {}),
    });
  }
};

// Endpoint khusus UI web resmi (tanpa meminta x-api-key ke pengguna): POST /api/web-chat
exports.webChat = async (req, res) => {
  try {
    const clientIp =
      (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
      req.socket.remoteAddress ||
      'unknown';

    if (isWebChatRateLimited(clientIp)) {
      return res.status(429).json({
        success: false,
        message: 'Terlalu banyak pesan dalam waktu singkat. Mohon tunggu sebentar lalu coba lagi.',
      });
    }

    const { message, history } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Pesan (message) wajib diisi.',
      });
    }

    if (message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Pesan terlalu panjang (maksimal 1000 karakter).',
      });
    }

    // Konteks ringkas non-pribadi (tanpa email/NIM mahasiswa)
    const contextLines = [
      'Akses: Pengunjung Web HadirKu (mode asisten publik, tanpa akses data pribadi pengguna).',
    ];

    try {
      const todayLabel = new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      }).format(new Date());
      contextLines.push(`Tanggal hari ini (WIB): ${todayLabel}`);

      const [courses, assignments, sessions] = await Promise.all([
        Course.findAll({
          attributes: ['kode_mk', 'nama_mk', 'semester', 'ruang', 'jadwal_hari_jam'],
          order: [['kode_mk', 'ASC']],
          limit: 8,
        }),
        Assignment.findAll({
          attributes: ['judul', 'waktu_buka', 'deadline_at'],
          order: [['deadline_at', 'ASC']],
          limit: 5,
        }),
        ClassSession.findAll({
          attributes: ['pertemuan_ke', 'topik', 'hari_tanggal', 'jam_buka', 'jam_tutup', 'mode_presensi', 'status'],
          order: [['hari_tanggal', 'DESC']],
          limit: 5,
        }),
      ]);

      contextLines.push(`Daftar mata kuliah aktif (ringkas): ${JSON.stringify(courses)}`);
      contextLines.push(`Tugas terdekat di sistem: ${JSON.stringify(assignments)}`);
      contextLines.push(`Sesi kelas terbaru: ${JSON.stringify(sessions)}`);
    } catch (dbErr) {
      console.warn('webChat lanjut tanpa konteks DB:', dbErr.message);
      contextLines.push('Catatan: Data jadwal langsung dari database sedang tidak tersedia sementara.');
    }

    const { reply, model } = await askOpenRouter({ message, contextLines, history });

    return res.json({
      success: true,
      reply,
      model,
    });
  } catch (err) {
    console.error('Error chatController.webChat:', err.message);
    return res.status(err.statusCode || 500).json({
      success: false,
      message: err.message || 'Terjadi kesalahan saat memproses pesan chatbot.',
      ...(err.details ? { error: err.details } : {}),
    });
  }
};
