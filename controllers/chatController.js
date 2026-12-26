const { Course, Assignment, ClassSession } = require('../models');

exports.chat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Pesan (message) wajib diisi.',
      });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'OPENROUTER_API_KEY belum dikonfigurasi di file .env.',
      });
    }

    // Ambil konteks ringan dari database HadirKu sesuai role user
    let contextLines = [];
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
            model: require('../models').User,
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

    // Ambil beberapa tugas terbaru sebagai konteks tambahan
    const assignments = await Assignment.findAll({
      attributes: ['judul', 'deadline_at', 'course_id'],
      order: [['deadline_at', 'ASC']],
      limit: 5,
    });
    contextLines.push(`Tugas terdekat di sistem: ${JSON.stringify(assignments)}`);

    // Ambil beberapa sesi kelas terbaru
    const sessions = await ClassSession.findAll({
      attributes: ['course_id', 'pertemuan_ke', 'topik', 'hari_tanggal', 'status'],
      order: [['hari_tanggal', 'DESC']],
      limit: 5,
    });
    contextLines.push(`Sesi pertemuan terbaru: ${JSON.stringify(sessions)}`);

    const systemPrompt = `Kamu adalah HadirKu Assistant, asisten virtual cerdas untuk sistem manajemen kelas, presensi, dan tugas perkuliahan HadirKu (UMY).
Jawablah dengan bahasa Indonesia yang ramah, ringkas, dan jelas.
Gunakan konteks data berikut jika relevan dengan pertanyaan pengguna:
${contextLines.join('\n')}`;

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': '0114_HadirKu_PWS',
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'meta-llama/llama-3.2-3b-instruct:free',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message: 'Gagal mendapatkan respons dari OpenRouter.',
        error: data,
      });
    }

    const reply =
      data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : 'Maaf, saya tidak dapat menghasilkan jawaban saat ini.';

    return res.json({
      success: true,
      reply,
    });
  } catch (err) {
    console.error('Error chatController:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memproses pesan chatbot.',
      error: err.message,
    });
  }
};