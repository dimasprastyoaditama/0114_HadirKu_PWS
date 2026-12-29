const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { verifyApiKeyOrToken } = require('../middlewares/apiKeyMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.use(verifyApiKeyOrToken);

router.get('/course/:courseId', assignmentController.getAssignmentsByCourse);
router.get('/:id', assignmentController.getAssignmentDetail);
router.post('/course/:courseId', requireRole('DOSEN'), assignmentController.createAssignment);
router.put('/:id', requireRole('DOSEN'), assignmentController.updateAssignment);
router.delete('/:id', requireRole('DOSEN'), assignmentController.deleteAssignment);
router.post('/:id/submit', requireRole('MAHASISWA'), assignmentController.submitAssignment);

module.exports = router;