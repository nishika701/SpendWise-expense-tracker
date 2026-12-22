# SpendWise Expense Tracker

SpendWise is a full-stack personal expense tracker with a **Spring Boot REST API** backend and a **React + TypeScript** frontend. It supports JWT-secured multi-user accounts, full CRUD operations, inline editing, category and date-range filtering, sorting, searching, monthly summaries, category analytics, CSV export, and dark mode.

## Live Deployment

- **Frontend (Vercel):** [spendwise-expense-tracker-bice.vercel.app](https://spendwise-expense-tracker-bice.vercel.app)
- **Backend & PostgreSQL (Railway):** Hosted as a containerized Spring Boot service connected to managed PostgreSQL

## Features

### Frontend
- **Authentication:** Sign In & Create Account flow with JWT persistence and automatic session expiration handling (`401` auto-logout)
- **Overview Dashboard:** Monthly spend metrics, month-over-month comparison, 6-month trend chart, and category breakdown
- **Expenses Ledger:** Search by title, filter by category or date range, sort by date/amount/title/category/id, inline cell editing, detail drawer, delete confirmation, and CSV export
- **Categories & Monthly Views:** Interactive Recharts visualizations and month-by-month drill-downs
- **Personalization:** Light/dark theme toggle and multi-currency formatting (`INR`, `USD`, `EUR`, `GBP`)
- **Keyboard Shortcut:** Press `N` anywhere outside inputs to quickly add an expense

### Backend
- User registration and login with BCrypt password hashing and stateless JWT authentication
- Expense CRUD endpoints (`POST`, `GET`, `PUT`, `PATCH`, `DELETE`) strictly scoped to the authenticated user
- Server-side filtering by category or date range, sorting, title search, monthly totals, and category totals
- DTO-based responses (`ExpenseResponseDTO`) so user credentials are never exposed
- PostgreSQL persistence via Spring Data JPA and Hibernate

## Tech Stack

**Backend**
- Java 17, Spring Boot 4.0.5
- Spring Web, Spring Security, Spring Data JPA
- PostgreSQL
- JWT (`jjwt`), Lombok, Maven, Docker

**Frontend**
- React 19, TypeScript, Vite 7
- Tailwind CSS v4
- Recharts, Lucide React

## Project Structure

```text
SpendWise-expense-tracker-main/
├── ExpenseTracker/                  # Spring Boot REST API
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/SpendWise/ExpenseTracker/
│       │   ├── controller/
│       │   ├── dto/
│       │   ├── exception/
│       │   ├── model/
│       │   ├── repository/
│       │   ├── security/
│       │   └── service/
│       └── resources/application.properties
└── frontend/                        # React + TypeScript + Tailwind v4 UI
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── assets/images/
        ├── components/
        ├── services/api.ts
        ├── types/expense.ts
        ├── utils/
        ├── App.tsx
        └── main.tsx
```

## Getting Started (Local Development)

### Prerequisites
- Java 17+
- Node.js 18+ and npm
- PostgreSQL running locally

### 1. Database Setup
Create a PostgreSQL database named `expense_tracker`:

```sql
CREATE DATABASE expense_tracker;
```

### 2. Run the Backend
```bash
cd ExpenseTracker
```

Set the required environment variables (PowerShell example):
```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/expense_tracker"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_postgres_password"
.\mvnw.cmd spring-boot:run
```

*(On macOS/Linux, use `export DB_URL=...` and `./mvnw spring-boot:run`.)*

The API starts on `http://localhost:8080`.

### 3. Run the Frontend
In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The app opens on `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.

To point the frontend to a deployed backend (e.g. on Vercel), set:
```env
VITE_API_URL=https://your-backend-domain.up.railway.app/api/v1
```

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Register a new user (`username`, `email`, `password`) | No |
| `POST` | `/api/v1/auth/login` | Login and receive a JWT token | No |

### Expenses
| Method | Endpoint | Description | Auth Required |
| --- | --- | --- | --- |
| `POST` | `/api/v1/expenses` | Create an expense | Yes |
| `GET` | `/api/v1/expenses` | Get all expenses for the logged-in user | Yes |
| `GET` | `/api/v1/expenses/{id}` | Get an expense by id | Yes |
| `PUT` | `/api/v1/expenses/{id}` | Update expense fields | Yes |
| `PATCH` | `/api/v1/expenses/{id}/{fieldName}` | Update one field | Yes |
| `DELETE` | `/api/v1/expenses/{id}` | Delete an expense | Yes |
| `GET` | `/api/v1/expenses/category?categoryName=Food` | Filter by category | Yes |
| `GET` | `/api/v1/expenses?startDate=2026-04-01&endDate=2026-04-30` | Filter by date range | Yes |
| `GET` | `/api/v1/expenses?sortBy=amount` | Sort expenses | Yes |
| `GET` | `/api/v1/expenses/total/monthly?month=4&year=2026` | Get monthly total | Yes |
| `GET` | `/api/v1/expenses/total/category` | Get totals grouped by category | Yes |
| `GET` | `/api/v1/expenses/search?title=grocery` | Search by title | Yes |

Send the JWT in the `Authorization` header for all protected endpoints:
```text
Authorization: Bearer <token>
```

## Validation Rules
- `email` must be a valid email address
- `password` is required
- `title` is required
- `amount` is required and must be greater than `0`
- `category` is required
- `date` is required (`yyyy-MM-dd`)
