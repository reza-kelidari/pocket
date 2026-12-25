# Pocket

Pocket is a Persian-language personal finance and accounting application built with Next.js. It allows users to manage accounts, record transactions, track balances over time, and maintain full control over their financial data.

The application is mobile-first, right-to-left, and uses the Jalali calendar.

**Pocket is self-contained:** authentication (login, signup, sessions, logout) is built into the app itself, and everything — user accounts, sessions, and financial data — lives in a single PostgreSQL database on your own server. There is no external auth service anymore.

## Features

- Built-in authentication: login, optional signup, logout, database-backed sessions
- Account management with multiple account types, including bank accounts, wallets, investment accounts, and crypto wallets
- Customizable account colors
- Drag-and-drop ordering for accounts
- Transaction recording for income, expenses, transfers, and initial balances
- Transaction categories
- Custom tags
- Jalali date and time input
- Balance history charts for individual accounts and total balance
- Transaction filtering by time range and account
- Backup and restore using `.pbak` files
- Excel import with template generation, preview, validation, and automatic account and tag creation
- Swipe actions for editing and deleting records
- Permanent deletion of all user data
- Privacy-focused design

## Tech Stack

| Technology     | Purpose                               |
| -------------- | ------------------------------------- |
| Next.js 16     | React framework, routing, and API     |
| React 19       | User interface                        |
| TypeScript     | Type safety                           |
| Tailwind CSS 4 | Styling                               |
| PostgreSQL     | Single database for auth + data       |
| pg             | PostgreSQL client                     |
| dnd-kit        | Drag and drop                         |
| ExcelJS        | Excel template generation and parsing |
| jalaali-js     | Jalali date conversion                |
| PM2            | Production process management         |

## Getting Started

### Prerequisites

- Node.js 20 or higher
- A PostgreSQL server (e.g. on your external server) reachable from the app

### Environment Variables

Copy `.env.example` to `.env` and fill it in:

```env
PORT=3000
APP_ENV=production
APP_BASE_URL=https://pocket.example.ir

# The single database that holds users, sessions AND financial data
DATABASE_URL=postgres://user:password@host:5432/pocket

# Secret used to sign session cookies (required)
SESSION_SECRET=<node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">

# Whether new-user registration is open (true/false)
SIGNUP=true
```

`SESSION_SECRET` is the same secret the legacy auth service used — keep it identical across the migration so existing login cookies remain valid.

### Database setup

Create the unified schema (idempotent, safe to re-run):

```bash
npm run db:init
```

This creates `users`, `session`, `accounts`, `tags` and `transactions` (plus the `account_type` / `account_color` enums and indexes) in the database from `DATABASE_URL`.

#### Migrating from the old split deployment

If you previously ran the separate `auth` service, point the migration at the old databases and run it once:

```env
SOURCE_AUTH_DATABASE_URL=postgres://...@host:5432/auth
SOURCE_POCKET_DATABASE_URL=postgres://...@host:5432/pocket
```

```bash
npm run db:migrate
```

Users, sessions, accounts, tags and transactions are copied into the unified database (`ON CONFLICT DO NOTHING`, so re-running is safe). After the migration the old services can be retired; existing login cookies keep working because the session table and cookie format are unchanged.

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production

Build the application:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

Or run it with PM2:

```bash
pm2 start npm --name pocket -- start
```

## Scripts

| Script                 | Description                                    |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start the development server                   |
| `npm run build`        | Build the application for production           |
| `npm start`            | Start the production server                    |
| `npm run lint`         | Run ESLint                                     |
| `npm run db:init`      | Create/refresh the unified database schema    |
| `npm run db:migrate`   | Import data from the old split deployment     |

## Project Structure

```text
app/                Application pages and API routes
app/login           Built-in login page
app/signup          Built-in signup page
app/api/auth/       Login, signup, logout, config and session check
components/         Reusable UI components
components/AuthCard Shared card/field/button pieces for the auth pages
icons/              SVG icon components
utility/auth/       Session management, password hashing, rate limiting
utility/db/         Database access layer
utility/balance/    Balance calculation and balance state management
utility/import/     Excel template generation, parsing, and import logic
db/schema.sql       Unified database schema
scripts/            db:init / db:migrate helpers
public/             Static assets
```

## Authentication

Authentication is part of the application:

- `GET /api/auth/me` — returns the current user id (401 when not signed in)
- `POST /api/auth/login` — verifies credentials (scrypt) and opens a session
- `POST /api/auth/signup` — creates an account (only while `SIGNUP=true`) and opens a session
- `POST /api/auth/logout` — destroys the session
- `GET /api/auth/config` — reports whether signup is open (used by the login page)

Sessions are rows in the `session` table; the browser holds a signed, httpOnly `auth` cookie for 30 days. Visitors without a session are routed to `/login` (via `/splash`), and every API request is scoped to the authenticated user id.

Passwords are stored as `scrypt:salt:hash` — the same format as the legacy auth service, so imported users keep their passwords.

## Default Accounts

When a user initializes the application for the first time, the following default accounts are created:

- Wallet (کیف پول نقدی)
- Claims (طلب‌ها)
- Debts (بدهی‌ها)
- Funds in transit (وجوه در راه)

## Backup and Restore

Users can download a full backup of their data as a `.pbak` file.

The backup contains:

- Accounts
- Tags
- Transactions

The backup can be restored later. Restoring a backup replaces all existing data.

## Excel Import

Pocket supports importing transactions from Excel.

The import flow includes:

1. Downloading an Excel template containing existing accounts and tags
2. Filling transaction data in the template
3. Uploading the completed file
4. Previewing parsed accounts, tags, and transactions
5. Confirming and importing the data into the database

Missing accounts and tags are created automatically during import.

## Privacy

Pocket is designed with a privacy-first approach.

- Financial data is stored per user and isolated by user identifier
- Data is not used for advertising or analytics
- Users can permanently delete all data
- Backup files are generated and stored by the user

## License

MIT
