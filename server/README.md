# Transit Pass Server

Express.js server with MongoDB integration for the Odisha Form-Y Transit Pass system.

## Architecture

```text
server/
├── src/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   └── env.js                 # Environment variable loading
│   ├── controllers/
│   │   └── transitPassController.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   └── TransitPass.js
│   ├── routes/
│   │   ├── index.js               # /api aggregator (/health, /config, /transit-pass)
│   │   └── transitPassRoutes.js
│   └── app.js                     # Express setup + static client serving
├── package.json
└── server.js                      # Application entry point
```

## Setup

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Environment Variables:**
   Configure `server/.env`:
   ```env
   MONGODB_URI="mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/"
   PORT=3000
   API_URL="http://localhost:3000/api/transit-pass"
   ```

3. **Start the server:**
   ```bash
   npm start
   ```
   Or with nodemon:
   ```bash
   npm run dev
   ```

## API Endpoints

- **POST** `/api/auth/login` — Authenticate and receive JWT + user role (`user` or `admin`)
- **GET** `/api/auth/me` — Get current authenticated user profile
- **GET / POST / PATCH / DELETE** `/api/users` — List, create, update, or delete users (`admin` only)
- **POST** `/api/transit-pass/create` — Create a new transit pass (`user`, `admin`)
- **GET** `/api/transit-pass/all` — List all passes ordered newest to oldest (`user`, `admin`; optional `?page=1&limit=10`)
- **GET** `/api/transit-pass/:id` — Get a single transit pass by ID (public read-only for QR verification)
- **PUT** `/api/transit-pass/:id` — Update a transit pass by ID (`admin` only)
- **DELETE** `/api/transit-pass/:id` — Delete a transit pass by ID (`admin` only)
- **GET** `/api/health` — Health check
- **GET** `/api/config` — Runtime frontend configuration

## Pass retention

Transit passes are automatically deleted by MongoDB three days after their
`createdAt` timestamp. The server ensures the TTL index exists when it connects
to the database; MongoDB's TTL monitor performs the deletion shortly after the
three-day expiration time.
