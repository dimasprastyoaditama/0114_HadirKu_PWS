const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Assignment = sequelize.define('Assignment', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  },
  course_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  judul: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  instruksi: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  waktu_buka: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  deadline_at: {
    type: DataTypes.DATE,
    allowNull: false,
  },
}, {
  tableName: 'assignments',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

module.exports = Assignment;