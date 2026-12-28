const express = require('express');
const router = express.Router();
const apiKeyController = require('../controllers/apiKeyController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Semua route manajemen API key wajib menggunakan JWT
router.use(verifyToken);

router.post('/', apiKeyController.createApiKey);
router.get('/', apiKeyController.listApiKeys);
router.patch('/:id/revoke', apiKeyController.revokeApiKey);
router.delete('/:id', apiKeyController.deleteApiKey);

module.exports = router;