const { sequelize } = require('../config/database');
const User = require('./User');
const RefreshToken = require('./RefreshToken');
const ApiKey = require('./ApiKey');
const Course = require('./Course');
const CourseEnrollment = require('./CourseEnrollment');
const ClassSession = require('./ClassSession');
const Attendance = require('./Attendance');
const Assignment = require('./Assignment');
const AssignmentSubmission = require('./AssignmentSubmission');

// User <-> RefreshToken (1:N)
User.hasMany(RefreshToken, { foreignKey: 'user_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
RefreshToken.belongsTo(User, { foreignKey: 'user_id' });

// User <-> ApiKey (1:N)
User.hasMany(ApiKey, { foreignKey: 'user_id', as: 'apiKeys', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
ApiKey.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User (Dosen) <-> Course (1:N)
User.hasMany(Course, { foreignKey: 'dosen_id', as: 'taughtCourses', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Course.belongsTo(User, { foreignKey: 'dosen_id', as: 'dosen' });

// Course <-> User (Mahasiswa) melalui CourseEnrollment (N:M)
Course.belongsToMany(User, { through: CourseEnrollment, foreignKey: 'course_id', otherKey: 'mahasiswa_id', as: 'students' });
User.belongsToMany(Course, { through: CourseEnrollment, foreignKey: 'mahasiswa_id', otherKey: 'course_id', as: 'enrolledCourses' });
Course.hasMany(CourseEnrollment, { foreignKey: 'course_id', onDelete: 'CASCADE' });
CourseEnrollment.belongsTo(Course, { foreignKey: 'course_id' });
User.hasMany(CourseEnrollment, { foreignKey: 'mahasiswa_id', onDelete: 'CASCADE' });
CourseEnrollment.belongsTo(User, { foreignKey: 'mahasiswa_id' });

// Course <-> ClassSession (1:N)
Course.hasMany(ClassSession, { foreignKey: 'course_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
ClassSession.belongsTo(Course, { foreignKey: 'course_id' });

// ClassSession <-> Attendance (1:N)
ClassSession.hasMany(Attendance, { foreignKey: 'session_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Attendance.belongsTo(ClassSession, { foreignKey: 'session_id' });

// User (Mahasiswa) <-> Attendance (1:N)
User.hasMany(Attendance, { foreignKey: 'mahasiswa_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Attendance.belongsTo(User, { foreignKey: 'mahasiswa_id' });

// Course <-> Assignment (1:N)
Course.hasMany(Assignment, { foreignKey: 'course_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Assignment.belongsTo(Course, { foreignKey: 'course_id' });

// Assignment <-> AssignmentSubmission (1:N)
Assignment.hasMany(AssignmentSubmission, { foreignKey: 'assignment_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
AssignmentSubmission.belongsTo(Assignment, { foreignKey: 'assignment_id' });

// User (Mahasiswa) <-> AssignmentSubmission (1:N)
User.hasMany(AssignmentSubmission, { foreignKey: 'mahasiswa_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
AssignmentSubmission.belongsTo(User, { foreignKey: 'mahasiswa_id' });

module.exports = {
  sequelize,
  User,
  RefreshToken,
  ApiKey,
  Course,
  CourseEnrollment,
  ClassSession,
  Attendance,
  Assignment,
  AssignmentSubmission,
};