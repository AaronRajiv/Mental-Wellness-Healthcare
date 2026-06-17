# Team Setup Guide

Use this guide to clone, understand, and run the Mental Wellness Healthcare mini-project.

## 1. Clone The Project

```bash
git clone https://github.com/AaronRajiv/Mental-Wellness-Healthcare.git
cd Mental-Wellness-Healthcare
```

## 2. Install Backend Dependencies

```bash
cd backend
npm install
```

## 3. Create Backend Environment File

Create a file named `.env` inside the `backend` folder.

Use `backend/.env.example` as the format:

```env
PORT=5001
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority
JWT_SECRET=replace_this_with_a_strong_secret
```

Ask Aaron for the actual MongoDB Atlas connection string and JWT secret.

Important: never push `.env` to GitHub.

## 4. Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd frontend
npm install
```

## 5. Optional Frontend Environment File

The frontend can run without a `.env` file because it already defaults to `http://localhost:5001`.

If needed, create `frontend/.env` using `frontend/.env.example`:

```env
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_SOCKET_URL=http://localhost:5001
```

## 6. Allow MongoDB Atlas Access

In MongoDB Atlas:

1. Go to Network Access.
2. Add the teammate's current IP address.
3. Make sure the database user in the connection string has access.

For the presentation, safest option: run the demo from Aaron's laptop because the database is already working there.

## 7. Start The Backend

From the `backend` folder:

```bash
npm start
```

Expected result:

```text
Server is running on port 5001
Connected to MongoDB
```

## 8. Start The Frontend

From the `frontend` folder:

```bash
npm start
```

Open:

```text
http://localhost:3000
```

## 9. What Each Teammate Should Study

Frontend and UI:

- `frontend/src/App.js`
- `frontend/src/components/Navbar.js`
- `frontend/src/pages/Home.js`
- `frontend/src/pages/Login.js`
- `frontend/src/pages/Register.js`
- `frontend/src/pages/Dashboard.js`

Authentication:

- `backend/routes/auth.js`
- `backend/controllers/authController.js`
- `backend/models/User.js`
- `frontend/src/context/AuthContext.js`
- `frontend/src/components/PrivateRoute.js`

Therapists and appointments:

- `backend/models/Therapist.js`
- `backend/models/Appointment.js`
- `backend/models/TimeSlot.js`
- `backend/routes/therapists.js`
- `backend/routes/appointments.js`
- `frontend/src/pages/TherapistList.js`
- `frontend/src/pages/TherapistPanel.js`

Chatbot, admin, and escalation:

- `backend/routes/chatbot.js`
- `backend/models/ChatLog.js`
- `backend/models/Escalation.js`
- `backend/routes/escalations.js`
- `frontend/src/pages/Chatbot.js`
- `frontend/src/pages/AdminDashboard.js`
- `frontend/src/pages/AdminPanel.js`

## 10. Demo Explanation Flow

Use this order during practice:

1. Explain MERN: React frontend, Express backend, MongoDB Atlas database.
2. Register or login.
3. Show dashboard/profile.
4. Show therapist list.
5. Book an appointment.
6. Open chatbot.
7. Explain escalation/admin/therapist side.
8. Explain MongoDB models and protected routes.

## 11. Common Demo Questions

Why MERN?

MERN lets us build the complete app using JavaScript: React for UI, Express and Node for APIs, and MongoDB Atlas for cloud database storage.

How does login work?

The backend verifies the user, creates a JWT token, and the frontend stores that token to access protected pages.

Why MongoDB Atlas?

Atlas gives us a hosted cloud database, so the app does not depend on a local database during the demo.

What are protected routes?

Pages like dashboard, therapists, chatbot, and profile require a logged-in user. `PrivateRoute.js` handles that check.

What can be improved later?

Better chatbot intelligence, payment integration, email reminders, richer admin analytics, and deployment to a live hosting platform.
