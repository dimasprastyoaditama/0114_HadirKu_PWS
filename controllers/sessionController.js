const { sequelize, ClassSession, Attendance } = require('../models');

exports.getSessionsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { search = '' } = req.query;

    // Tutup otomatis sesi yang sudah melewati hari_tanggal + jam_tutup
    await ClassSession.update(
      { status: 'CLOSED' },
      {
        where: {
          course_id: courseId,
          status: 'OPEN',
          [require('sequelize').Op.and]: [
            sequelize.literal('(hari_tanggal + jam_tutup) < NOW()'),
          ],
        },
      }
    );

    const sessions = await ClassSession.findAll({
      where: { course_id: courseId },
      include: [
        {
          model: Attendance,
          attributes: ['mahasiswa_id', 'status'],
        },
      ],
      order: [['pertemuan_ke', 'ASC']],
    });

    const keyword = search.trim().toLowerCase();
    const formattedData = sessions
      .map((session) => {
        const json = session.toJSON();
        const attendances = json.Attendances || [];
        const totalHadir = attendances.filter((a) => a.status === 'HADIR').length;
        const myRecord = attendances.find((a) => String(a.mahasiswa_id) === String(req.user.id));

        return {
          ...json,
          total_hadir: totalHadir,
          my_attendance_status: myRecord ? myRecord.status : null,
          Attendances: undefined,
        };
      })
      .filter((s) => {
        if (!keyword) return true;
        return `${s.topik} ${s.hari_tanggal} ${s.mode_presensi} ${s.status} pertemuan ${s.pertemuan_ke}`
          .toLowerCase()
          .includes(keyword);
      });

    return res.json({ data: formattedData });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat sesi pertemuan.', error: err.message });
  }
};

exports.createSession = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { pertemuan_ke, topik, hari_tanggal, jam_buka, jam_tutup, mode_presensi } = req.body;

    if (!pertemuan_ke || !topik || !hari_tanggal || !jam_buka || !jam_tutup) {
      return res.status(400).json({ message: 'Pertemuan ke, topik, tanggal, jam buka, dan jam tutup wajib diisi.' });
    }

    const mode = mode_presensi === 'ABSEN_PANGGIL' ? 'ABSEN_PANGGIL' : 'MANDIRI';

    const newSession = await ClassSession.create({
      course_id: courseId,
      pertemuan_ke,
      topik,
      hari_tanggal,
      jam_buka,
      jam_tutup,
      mode_presensi: mode,
      status: 'OPEN',
    });

    return res.status(201).json({
      message: 'Sesi pertemuan berhasil dibuka.',
      id: newSession.id,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal membuat sesi pertemuan.', error: err.message });
  }
};

exports.updateSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { pertemuan_ke, topik, hari_tanggal, jam_buka, jam_tutup, mode_presensi, status } = req.body;

    const [updatedRows] = await ClassSession.update(
      {
        pertemuan_ke,
        topik,
        hari_tanggal,
        jam_buka,
        jam_tutup,
        mode_presensi,
        status: status || 'OPEN',
      },
      {
        where: { id: sessionId },
      }
    );

    if (updatedRows === 0) {
      return res.status(404).json({ message: 'Sesi pertemuan tidak ditemukan.' });
    }

    return res.json({ message: 'Sesi pertemuan berhasil diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui sesi pertemuan.', error: err.message });
  }
};

exports.deleteSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const deletedRows = await ClassSession.destroy({
      where: { id: sessionId },
    });

    if (deletedRows === 0) {
      return res.status(404).json({ message: 'Sesi pertemuan tidak ditemukan.' });
    }

    return res.json({ message: 'Sesi pertemuan berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus sesi pertemuan.', error: err.message });
  }
};