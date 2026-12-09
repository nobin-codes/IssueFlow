
# IssueFlow

**A modern issue tracking and customer feedback management platform.**

IssueFlow is a full-stack platform designed to help teams collect customer feedback, report software bugs, and manage issues through an organized workflow.

> Currently in active development.

## What is IssueFlow?

IssueFlow brings customers, developers, and administrators together in one platform.

Customers can report problems and track progress. Developers can manage issues, update statuses, and communicate through comments. Administrators can oversee users and platform activity.

## Planned Features

- Customer feedback and bug reporting
- Issue tracking and status management
- Priority-based issue organization
- Developer issue management
- Comments and activity history
- Role-based access control
- Admin dashboard and user management
- Issue analytics and reporting

## Technology Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Better Auth Client

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Better Auth
- Zod

## Project Structure

```text
IssueFlow/
├── client/                 # Frontend application
├── server/                 # Backend API
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Requirements

- Node.js
- npm
- MongoDB database

### 1. Clone the repository

```bash
git clone https://github.com/nobin-codes/IssueFlow.git
cd IssueFlow
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
CLIENT_URL=http://localhost:3000
DATABASE_URL=your_mongodb_connection_string
BETTER_AUTH_SECRET=your_secret_key
BETTER_AUTH_URL=http://localhost:5000
```

Start the backend:

```bash
npm run dev
```

### 3. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create `.env.local` inside the `client` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Visit:

http://localhost:3000

## API Health Check

```http
GET http://localhost:5000/api/health
```

## Development Status

IssueFlow is under active development. Features are being implemented incrementally, with an emphasis on clean architecture, secure authentication, maintainable code, and thoughtful user experience.

## Author

**Kashif Akhter Nobin**

- GitHub: https://github.com/nobin-codes
- Portfolio: https://kashifakhternobin.vercel.app/

---

**Built with care.**
