# AI-Powered Mental Wellness Appointment System

A full-stack MERN application for managing mental health appointments, providing AI-powered emotional support, and enabling real-time chat between users and therapists.

## Features

- User authentication and role-based access control
- Therapist profile management and availability scheduling
- Appointment booking system
- **AI chatbot for emotional support**
- **Real-time chat between users and therapists (with persistent chat history)**
- **Admin dashboard for system management**
- **RESTful API structure for all major resources**

## Tech Stack

- MongoDB (Database)
- Express.js + Node.js (Backend)
- React.js (Frontend)
- JWT Authentication
- AI Chatbot (Node.js-based)
- Socket.io (for real-time chat)

## Project Structure

```
.
├── frontend/          # React frontend
├── backend/           # Node.js + Express backend
└── chatbot/           # AI chatbot implementation
```

## Prerequisites

- Node.js (v14 or higher)
- MongoDB
- npm or yarn

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a .env file with the following variables:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/mental-wellness
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

4. Start the backend server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a .env file with the following variables:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. Start the frontend development server:
   ```bash
   npm start
   ```

## Environment Variables

### Backend (.env)
- `PORT`: The port number for the backend server (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT token generation
- `NODE_ENV`: Environment mode (development/production)

### Frontend (.env)
- `REACT_APP_API_URL`: Backend API URL (default: http://localhost:5000/api)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Chatbot
- `POST /api/chatbot/message` - Send message to chatbot
- `GET /api/chatbot/history` - Get chatbot session history

### User-Therapist Chat
- `POST /api/chat/send` - Send a message between user and therapist
- `GET /api/chat/conversation?userId=...&therapistId=...` - Get full chat history between a user and a therapist

### Appointments
- `GET /api/appointments` - List appointments
- `POST /api/appointments` - Book an appointment

### Admin
- `GET /api/admin/dashboard` - Admin dashboard data

## Chatbot Training

The chatbot uses a simple pattern-matching system with predefined intents. To modify the chatbot's responses:

1. Edit the intents in `chatbot/chatbot.js`
2. Add new patterns and responses as needed
3. Restart the backend server

## Deployment

### Backend Deployment (Railway)
1. Create a Railway account
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel)
1. Create a Vercel account
2. Import your GitHub repository
3. Set environment variables
4. Deploy

## Admin Login

- **Admin Login URL:**
  - [http://localhost:3000/superadmin-login](http://localhost:3000/superadmin-login)
- **Default Credentials:**
  - Email: `admin@gmail.com`
  - Password: `123456`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License. 