# Quote.me — Quotation Management System

Quote.me is a full-stack web application for creating, managing, editing and printing professional customer quotations. It provides secure user authentication, individual workspaces and persistent cloud-based storage.

**Live Application:** https://quote-me-1-jzvm.onrender.com

## Features

- User registration and secure login
- Individual user accounts with isolated quotation data
- Create, view, edit and delete quotations
- Add multiple products or services to a quotation
- Automatic subtotal, tax and grand total calculations
- Search and filter saved quotations
- Dashboard with quotation summaries
- Professional A4 printable quotation layout
- Persistent data storage using PostgreSQL

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Neon PostgreSQL |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| API Communication | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Frontend Hosting | Render Static Site |
| Backend Hosting | Render Web Service |
| Version Control | Git and GitHub |

## Application Architecture

The application follows a frontend-backend-database architecture.

1. **Frontend:** React provides the user interface and communicates with the backend through HTTP requests.
2. **Backend:** Express.js handles authentication, validation and quotation management through REST API routes.
3. **Database:** Neon PostgreSQL stores user accounts, quotations and their associated items.

Each quotation is associated with its owner. Authenticated API requests ensure users can access only their own quotation records.

## Database Structure

The application uses three main tables:

- **users:** Stores registered user information and password hashes.
- **quotations:** Stores customer details, quotation numbers, dates, totals and status.
- **quotation_items:** Stores individual products or services linked to a quotation.

Foreign key relationships maintain data integrity and support cascading deletion of related records.

## Getting Started

### Prerequisites

- Node.js and npm
- Git
- A PostgreSQL database (Neon can be used)

### 1. Clone the repository

```bash
git clone https://github.com/soham0420/Quote.me.git
cd Quote.me
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secure_secret
FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The backend runs locally on port 5000.

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

**Note:** The PostgreSQL database must have the required application tables created before running the application.

## Deployment

Quote.me is deployed using the following services:

| Service | Platform |
|---|---|
| Frontend | Render |
| Backend API | Render |
| Database | Neon PostgreSQL |
| Source Code | GitHub |

**Live URLs:**

- Application: https://quote-me-1-jzvm.onrender.com
- Backend API: https://quote-me-w13g.onrender.com

## Security

- Passwords are hashed using bcrypt before storage.
- JWT-based authentication protects private API routes.
- Quotation operations are scoped to the authenticated user.
- Environment variables are used for database credentials and authentication secrets.

## Testing

The application was tested for:

- User registration and login
- Quotation creation and automatic calculations
- Editing and deleting quotations
- Data persistence after refreshing the application
- Isolation of quotation records between different users
- Printable A4 quotation output
- Live frontend, backend and database connectivity

## Project

Developed as a full-stack web development project.

**GitHub Repository:** https://github.com/soham0420/Quote.me
