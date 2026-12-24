const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Course = sequelize.define('Course', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  },
  dosen_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  kode_mk: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
  },
  nama_mk: {
    type: DataTypes.STRING(120),
    allowNull: false,
  },
  sks: {
    type: DataTypes.SMALLINT,
    allowNull: false,
  },
  semester: {
    type: DataTypes.STRING(20),
    allowNull: false,
  },
  ruang: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  jadwal_hari_jam: {
    type: DataTypes.STRING(60),
    allowNull: true,
  },
}, {
  tableName: 'courses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Course;