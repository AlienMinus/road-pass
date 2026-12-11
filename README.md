# Road Pass — Transit Pass Management System

Express + MongoDB backend and static web frontend for Odisha Form-Y Transit Passes.

## Folder Structure

```text
road-pass/
├── client/                  # Frontend static application
│   ├── assets/
│   │   └── images/
│   │       └── logo.png
│   ├── css/                 # Modular page and shared stylesheets
│   │   ├── admin.css
│   │   ├── common.css
│   │   ├── input.css
│   │   ├── login.css
│   │   ├── pass-detail.css
│   │   ├── status.css
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js          # JWT session storage, authFetch, and role page guards
│   │   ├── config.js        # Runtime API configuration loader
│   │   ├── pagination.js    # Reusable in-page pagination helper (10 per page)
│   │   ├── utils.js         # Formatting, status calculation, newest-first sorting
│   │   └── pages/           # Per-page controllers
│   │       ├── admin.js
│   │       ├── index.js
│   │       ├── input.js
│   │       ├── pass-detail.js
│   │       ├── status.js
│   │       └── transit-pass.js
│   ├── admin.html           # Admin dashboard (10 records/page, newest first)
│   ├── index.html           # Login & navigation home
│   ├── input.html           # Transit pass generator form
│   ├── pass-detail.html     # Pass verification detail view
│   ├── status.html          # Pass status list (10 records/page, newest first)
│   └── transit-pass.html    # Printable Form-Y original & duplicate sheet
├── server/                  # Express + Mongoose API server
│   ├── src/
│   │   ├── config/          # Environment and MongoDB connection
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Error handling middleware
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API route definitions
│   │   └── app.js           # Express app & static client serving
│   ├── package.json
│   ├── README.md
│   └── server.js            # Server entry point
├── docs/
│   └── i4MS (5).pdf         # Reference sample form
├── .env.example
├── .gitignore
└── LICENSE
```

## Running Locally

1. Configure `server/.env` (see `.env.example`).
2. Install server dependencies and start the server:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. Open `http://localhost:3000/` in your browser (Express serves `client/` automatically when present).
