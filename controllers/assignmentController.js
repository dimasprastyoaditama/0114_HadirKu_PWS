const {
  Assignment,
  AssignmentSubmission,
  CourseEnrollment,
  User,
} = require('../models');

const formatAssignmentRow = (row) => {
  const plain = typeof row.toJSON === 'function' ? row.toJSON() : row;
  const isPastDeadline = new Date() > new Date(plain.deadline_at);
  return {
    ...plain,
    status: isPastDeadline ? 'CLOSED' : 'OPEN',
    is_past_deadline: isPastDeadline,
  };
};

exports.getAssignmentsByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const keyword = (req.query.search || '').trim().toLowerCase();

    const matchesSearch = (item) => {
      if (!keyword) return true;
      return `${item.judul || ''} ${item.instruksi || ''} ${item.status || ''}`
        .toLowerCase()
        .includes(keyword);
    };

    if (req.user.role === 'DOSEN') {
      const assignments = await Assignment.findAll({
        where: { course_id: courseId },
        include: [
          {
            model: AssignmentSubmission,
            attributes: ['id'],
          },
        ],
        order: [['deadline_at', 'ASC']],
      });

      const data = assignments
        .map((a) => {
          const base = formatAssignmentRow(a);
          const totalDikumpulkan = base.AssignmentSubmissions ? base.AssignmentSubmissions.length : 0;
          return {
            ...base,
            total_dikumpulkan: totalDikumpulkan,
            AssignmentSubmissions: undefined,
          };
        })
        .filter(matchesSearch);

      return res.json({ data });
    } else {
      const assignments = await Assignment.findAll({
        where: { course_id: courseId },
        include: [
          {
            model: AssignmentSubmission,
            where: { mahasiswa_id: req.user.id },
            required: false,
            attributes: ['id', 'mahasiswa_id', 'berkas_atau_tautan', 'catatan_mhs', 'submitted_at'],
          },
        ],
        order: [['deadline_at', 'ASC']],
      });

      const mapped = assignments
        .map((a) => {
          const base = formatAssignmentRow(a);
          const sub = base.AssignmentSubmissions && base.AssignmentSubmissions.length > 0
            ? base.AssignmentSubmissions[0]
            : null;

          return {
            ...base,
            my_submission: sub,
            AssignmentSubmissions: undefined,
          };
        })
        .filter(matchesSearch);

      return res.json({ data: mapped });
    }
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat daftar tugas.', error: err.message });
  }
};

exports.getAssignmentDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const assignmentRecord = await Assignment.findByPk(id);
    if (!assignmentRecord) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan.' });
    }

    const assignment = formatAssignmentRow(assignmentRecord);

    if (req.user.role === 'DOSEN') {
      const enrollments = await CourseEnrollment.findAll({
        where: { course_id: assignment.course_id },
        include: [
          {
            model: User,
            attributes: ['id', 'nama_lengkap', 'nim_nidn'],
          },
        ],
        order: [[User, 'nim_nidn', 'ASC']],
      });

      const submissionRecords = await AssignmentSubmission.findAll({
        where: { assignment_id: id },
      });

      const submissionMap = new Map();
      submissionRecords.forEach((s) => {
        submissionMap.set(String(s.mahasiswa_id), s);
      });

      const submissions = enrollments.map((ce) => {
        const mhs = ce.User;
        const sub = submissionMap.get(String(mhs.id));

        return {
          id: sub ? sub.id : 0,
          mahasiswa_id: mhs.id,
          nama_lengkap: mhs.nama_lengkap,
          nim_nidn: mhs.nim_nidn,
          berkas_atau_tautan: sub ? sub.berkas_atau_tautan : '',
          catatan_mhs: sub ? sub.catatan_mhs : null,
          submitted_at: sub ? sub.submitted_at : null,
        };
      });

      return res.json({ data: { ...assignment, submissions } });
    } else {
      const mySub = await AssignmentSubmission.findOne({
        where: {
          assignment_id: id,
          mahasiswa_id: req.user.id,
        },
      });

      return res.json({ data: { ...assignment, my_submission: mySub || null } });
    }
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat detail tugas.', error: err.message });
  }
};

exports.createAssignment = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { judul, instruksi, waktu_buka, deadline_at } = req.body;

    if (!judul || !waktu_buka || !deadline_at) {
      return res.status(400).json({
        message: 'Judul tugas, waktu buka, dan batas waktu (deadline_at) wajib diisi.',
      });
    }

    const newAssignment = await Assignment.create({
      course_id: courseId,
      judul,
      instruksi: instruksi || null,
      waktu_buka,
      deadline_at,
    });

    return res.status(201).json({
      message: 'Tugas berhasil dibuat.',
      id: newAssignment.id,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal membuat tugas.', error: err.message });
  }
};

exports.updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { judul, instruksi, waktu_buka, deadline_at } = req.body;

    const [updatedRows] = await Assignment.update(
      {
        judul,
        instruksi: instruksi || null,
        waktu_buka,
        deadline_at,
      },
      {
        where: { id },
      }
    );

    if (updatedRows === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan.' });
    }

    return res.json({ message: 'Tugas berhasil diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui tugas.', error: err.message });
  }
};

exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRows = await Assignment.destroy({
      where: { id },
    });

    if (deletedRows === 0) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan.' });
    }

    return res.json({ message: 'Tugas berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus tugas.', error: err.message });
  }
};

exports.submitAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { berkas_atau_tautan, catatan_mhs } = req.body;

    if (!berkas_atau_tautan) {
      return res.status(400).json({
        message: 'Berkas atau tautan tugas (berkas_atau_tautan) wajib diisi.',
      });
    }

    const assignment = await Assignment.findByPk(id);
    if (!assignment) {
      return res.status(404).json({ message: 'Tugas tidak ditemukan.' });
    }

    if (new Date() < new Date(assignment.waktu_buka)) {
      return res.status(403).json({
        message: 'Waktu pengumpulan tugas belum dibuka.',
      });
    }

    if (new Date() > new Date(assignment.deadline_at)) {
      return res.status(403).json({
        message: 'Tenggat waktu pengumpulan tugas sudah berakhir (CLOSED).',
      });
    }

    await AssignmentSubmission.upsert({
      assignment_id: id,
      mahasiswa_id: req.user.id,
      berkas_atau_tautan,
      catatan_mhs: catatan_mhs || null,
      submitted_at: new Date(),
    });

    return res.json({ message: 'Tugas berhasil dikumpulkan.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal mengumpulkan tugas.', error: err.message });
  }
};