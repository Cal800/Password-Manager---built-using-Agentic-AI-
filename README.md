# Vault App

 A full-stack application with React frontend and Node.js/Express backend using SQLite database for managing vault items.<br>
**⚠️ Note: This complete projet was built using Agentic AI within a strict 2 hour time limit,that includes, Ideas, Debugging, Testing etc**

## Project Structure

```
vault-app/
├── backend/
│   ├── server.js          # Express server with API endpoints
│   ├── package.json       # Backend dependencies
│   └── vault.db          # SQLite database (created automatically)
├── frontend/
│   ├── src/
│   │   ├── App.tsx       # Main React component
│   │   ├── main.tsx      # React entry point
│   │   ├── App.css       # Component styles
│   │   └── index.css     # Global styles
│   ├── package.json      # Frontend dependencies
│   ├── vite.config.ts    # Vite configuration
│   └── index.html        # HTML template
└── README.md
```

## Database Schema

The `vault` table has the following structure:

- `id`: INTEGER PRIMARY KEY AUTOINCREMENT
- `name`: TEXT NOT NULL
- `description`: TEXT (optional)
- `value`: TEXT (optional)
- `created_at`: DATETIME DEFAULT CURRENT_TIMESTAMP
- `updated_at`: DATETIME DEFAULT CURRENT_TIMESTAMP

## API Endpoints

- `GET /api/vault` - Get all vault items
- `GET /api/vault/:id` - Get a specific vault item
- `POST /api/vault` - Create a new vault item
- `PUT /api/vault/:id` - Update a vault item
- `DELETE /api/vault/:id` - Delete a vault item

## Getting Started

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the backend server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. Start both the backend and frontend servers
2. Open your browser and navigate to `http://localhost:3000`
3. Use the web interface to:
   - Add new vault items with name, description, and value
   - Edit existing items
   - Delete items
   - View all items with timestamps

## Features

- Full CRUD operations for vault items
- Responsive web interface
- Real-time updates
- TypeScript support
- Modern React with hooks
- SQLite database for data persistence
- RESTful API design
- CORS enabled for frontend-backend communication
