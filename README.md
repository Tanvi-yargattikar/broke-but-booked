# BROKE BUT BOOKED

### Big plans. Tiny budgets. Zero excuses.

BROKE BUT BOOKED is a budget-first social outing planner built using the MERN stack. It helps friends plan outings together based on individual budgets, discover AI-generated affordable plans, vote on their favourite option, and manage shared expenses.

Instead of endless group chats and confusing calculations, the platform brings the entire outing-planning process into one place.

---

## Project Overview

Planning a trip with friends can be difficult when everyone has a different budget and different preferences.

BROKE BUT BOOKED solves this problem by allowing each member to privately enter their spending limit. The application uses the group's affordability and preferences to generate outing suggestions, allowing members to vote and finalize a plan together.

## Key Features

- **User Authentication:** Secure registration and login using JWT and password hashing.
- **Outing Creation:** Create outings with a destination, description and date.
- **Invite Friends:** Share unique invite codes to bring friends into an outing.
- **Private Budget Preferences:** Each member independently submits their maximum budget and preferences.
- **AI-Powered Plan Generation:** Generate three budget-friendly outing suggestions using the Gemini API.
- **Group Voting:** Vote for preferred plans and view the voting leaderboard.
- **Plan Finalization:** The outing creator can lock the uniquely most-voted plan.
- **Expense Tracking:** Record group expenses and select members to split each expense.
- **Settlement Calculation:** Calculate individual contributions, balances and who owes whom.
- **Password Recovery:** Reset forgotten passwords through email.

## Screenshots

### Home Page
![Home Page](screenshorts/01-home.webp)

### How It Works
![How It Works](screenshorts/02-how-it-works.webp)

### Features
![Features](screenshorts/03-features.webp)

### User Registration
![Register](screenshorts/04-register.webp)

### Login
![Login](screenshorts/05-login.webp)

### Dashboard
![Dashboard](screenshorts/06-dashboard.webp)

### My Outings
![My Outings](screenshorts/07-my-outings.webp)

### Create Outing
![Create Outing](screenshorts/08-create-outing.webp)

### Join Outing
![Join Outing](screenshorts/09-join-outing.webp)

### Budget Setup
![Budget Setup](screenshorts/10-budget-setup.webp)

### Budget Preferences
![Budget Preferences](screenshorts/11-budget-preferences.webp)

### Outing Details
![Outing Details](screenshorts/12-outing-details.webp)

### Voting
![Voting](screenshorts/13-voting.webp)

### AI-Generated Plans
![AI Plans](screenshorts/14-ai-plans.webp)

### Expense Tracking
![Expenses](screenshorts/15-expenses.webp)

### Settlement
![Settlement](screenshorts/16-settlement.webp)

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Framer Motion
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Nodemailer

### AI Integration
- Google Gemini API

### Testing
- Jest
- Supertest
- MongoDB Memory Server

## System Architecture

The application follows a client-server architecture.

1. The React frontend handles user interactions and displays outing information.
2. The Express backend exposes REST API endpoints.
3. MongoDB stores users, outings, budgets, plans and expenses.
4. JWT middleware protects authenticated routes.
5. The Gemini API generates budget-friendly outing suggestions.
6. The settlement service calculates group balances and payment transfers.

## Project Structure

```text
broke-but-booked/
│
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       └── utils/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/
│
├── screenshots/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/Tanvi-yargattikar/broke-but-booked.git
cd broke-but-booked
```

### 2. Setup the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/broke-but-booked
JWT_SECRET=your_secure_secret
GEMINI_API_KEY=your_gemini_api_key

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your_email
SMTP_PASS=your_email_app_password
EMAIL_FROM=your_email
```

Add your own credentials. Never commit your `.env` file.

Start the backend:

```bash
npm run dev
```

### 3. Setup the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open the local development URL displayed by Vite, usually:

```text
http://localhost:5173
```

The backend runs on:

```text
http://localhost:5000
```

## Running Tests

Navigate to the server directory:

```bash
cd server
npm test
```

The backend test suite uses Jest, Supertest and MongoDB Memory Server.

## Application Workflow

1. Register or log in.
2. Create an outing and share its invite code.
3. Invite friends to join.
4. Each member submits their private budget and preferences.
5. Generate three AI-powered outing plans.
6. Members vote for their preferred plan.
7. The creator locks the winning plan.
8. Add shared expenses.
9. View individual balances and settlement suggestions.

## Future Improvements

- Real-time group voting updates.
- Interactive maps and destination recommendations.
- More detailed expense categories.
- Payment gateway integration.
- Deployment and production hosting.

## Author

**Tanvi Yargattikar**

GitHub: [Tanvi-yargattikar](https://github.com/Tanvi-yargattikar)

---

*BROKE BUT BOOKED — Good times don't need big money.*
