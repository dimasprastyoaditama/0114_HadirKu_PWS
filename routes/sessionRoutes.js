const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { verifyApiKeyOrToken } = require('../middlewares/apiKeyMiddleware');
const { requireRole } = require('../middlewares/authMiddleware');

router.use(verifyApiKeyOrToken);

router.get('/course/:courseId', sessionController.getSessionsByCourse);
router.post('/course/:courseId', requireRole('DOSEN'), sessionController.createSession);
router.put('/:sessionId', requireRole('DOSEN'), sessionController.updateSession);
router.delete('/:sessionId', requireRole('DOSEN'), sessionController.deleteSession);

module.exports = router;