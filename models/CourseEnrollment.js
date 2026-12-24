const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CourseEnrollment = sequelize.define('CourseEnrollment', {
  id: {
    type: DataTypes.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  },
  course_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
  mahasiswa_id: {
    type: DataTypes.BIGINT,
    allowNull: false,
  },
}, {
  tableName: 'course_enrollments',
  timestamps: true,
  createdAt: 'enrolled_at',
  updatedAt: false,
  indexes: [
    {
      unique: true,
      fields: ['course_id', 'mahasiswa_id'],
    },
  ],
});

module.exports = CourseEnrollment;