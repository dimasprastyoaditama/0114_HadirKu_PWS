const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { verifyApiKeyOrToken } = require('../middlewares/apiKeyMiddleware');

/**
 * @swagger
 * /api/chat:
 *   post:
 *     summary: Kirim pesan ke HadirKu Assistant
 *     tags: [Chat]
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [message]
 *             properties:
 *               message:
 *                 type: string
 *                 example: Kapan jadwal kuliah saya berikutnya?
 *     responses:
 *       200:
 *         description: Respons dari HadirKu Assistant
 *       401:
 *         description: API Key tidak disertakan
 *       403:
 *         description: API Key tidak valid atau kedaluwarsa
 */
router.post('/', verifyApiKeyOrToken, chatController.chat);

module.exports = router;