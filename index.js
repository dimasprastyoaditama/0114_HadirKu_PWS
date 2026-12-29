const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const { connectDatabase } = require('./config/database');
require('./models');

const authRoutes = require('./routes/authRoutes');
const apiKeyRoutes = require('./routes/apiKeyRoutes');
const profileRoutes = require('./routes/profileRoutes');
const courseRoutes = require('./routes/courseRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const recapUserRoutes = require('./routes/recapUserRoutes');
const chatRoutes = require('./routes/chatRoutes');
const chatController = require('./controllers/chatController');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Route halaman web & dokumentasi (sebelum middleware DB agar cepat dimuat)
const CSS_URL = 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css';

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/app', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/chat', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'chat.html'));
});

app.get('/chat.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'chat.html'));
});

app.use(express.static(path.join(__dirname, 'public')));

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCssUrl: CSS_URL,
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js',
    ],
  })
);

let databaseReady;
const ensureDatabase = () => {
  if (!databaseReady) {
    databaseReady = connectDatabase().catch((error) => {
      databaseReady = null;
      throw error;
    });
  }
  return databaseReady;
};

app.get('/api/status', (req, res) => {
  res.json({
    status: 'OK',
    app: 'HadirKu REST API',
    version: '1.0.0',
    docs: '/api-docs',
    health: '/api/health',
    assistant: '/chat.html',
    webChatConfigured: Boolean(process.env.OPENROUTER_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Endpoint khusus UI web (tanpa x-api-key manual dari pengguna)
app.post('/api/web-chat', async (req, res) => {
  try {
    await ensureDatabase();
  } catch (error) {
    console.warn('Database belum siap untuk /api/web-chat:', error.message);
  }
  return chatController.webChat(req, res);
});

app.use(async (req, res, next) => {
  try {
    await ensureDatabase();
    next();
  } catch (error) {
    console.error('Gagal menyiapkan database:', error.message);
    res.status(503).json({ success: false, message: 'Database tidak tersedia.' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', app: 'HadirKu REST API' });
});

app.use('/api/auth', authRoutes);
app.use('/api/api-keys', apiKeyRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/attendances', attendanceRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api', recapUserRoutes);

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  ensureDatabase()
    .then(() => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server HadirKu berjalan di http://0.0.0.0:${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Server gagal dimulai:', error.message);
      process.exitCode = 1;
    });
}

module.exports = app;
