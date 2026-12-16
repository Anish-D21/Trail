# Trail — Progress Tracker & Milestone Task Manager

A modern full-stack MERN progress tracker and milestone roadmap application designed for clean deployment on **Vercel** (client), **Render** (server), and **MongoDB Atlas** (database).

## Architecture

- `/client`: React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Recharts
- `/server`: Node.js, Express, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, CORS

## Local Development

### 1. Server Setup
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT_SECRET
npm install
npm run dev
```

### 2. Client Setup
```bash
cd client
cp .env.example .env
# Ensure VITE_API_URL points to http://localhost:5000/api
npm install
npm run dev
```

## Deployment

- **Database (MongoDB Atlas):** Create a free cluster, copy the connection string into `MONGODB_URI`.
- **Backend (Render):** Create a Web Service with Root Directory `server`, Build Command `npm install`, Start Command `npm start`, and set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL), and `NODE_ENV=production`.
- **Frontend (Vercel):** Import the repository with Root Directory `client`, Framework Preset `Vite`, Build Command `npm run build`, Output Directory `dist`, and set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
