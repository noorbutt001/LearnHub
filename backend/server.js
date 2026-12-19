
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const http = require('http');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const connectDB = require('./config/db');

const {
  User,
  Course,
  Enrollment,
  ChatMessage
} = require('./models');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const lessonRoutes = require('./routes/lessonRoutes');
const liveClassRoutes = require('./routes/liveClassRoutes');
const assignmentRoutes = require('./routes/assignmentRoutes');
const chatRoutes = require('./routes/chatRoutes');
const announcementRoutes = require('./routes/announcementRoutes');
const progressRoutes = require('./routes/progressRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const {
  notFound,
  errorHandler
} = require('./middleware/errorMiddleware');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

if (!process.env.JWT_SECRET) {
  console.error('ERROR: JWT_SECRET is missing from backend .env');
  process.exit(1);
}

app.disable('x-powered-by');

// Security
app.use(helmet());

app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
}));

// Request parsing
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({
  extended: true,
  limit: '2mb'
}));

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// API rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.'
  }
});

app.use('/api', apiLimiter);

// Socket.IO
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
    credentials: true
  },
  maxHttpBufferSize: 1e6
});

// Safe Socket.IO acknowledgement
const acknowledge = (callback, response) => {
  if (typeof callback === 'function') {
    callback(response);
  }
};

// Socket authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication required.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return next(new Error('Invalid authentication token.'));
    }

    const user = await User.findById(decoded.id);

    if (!user || !user.isActive) {
      return next(new Error('Invalid or inactive account.'));
    }

    socket.user = user;

    return next();
  } catch (error) {
    console.error('Socket authentication error:', error.message);
    return next(new Error('Invalid authentication token.'));
  }
});

// Real-time course chat
io.on('connection', (socket) => {
  console.log(`Chat connected: ${socket.user.name}`);

  // Join an authorized course chat
  socket.on('join-course', async (courseId, callback) => {
    try {
      if (!courseId || typeof courseId !== 'string') {
        return acknowledge(callback, {
          success: false,
          message: 'Invalid course ID.'
        });
      }

      const course = await Course.findById(courseId)
        .select('instructor');

      if (!course) {
        return acknowledge(callback, {
          success: false,
          message: 'Course not found.'
        });
      }

      let allowed = false;

      if (socket.user.role === 'admin') {
        allowed = true;
      }

      if (
        socket.user.role === 'instructor' &&
        course.instructor &&
        course.instructor.toString() === socket.user._id.toString()
      ) {
        allowed = true;
      }

      if (socket.user.role === 'student') {
        const enrollment = await Enrollment.exists({
          student: socket.user._id,
          course: courseId,
          status: 'active'
        });

        allowed = Boolean(enrollment);
      }

      if (!allowed) {
        return acknowledge(callback, {
          success: false,
          message: 'You are not authorized to join this course chat.'
        });
      }

      // Leave previous course rooms
      for (const room of [...socket.rooms]) {
        if (room.startsWith('course:')) {
          await socket.leave(room);
        }
      }

      await socket.join(`course:${courseId}`);

      return acknowledge(callback, {
        success: true,
        message: 'Joined course chat successfully.'
      });
    } catch (error) {
      console.error('Join course chat error:', error.message);

      return acknowledge(callback, {
        success: false,
        message: 'Unable to join course chat.'
      });
    }
  });

  // Send a chat message
  socket.on('send-message', async (data, callback) => {
    try {
      const { courseId, message } = data || {};

      if (
        !courseId ||
        typeof courseId !== 'string' ||
        typeof message !== 'string' ||
        !message.trim() ||
        message.trim().length > 2000
      ) {
        return acknowledge(callback, {
          success: false,
          message: 'Enter a valid message (maximum 2000 characters).'
        });
      }

      const room = `course:${courseId}`;

      if (!socket.rooms.has(room)) {
        return acknowledge(callback, {
          success: false,
          message: 'Join the course chat before sending a message.'
        });
      }

      const chatMessage = await ChatMessage.create({
        course: courseId,
        sender: socket.user._id,
        message: message.trim(),
        messageType: 'text'
      });

      await chatMessage.populate('sender', 'name avatar role');

      const payload = chatMessage.toObject();

      io.to(room).emit('new-message', payload);

      return acknowledge(callback, {
        success: true,
        chatMessage: payload
      });
    } catch (error) {
      console.error('Send chat message error:', error.message);

      return acknowledge(callback, {
        success: false,
        message: 'Message could not be sent.'
      });
    }
  });

  socket.on('disconnect', (reason) => {
    console.log(`Chat disconnected: ${socket.user.name} (${reason})`);
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'LearnHub API is healthy.',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/live-classes', liveClassRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start backend after database connection
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log('');
      console.log('====================================');
      console.log('          LEARNHUB BACKEND');
      console.log('====================================');
      console.log(`Server running: http://localhost:${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/api/health`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Frontend: ${CLIENT_URL}`);
      console.log('Socket.IO chat: enabled');
      console.log('Database: connected');
      console.log('====================================');
      console.log('');
    });
  } catch (error) {
    console.error('Failed to start LearnHub:', error.message);
    process.exit(1);
  }
};

startServer();
