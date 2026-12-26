const { Op } = require('sequelize');
const { Course, User, CourseEnrollment } = require('../models');

exports.getAllCourses = async (req, res) => {
  try {
    const { search = '', semester = '' } = req.query;
    const whereClause = {};

    if (search) {
      whereClause[Op.or] = [
        { kode_mk: { [Op.iLike]: `%${search}%` } },
        { nama_mk: { [Op.iLike]: `%${search}%` } },
        { ruang: { [Op.iLike]: `%${search}%` } },
      ];
    }

    if (semester) {
      whereClause.semester = semester;
    }

    let courses;

    if (req.user.role === 'DOSEN') {
      whereClause.dosen_id = req.user.id;
      courses = await Course.findAll({
        where: whereClause,
        include: [
          { model: User, as: 'dosen', attributes: ['nama_lengkap'] },
          { model: CourseEnrollment, attributes: ['id'] },
        ],
        order: [['created_at', 'DESC']],
      });
    } else {
      courses = await Course.findAll({
        where: whereClause,
        include: [
          { model: User, as: 'dosen', attributes: ['nama_lengkap'] },
          {
            model: User,
            as: 'students',
            attributes: [],
            where: { id: req.user.id },
            through: { attributes: [] },
          },
          { model: CourseEnrollment, attributes: ['id'] },
        ],
        order: [['created_at', 'DESC']],
      });
    }

    const formattedData = courses.map((course) => {
      const json = course.toJSON();
      return {
        ...json,
        nama_dosen: json.dosen ? json.dosen.nama_lengkap : null,
        total_mahasiswa: json.CourseEnrollments ? json.CourseEnrollments.length : 0,
        dosen: undefined,
        CourseEnrollments: undefined,
      };
    });

    return res.json({ data: formattedData });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat daftar mata kuliah.', error: err.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const course = await Course.findByPk(id, {
      include: [
        { model: User, as: 'dosen', attributes: ['nama_lengkap'] },
        {
          model: User,
          as: 'students',
          attributes: ['id', 'nama_lengkap', 'nim_nidn', 'email', 'prodi', 'role'],
          through: { attributes: [] },
        },
      ],
      order: [[{ model: User, as: 'students' }, 'nim_nidn', 'ASC']],
    });

    if (!course) {
      return res.status(404).json({ message: 'Mata kuliah tidak ditemukan.' });
    }

    const json = course.toJSON();
    const peserta = json.students || [];

    return res.json({
      data: {
        ...json,
        nama_dosen: json.dosen ? json.dosen.nama_lengkap : null,
        total_mahasiswa: peserta.length,
        peserta,
        dosen: undefined,
        students: undefined,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal memuat detail mata kuliah.', error: err.message });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const { kode_mk, nama_mk, sks, semester, ruang, jadwal_hari_jam } = req.body;
    if (!kode_mk || !nama_mk || !semester) {
      return res.status(400).json({ message: 'Kode MK, nama MK, dan semester wajib diisi.' });
    }

    const newCourse = await Course.create({
      dosen_id: req.user.id,
      kode_mk,
      nama_mk,
      sks: sks || 2,
      semester,
      ruang: ruang || null,
      jadwal_hari_jam: jadwal_hari_jam || null,
    });

    return res.status(201).json({
      message: 'Mata kuliah berhasil ditambahkan.',
      id: newCourse.id,
    });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Kode mata kuliah sudah terdaftar.' });
    }
    return res.status(500).json({ message: 'Gagal menambahkan mata kuliah.', error: err.message });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { kode_mk, nama_mk, sks, semester, ruang, jadwal_hari_jam } = req.body;

    const [updatedRows] = await Course.update(
      {
        kode_mk,
        nama_mk,
        sks: sks || 2,
        semester,
        ruang: ruang || null,
        jadwal_hari_jam: jadwal_hari_jam || null,
      },
      {
        where: { id, dosen_id: req.user.id },
      }
    );

    if (updatedRows === 0) {
      return res.status(404).json({ message: 'Mata kuliah tidak ditemukan atau bukan milik Anda.' });
    }

    return res.json({ message: 'Mata kuliah berhasil diperbarui.' });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Kode mata kuliah sudah terdaftar.' });
    }
    return res.status(500).json({ message: 'Gagal memperbarui mata kuliah.', error: err.message });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRows = await Course.destroy({
      where: { id, dosen_id: req.user.id },
    });

    if (deletedRows === 0) {
      return res.status(404).json({ message: 'Mata kuliah tidak ditemukan atau bukan milik Anda.' });
    }

    return res.json({ message: 'Mata kuliah berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus mata kuliah.', error: err.message });
  }
};

exports.enrollStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { mahasiswa_id, identifier } = req.body;

    let targetStudentId = mahasiswa_id;
    if (!targetStudentId && identifier) {
      const student = await User.findOne({
        where: {
          role: 'MAHASISWA',
          [Op.or]: [{ nim_nidn: identifier }, { email: identifier }],
        },
        attributes: ['id'],
      });

      if (!student) {
        return res.status(404).json({ message: 'Mahasiswa dengan NIM/Email tersebut tidak ditemukan.' });
      }
      targetStudentId = student.id;
    }

    if (!targetStudentId) {
      return res.status(400).json({ message: 'ID mahasiswa atau NIM/Email wajib diisi.' });
    }

    await CourseEnrollment.create({
      course_id: id,
      mahasiswa_id: targetStudentId,
    });

    return res.status(201).json({ message: 'Mahasiswa berhasil ditambahkan ke kelas.' });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'Mahasiswa sudah terdaftar di mata kuliah ini.' });
    }
    return res.status(500).json({ message: 'Gagal mendaftarkan mahasiswa.', error: err.message });
  }
};

exports.removeStudent = async (req, res) => {
  try {
    const { id, mahasiswaId } = req.params;
    const deletedRows = await CourseEnrollment.destroy({
      where: {
        course_id: id,
        mahasiswa_id: mahasiswaId,
      },
    });

    if (deletedRows === 0) {
      return res.status(404).json({ message: 'Peserta tidak ditemukan pada kelas ini.' });
    }

    return res.json({ message: 'Mahasiswa berhasil dihapus dari kelas.' });
  } catch (err) {
    return res.status(500).json({ message: 'Gagal menghapus peserta kelas.', error: err.message });
  }
};