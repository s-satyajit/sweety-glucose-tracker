# Sweety - Blood Glucose Tracker

Blood glucose tracking application where users can add, manage and track their daily glucose readings.

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Recharts
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL
- **Authentication:** JWT, bcrypt

## Features

- User registration and login
- Add, edit and delete glucose readings
- Four reading slots: Morning, After Breakfast, After Lunch and After Dinner
- Daily, monthly and month-to-date reports
- Dashboard with glucose statistics and charts
- Input validation and user-specific data

## Setup

**1. Clone the repository**

```bash
git clone https://github.com/s-satyajit/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

**2. Setup the backend**

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and add your PostgreSQL credentials and JWT secret.

Create a PostgreSQL database named `sweety_db`, then run:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

**3. Setup the frontend**

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file using `.env.example`.

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## Demo Account

- Email: `demo@sweety.local`
- Password: `DemoPass123!`

## Testing

From the server directory:

```bash
npm test
```

Other useful commands:

```bash
npm run typecheck
npm run build
```

From the client directory:

```bash
npm run lint
npm run build
```
