const crypto = require('crypto');
const { ApiKey } = require('../models');

const generateRawKey = () => {
  return `hk_${crypto.randomBytes(24).toString('hex')}`;
};

// POST /api/api-keys — Buat API Key baru (wajib login JWT)
exports.createApiKey = async (req, res) => {
  try {
    const { name, expires_at } = req.body;
    const rawKey = generateRawKey();
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
    const keyPrefix = rawKey.slice(0, 12);

    const apiKey = await ApiKey.create({
      user_id: req.user.id,
      name: name || 'Default Key',
      key_hash: keyHash,
      key_prefix: keyPrefix,
      is_active: true,
      expires_at: expires_at || null,
    });

    return res.status(201).json({
      success: true,
      message: 'API key berhasil dibuat. Simpan key ini karena hanya ditampilkan sekali.',
      data: {
        id: apiKey.id,
        name: apiKey.name,
        api_key: rawKey,
        key_prefix: apiKey.key_prefix,
        is_active: apiKey.is_active,
        expires_at: apiKey.expires_at,
        created_at: apiKey.created_at,
      },
    });
  } catch (error) {
    console.error('Error createApiKey:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal membuat API key.',
    });
  }
};

// GET /api/api-keys — Lihat daftar API Key milik user yang login
exports.listApiKeys = async (req, res) => {
  try {
    const keys = await ApiKey.findAll({
      where: { user_id: req.user.id },
      attributes: ['id', 'name', 'key_prefix', 'is_active', 'last_used_at', 'expires_at', 'created_at'],
      order: [['created_at', 'DESC']],
    });

    return res.json({
      success: true,
      data: keys,
    });
  } catch (error) {
    console.error('Error listApiKeys:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal mengambil daftar API key.',
    });
  }
};

// PATCH /api/api-keys/:id/revoke — Nonaktifkan API Key
exports.revokeApiKey = async (req, res) => {
  try {
    const { id } = req.params;

    const apiKey = await ApiKey.findOne({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!apiKey) {
      return res.status(404).json({
        success: false,
        message: 'API key tidak ditemukan.',
      });
    }

    await apiKey.update({ is_active: false });

    return res.json({
      success: true,
      message: 'API key berhasil dinonaktifkan.',
    });
  } catch (error) {
    console.error('Error revokeApiKey:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal menonaktifkan API key.',
    });
  }
};

// DELETE /api/api-keys/:id — Hapus API Key permanen
exports.deleteApiKey = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await ApiKey.destroy({
      where: {
        id,
        user_id: req.user.id,
      },
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'API key tidak ditemukan.',
      });
    }

    return res.json({
      success: true,
      message: 'API key berhasil dihapus.',
    });
  } catch (error) {
    console.error('Error deleteApiKey:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Gagal menghapus API key.',
    });
  }
};