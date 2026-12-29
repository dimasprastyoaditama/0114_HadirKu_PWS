const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { Op } = require('sequelize');
const { User, RefreshToken } = require('../models');

const isAcademicEmail = (email) => /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.ac\.id$/i.test(email);

exports.register = async (req, res) => {
  try {
    const { email, password, nama_lengkap, nim_nidn, prodi, role } = req.body;
    if (!email || !password || !nama_lengkap) {
      return res.status(400).json({ message: 'Email, password, dan nama lengkap wajib diisi.' });
    }
    if (!isAcademicEmail(email)) {
      return res.status(400).json({ message: 'Email wajib menggunakan domain akademik (*.ac.id).' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ message: 'Email sudah terdaftar.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // Pendaftaran mandiri wajib sebagai MAHASISWA (akun DOSEN diprovisikan admin di DB)
    const userRole = 'MAHASISWA';

    const newUser = await User.create({
      email,
      password_hash: passwordHash,
      nama_lengkap,
      nim_nidn: nim_nidn || null,
      prodi: prodi || null,
      role: userRole,
    });

    return res.status(201).json({
      message: 'Registrasi berhasil.',
      user: {
        id: newUser.id,
        email: newUser.email,
        nama_lengkap: newUser.nama_lengkap,
        nim_nidn: newUser.nim_nidn,
        prodi: newUser.prodi,
        role: newUser.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan server.', error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email dan password wajib diisi.' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Email atau password salah.' });
    }

    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '1h' });
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await RefreshToken.create({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    return res.json({
      message: 'Login berhasil.',
      access_token: accessToken,
      refresh_token: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        nama_lengkap: user.nama_lengkap,
        nim_nidn: user.nim_nidn,
        prodi: user.prodi,
        role: user.role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan server.', error: err.message });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken, refresh_token } = req.body;
    const tokenToVerify = refresh_token || refreshToken;
    if (!tokenToVerify) {
      return res.status(401).json({ message: 'Refresh token diperlukan.' });
    }

    const tokenHash = crypto.createHash('sha256').update(tokenToVerify).digest('hex');
    const storedToken = await RefreshToken.findOne({
      where: {
        token_hash: tokenHash,
        is_revoked: false,
        expires_at: { [Op.gt]: new Date() },
      },
    });

    if (!storedToken) {
      return res.status(403).json({ message: 'Refresh token tidak valid.' });
    }

    jwt.verify(tokenToVerify, process.env.JWT_REFRESH_SECRET, (err, decoded) => {
      if (err) {
        return res.status(403).json({ message: 'Refresh token kedaluwarsa.' });
      }
      const newAccessToken = jwt.sign(
        { id: decoded.id, email: decoded.email, role: decoded.role },
        process.env.JWT_ACCESS_SECRET,
        { expiresIn: '1h' }
      );
      return res.json({ access_token: newAccessToken });
    });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan server.', error: err.message });
  }
};

exports.logout = async (req, res) => {
  try {
    const { refreshToken, refresh_token } = req.body;
    const tokenToRevoke = refresh_token || refreshToken;
    if (tokenToRevoke) {
      const tokenHash = crypto.createHash('sha256').update(tokenToRevoke).digest('hex');
      await RefreshToken.update(
        { is_revoked: true },
        { where: { token_hash: tokenHash, user_id: req.user.id } }
      );
    }
    return res.json({ message: 'Logout berhasil.' });
  } catch (err) {
    return res.status(500).json({ message: 'Terjadi kesalahan server.', error: err.message });
  }
};