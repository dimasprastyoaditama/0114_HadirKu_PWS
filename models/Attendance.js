const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Attendance = sequelize.define('Attendance', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  },
  session_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  mahasiswa_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('HADIR', 'IZIN', 'SAKIT', 'ALPA'),
    allowNull: false,
    defaultValue: 'HADIR',
  },
  catatan: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  waktu_presensi: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  input_by: {
    type: DataTypes.ENUM('MAHASISWA', 'DOSEN'),
    allowNull: false,
    defaultValue: 'MAHASISWA',
  },
}, {
  tableName: 'attendances',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['session_id', 'mahasiswa_id'],
    },
  ],
});

module.exports = Attendance;