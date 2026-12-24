const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ClassSession = sequelize.define('ClassSession', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  },
  course_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  pertemuan_ke: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  topik: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  hari_tanggal: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  jam_buka: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  jam_tutup: {
    type: DataTypes.TIME,
    allowNull: false,
  },
  mode_presensi: {
    type: DataTypes.ENUM('MANDIRI', 'ABSEN_PANGGIL'),
    allowNull: false,
    defaultValue: 'MANDIRI',
  },
  status: {
    type: DataTypes.ENUM('OPEN', 'CLOSED'),
    allowNull: false,
    defaultValue: 'OPEN',
  },
}, {
  tableName: 'class_sessions',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = ClassSession;