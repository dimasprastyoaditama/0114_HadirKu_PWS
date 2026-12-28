const crypto = require('crypto');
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

module.exports = { verifyApiKey };