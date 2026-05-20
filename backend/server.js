const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const config = require('./config/config');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '.env') });

const http = require('http');
const { Server } = require('socket.io');

// Create Express app
const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Debug middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// MongoDB Connection
mongoose.connect(config.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1); // Exit if cannot connect to database
  });

// Routes
console.log('Loading routes...');
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/users', require('./routes/users'));
app.use('/api/therapists', require('./routes/therapists'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/chat', require('./routes/chat'));
app.use('/api/escalations', require('./routes/escalations'));
console.log('Routes loaded');

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Socket.io Setup
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const jwt = require('jsonwebtoken');
const Message = require('./models/Message');

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) return next(new Error('Authentication error'));

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    socket.user = decoded; // { userId, role }
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  console.log('User connected to socket:', socket.user.userId);
  
  // Join a room specifically for this user's ID
  socket.join(socket.user.userId);

  socket.on('send_message', async (data) => {
    try {
      const { receiverId, receiverRole, message } = data;
      const senderId = socket.user.userId;
      const senderRole = socket.user.role;

      // Save to database
      const newMessage = await Message.create({
        senderId,
        senderRole,
        receiverId,
        receiverRole,
        message
      });

      const formattedMessage = {
        sender: { id: senderId, role: senderRole },
        receiver: { id: receiverId, role: receiverRole },
        message: newMessage.message,
        timestamp: newMessage.timestamp
      };

      // Emit back to sender
      socket.emit('receive_message', formattedMessage);
      
      // Emit to receiver's room
      socket.to(receiverId).emit('receive_message', formattedMessage);
    } catch (err) {
      console.error('Socket send_message error:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected from socket:', socket.user.userId);
  });
});

// Start server
const PORT = config.PORT;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
