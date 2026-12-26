const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const AssignmentSubmission = sequelize.define('AssignmentSubmission', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  },
  assignment_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  mahasiswa_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  berkas_atau_tautan: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  catatan_mhs: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  submitted_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'assignment_submissions',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['assignment_id', 'mahasiswa_id'],
    },
  ],
});

module.exports = AssignmentSubmission;