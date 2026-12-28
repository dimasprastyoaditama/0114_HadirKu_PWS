const pg = require('pg');
const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
});

const connectDatabase = async () => {
  await sequelize.authenticate();
  console.log('Koneksi PostgreSQL (Supabase) berhasil!');

  if (process.env.NODE_ENV !== 'production') {
    await sequelize.sync({ alter: true });
    console.log('Sinkronisasi model Sequelize berhasil!');
  }
};

module.exports = { sequelize, connectDatabase };