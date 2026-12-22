const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi PostgreSQL (Supabase) berhasil!');
  } catch (error) {
    console.error('Gagal terhubung ke PostgreSQL:', error.message);
  }
};

module.exports = { sequelize, connectDatabase };