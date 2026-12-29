const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { ApiKey, User } = require('../models');

const verifyApiKey = async (req, res, next) => {
  try {
    const rawKey = req.header('x-api-key');

    if (!rawKey) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Header x-api-key wajib disertakan.',
      });
    }

    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');

    const apiKeyRecord = await ApiKey.findOne({
      where: {
        key_hash: keyHash,
        is_active: true,
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'nama_lengkap', 'nim_nidn', 'prodi', 'role'],
        },
      ],
    });

    if (!apiKeyRecord) {
      return res.status(403).json({
        success: false,
        message: 'API key tidak valid atau sudah dinonaktifkan.',
      });
    }

    if (apiKeyRecord.expires_at && new Date() > new Date(apiKeyRecord.expires_at)) {
      return res.status(403).json({
        success: false,
        message: 'API key sudah kedaluwarsa.',
      });
    }

    // Perbarui waktu terakhir digunakan
    await apiKeyRecord.update({ last_used_at: new Date() });

    // Simpan info user pemilik key & data api key untuk dipakai controller
    req.user = apiKeyRecord.user;
    req.apiKey = apiKeyRecord;

    next();
  } catch (error) {
    console.error('Error verifyApiKey:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memvalidasi API key.',
    });
  }
};

// Middleware gabungan: izinkan autentikasi via x-api-key (pengujian/PWS) ATAU JWT Bearer (Web App HadirKu)
const verifyApiKeyOrToken = async (req, res, next) => {
  const rawKey = req.header('x-api-key');
  if (rawKey) {
    return verifyApiKey(req, res, next);
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Akses ditolak. Sertakan JWT Bearer Token atau header x-api-key.',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'email', 'nama_lengkap', 'nim_nidn', 'prodi', 'role'],
    });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Akun pengguna tidak ditemukan.',
      });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Access Token tidak valid atau sudah kedaluwarsa.',
    });
  }
};

module.exports = { verifyApiKey, verifyApiKeyOrToken };
