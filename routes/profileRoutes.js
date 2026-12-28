const express = require('express');
const router = express.Router();
const recapUserController = require('../controllers/recapUserController');
const { verifyToken } = require('../middlewares/authMiddleware');

router.use(verifyToken);

router.get('/', recapUserController.getMyProfile);
router.put('/', recapUserController.updateMyProfile);

module.exports = router;
