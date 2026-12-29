const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const {
  Course,
  ClassSession,
  CourseEnrollment,
  User,
  Attendance,
} = require('../models');

exports.getCourseAttendanceRecap = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findByPk(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Mata kuliah tidak ditemukan.' });
    }

    const sessions = await ClassSession.findAll({
      where: { course_id: courseId },
      attributes: ['id'],
    });
    const sessionIds = sessions.map((s) => s.id);
    const totalPertemuan = sessionIds.length;

    const enrollments = await CourseEnrollment.findAll({
      where: { course_id: courseId },
      include: [
        {
          model: User,
          attributes: ['id', 'nim_nidn', 'nama_lengkap', 'email'],
        },
      ],
      order: [[User, 'nim_nidn', 'ASC']],
    });

    const attendances = sessionIds.length > 0
      ? await Attendance.findAll({
          where: { session_id: { [Op.in]: sessionIds } },
          attributes: ['mahasiswa_id', 'status'],
        })
      : [];

    const attendanceByStudent = new Map();
    attendances.forEach((a) => {
      const key = String(a.mahasiswa_id);
      if (!attendanceByStudent.has(key)) {
        attendanceByStudent.set(key, {
          HADIR: 0,
          IZIN: 0,
          SAKIT: 0,
          ALPA: 0,
        });
      }
      const counts = attendanceByStudent.get(key);
      if (counts[a.status] !== undefined) {
        counts[a.status] += 1;
      }
    });

    const recap = enrollments.map((ce) => {
      const mhs = ce.User;
      const counts = attendanceByStudent.get(String(mhs.id)) || {
        HADIR: 0,
        IZIN: 0,
        SAKIT: 0,
        ALPA: 0,
      };
      const hadir = counts.HADIR;
      const persentase = totalPertemuan > 0 ? Math.round((hadir / totalPertemuan) * 100) : 0;

      return {
        mahasiswa_id: mhs.id,
        nim_nidn: mhs.nim_nidn,
        nama_lengkap: mhs.nama_lengkap,
        email: mhs.email,
        total_hadir: hadir,
        total_izin: counts.IZIN,
        total_sakit: counts.SAKIT,
        total_alpa: counts.ALPA,
        total_pertemuan: totalPertemuan,
        persentase_kehadiran: persentase,
      };
    });

    return res.json({ course, total_pertemuan: totalPertemuan, data: recap });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat rekap kehadiran.', error: err.message });
  }
};

exports.getAllStudents = async (req, res) => {
  try {
    const { search = '' } = req.query;
    const whereClause = { role: 'MAHASISWA' };

    if (search) {
      whereClause[Op.or] = [
        { nama_lengkap: { [Op.iLike]: `%${search}%` } },
        { nim_nidn: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const students = await User.findAll({
      where: whereClause,
      attributes: ['id', 'email', 'nama_lengkap', 'nim_nidn', 'prodi', 'role', 'created_at'],
      order: [['nim_nidn', 'ASC']],
    });

    return res.json({ data: students });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat data mahasiswa.', error: err.message });
  }
};

const isAcademicEmail = (email) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.ac\.id$/i.test(email);

exports.createStudent = async (req, res) => {
  try {
    const { email, password, nama_lengkap, nim_nidn, prodi } = req.body;
    const cleanEmail = (email || '').trim();
    const cleanNama = (nama_lengkap || '').trim();
    const cleanNim = nim_nidn ? String(nim_nidn).trim() : '';
    const cleanProdi = prodi ? prodi.trim() : null;

    if (!cleanEmail || !cleanNama || !cleanNim) {
      return res.status(400).json({ message: 'Email, nama lengkap, dan NIM wajib diisi.' });
    }
    if (!isAcademicEmail(cleanEmail)) {
      return res.status(400).json({ message: 'Email wajib menggunakan domain akademik (*.ac.id).' });
    }

    const passwordHash = await bcrypt.hash(password || cleanNim, 10);
    const newStudent = await User.create({
      email: cleanEmail,
      password_hash: passwordHash,
      nama_lengkap: cleanNama,
      nim_nidn: cleanNim,
      prodi: cleanProdi,
      role: 'MAHASISWA',
    });

    const data = await User.findByPk(newStudent.id, {
      attributes: ['id', 'email', 'nama_lengkap', 'nim_nidn', 'prodi', 'role', 'created_at'],
    });

    return res.status(201).json({
      message: 'Akun mahasiswa berhasil dibuat.',
      id: newStudent.id,
      data,
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Email atau NIM sudah terdaftar.' });
    }
    return res.status(500).json({ message: 'Gagal menambahkan akun mahasiswa.', error: err.message });
  }
};

exports.updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, nama_lengkap, nim_nidn, prodi, password } = req.body;
    const cleanEmail = (email || '').trim();
    const cleanNama = (nama_lengkap || '').trim();
    const cleanNim = nim_nidn ? String(nim_nidn).trim() : '';
    const cleanProdi = prodi ? prodi.trim() : null;

    if (!cleanEmail || !cleanNama || !cleanNim) {
      return res.status(400).json({ message: 'Email, nama lengkap, dan NIM wajib diisi.' });
    }
    if (!isAcademicEmail(cleanEmail)) {
      return res.status(400).json({ message: 'Email wajib menggunakan domain akademik (*.ac.id).' });
    }

    const payload = {
      email: cleanEmail,
      nama_lengkap: cleanNama,
      nim_nidn: cleanNim,
      prodi: cleanProdi,
    };
    if (password && password.trim().length > 0) {
      payload.password_hash = await bcrypt.hash(password, 10);
    }

    const [updatedRows] = await User.update(payload, {
      where: { id, role: 'MAHASISWA' },
    });

    if (updatedRows === 0) {
      return res.status(404).json({ message: 'Data mahasiswa tidak ditemukan.' });
    }

    const data = await User.findByPk(id, {
      attributes: ['id', 'email', 'nama_lengkap', 'nim_nidn', 'prodi', 'role', 'created_at'],
    });

    return res.json({
      message: 'Data mahasiswa berhasil diperbarui.',
      data,
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Email atau NIM sudah terdaftar.' });
    }
    return res.status(500).json({ message: 'Gagal memperbarui data mahasiswa.', error: err.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRows = await User.destroy({
      where: { id, role: 'MAHASISWA' },
    });

    if (deletedRows === 0) {
      return res.status(404).json({ message: 'Data mahasiswa tidak ditemukan.' });
    }

    return res.json({ message: 'Akun mahasiswa berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus akun mahasiswa.', error: err.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: ['id', 'email', 'nama_lengkap', 'nim_nidn', 'prodi', 'role'],
    });
    return res.json({ data: user });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat profil.', error: err.message });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const { nama_lengkap, nim_nidn, prodi, password } = req.body;
    const updatePayload = {
      nama_lengkap,
      nim_nidn: nim_nidn || null,
      prodi: prodi || null,
    };

    if (password && password.trim().length > 0) {
      updatePayload.password_hash = await bcrypt.hash(password, 10);
    }

    await User.update(updatePayload, {
      where: { id: req.user.id },
    });

    const updatedUser = await User.findByPk(req.user.id, {
      attributes: ['id', 'email', 'nama_lengkap', 'nim_nidn', 'prodi', 'role'],
    });

    return res.json({ message: 'Profil berhasil diperbarui.', data: updatedUser });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memperbarui profil.', error: err.message });
  }
};