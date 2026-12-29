const { Op } = require('sequelize');
const {
  sequelize,
  ClassSession,
  CourseEnrollment,
  User,
  Attendance,
} = require('../models');

exports.getSessionAttendances = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await ClassSession.findByPk(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Sesi pertemuan tidak ditemukan.' });
    }

    const enrollments = await CourseEnrollment.findAll({
      where: { course_id: session.course_id },
      include: [
        {
          model: User,
          attributes: ['id', 'nama_lengkap', 'nim_nidn'],
        },
      ],
      order: [[User, 'nim_nidn', 'ASC']],
    });

    const attendances = await Attendance.findAll({
      where: { session_id: sessionId },
    });

    const attendanceMap = new Map();
    attendances.forEach((a) => {
      attendanceMap.set(String(a.mahasiswa_id), a);
    });

    const rows = enrollments
      .filter((ce) => req.user.role === 'DOSEN' || String(ce.User.id) === String(req.user.id))
      .map((ce) => {
        const mhs = ce.User;
        const att = attendanceMap.get(String(mhs.id));

        return {
          id: att ? att.id : 0,
          session_id: Number(sessionId),
          mahasiswa_id: mhs.id,
          nama_lengkap: mhs.nama_lengkap,
          nim_nidn: mhs.nim_nidn,
          status: att ? att.status : 'ALPA',
          catatan: att ? att.catatan : null,
          waktu_presensi: att ? att.waktu_presensi : null,
          input_by: att ? att.input_by : 'DOSEN',
        };
      });

    return res.json({ session, data: rows });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat data kehadiran.', error: err.message });
  }
};

exports.selfCheckIn = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const mahasiswaId = req.user.id;

    // Tutup otomatis sesi jika waktu sudah lewat
    await ClassSession.update(
      { status: 'CLOSED' },
      {
        where: {
          id: sessionId,
          status: 'OPEN',
          [Op.and]: [sequelize.literal('(hari_tanggal + jam_tutup) < NOW()')],
        },
      }
    );

    const session = await ClassSession.findByPk(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Sesi pertemuan tidak ditemukan.' });
    }

    if (session.status !== 'OPEN') {
      return res.status(403).json({ message: 'Sesi presensi sudah ditutup (CLOSED).' });
    }
    if (session.mode_presensi !== 'MANDIRI') {
      return res.status(403).json({ message: 'Sesi ini menggunakan mode Absen Panggil oleh dosen.' });
    }

    const enrolled = await CourseEnrollment.findOne({
      where: {
        course_id: session.course_id,
        mahasiswa_id: mahasiswaId,
      },
      attributes: ['id'],
    });

    if (!enrolled) {
      return res.status(403).json({ message: 'Anda tidak terdaftar pada mata kuliah ini.' });
    }

    await Attendance.upsert({
      session_id: sessionId,
      mahasiswa_id: mahasiswaId,
      status: 'HADIR',
      input_by: 'MAHASISWA',
      waktu_presensi: new Date(),
    });

    return res.json({ message: 'Presensi mandiri berhasil dicatat (HADIR).' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal melakukan presensi mandiri.', error: err.message });
  }
};

exports.recordByDosen = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { mahasiswa_id, status, catatan } = req.body;

    const validStatuses = ['HADIR', 'IZIN', 'SAKIT', 'ALPA'];
    if (!mahasiswa_id || !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'mahasiswa_id dan status (HADIR/IZIN/SAKIT/ALPA) wajib valid.' });
    }

    await Attendance.upsert({
      session_id: sessionId,
      mahasiswa_id,
      status,
      catatan: catatan || null,
      input_by: 'DOSEN',
      waktu_presensi: new Date(),
    });

    return res.json({ message: `Status kehadiran mahasiswa diperbarui menjadi ${status}.` });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menyimpan status kehadiran.', error: err.message });
  }
};