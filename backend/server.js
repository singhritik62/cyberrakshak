const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cron = require('node-cron');

const reportRoutes = require('./routes/reports');
const statsRoutes = require('./routes/stats');
const checkerRoutes = require('./routes/checker');
const threatRoutes = require('./routes/threats');
const alertRoutes = require('./routes/alerts');
const authRoutes = require('./routes/auth');

const { apiLimiter } = require('./middleware/rateLimit');

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Make io globally available
global.io = io;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api', apiLimiter);

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/cyberrakshak', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/check', checkerRoutes);
app.use('/api/threats', threatRoutes);
app.use('/api/alerts', alertRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-dashboard', () => {
    socket.join('dashboard');
  });

  socket.on('join-alerts', (location) => {
    socket.join(`alerts-${location || 'global'}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Scheduled tasks
cron.schedule('*/5 * * * *', async () => {
  // Update threat statuses, clean old data, etc.
  console.log('Running scheduled maintenance...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5003;
server.listen(PORT, () => {
  console.log(`CyberRakshak Backend Running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});