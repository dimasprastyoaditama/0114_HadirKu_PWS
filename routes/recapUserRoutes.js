const express = require('express');
const router = express.Router();
const recapUserController = require('../controllers/recapUserController');
const { verifyApiKeyOrToken } = require('../middlewares/apiKeyMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.use(verifyApiKeyOrToken);

// Rekap kehadiran (khusus DOSEN)
router.get('/recaps/course/:courseId', requireRole('DOSEN'), recapUserController.getCourseAttendanceRecap);

// CRUDS akun mahasiswa (khusus DOSEN)
router.get('/users/students', requireRole('DOSEN'), recapUserController.getAllStudents);
router.post('/users/students', requireRole('DOSEN'), recapUserController.createStudent);
router.put('/users/students/:id', requireRole('DOSEN'), recapUserController.updateStudent);
router.delete('/users/students/:id', requireRole('DOSEN'), recapUserController.deleteStudent);

module.exports = router;