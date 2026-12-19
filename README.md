# BROKE BUT BOOKED

### Big plans. Tiny budgets. Zero excuses.

**BROKE BUT BOOKED** is a budget-first group outing planner that helps friends plan trips and outings without exceeding anyone's budget. Members can create or join outings, submit their individual budgets and preferences, receive AI-generated plans, vote on their favourite plan, and manage shared expenses and settlements.

---

## Screenshots

### 1. Home Page
![Home Page](screenshots/screenshots/01-home.webp)

### 2. How It Works
![How It Works](screenshots/screenshots/02-how-it-works.webp)

### 3. Features
![Features](screenshots/screenshots/03-features.webp)

### 4. User Registration
![Register](screenshots/screenshots/04-register.webp)

### 5. Login
![Login](screenshots/screenshots/05-login.webp)

### 6. Dashboard
![Dashboard](screenshots/screenshots/06-dashboard.webp)

### 7. My Outings
![My Outings](screenshots/screenshots/07-my-outings.webp)

### 8. Create Outing
![Create Outing](screenshots/screenshots/08-create-outing.webp)

### 9. Join Outing
![Join Outing](screenshots/screenshots/09-join-outing.webp)

### 10. Budget Setup
![Budget Setup](screenshots/screenshots/10-budget-setup.webp)

### 11. Budget Preferences
![Budget Preferences](screenshots/screenshots/11-budget-preferences.webp)

### 12. Outing Details
![Outing Details](screenshots/screenshots/12-outing-details.webp)

### 13. Voting
![Voting](screenshots/screenshots/13-voting.webp)

### 14. AI-Generated Plans
![AI Plans](screenshots/screenshots/14-ai-plans.webp)

### 15. Expense Tracking
![Expenses](screenshots/screenshots/15-expenses.webp)

### 16. Settlement
![Settlement](screenshots/screenshots/16-settlement.webp)

---

## Key Features

- **User Authentication:** Register, log in, and securely access your account using JWT authentication.
- **Create Outings:** Create group outings with a title, city, date, and description.
- **Invite Friends:** Share an invite code so friends can join an outing.
- **Individual Budgets:** Each member submits their maximum budget and outing preferences.
- **Group Affordability:** The application considers member budgets when planning an outing.
- **AI-Powered Planning:** Google Gemini generates three outing plans based on the group's budget, interests, mood, and transport preferences.
- **Group Voting:** Members vote for their preferred outing plan.
- **Plan Locking:** The selected plan can be locked for the group.
- **Expense Tracking:** Add and view shared outing expenses.
- **Settlement Calculation:** View who owes whom after shared expenses.
- **Password Reset:** Request password-reset instructions through email.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| AI Integration | Google Gemini API |
| API Communication | Axios |
| Email | Nodemailer |
| Testing | Jest, Supertest, MongoDB Memory Server |

---

## System Architecture

BROKE BUT BOOKED follows a client-server architecture.

1. **Frontend:** React provides the user interface and communicates with the backend through REST APIs.
2. **Backend:** Express.js handles authentication, outing management, budgets, plans, expenses, and settlements.
3. **Database:** MongoDB stores user accounts, outings, budgets, generated plans, and expenses.
4. **AI Service:** Google Gemini generates outing suggestions based on the group's submitted preferences and budget.

---

## Project Structure

```text
broke-but-booked/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── index.html
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
├── screenshots/
│   └── screenshots/
│       ├── 01-home.webp
│       ├── 02-how-it-works.webp
│       ├── 03-features.webp
│       ├── 04-register.webp
│       ├── 05-login.webp
│       ├── 06-dashboard.webp
│       ├── 07-my-outings.webp
│       ├── 08-create-outing.webp
│       ├── 09-join-outing.webp
│       ├── 10-budget-setup.webp
│       ├── 11-budget-preferences.webp
│       ├── 12-outing-details.webp
│       ├── 13-voting.webp
│       ├── 14-ai-plans.webp
│       ├── 15-expenses.webp
│       └── 16-settlement.webp
│
└── README.md
```

---

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB (local installation or MongoDB Atlas)
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/Tanvi-yargattikar/broke-but-booked.git
cd broke-but-booked
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/broke-but-booked
JWT_SECRET=your_secure_jwt_secret
GEMINI_API_KEY=your_gemini_api_key

CLIENT_URL=http://localhost:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_app_password
EMAIL_FROM=your_email@gmail.com
```

Add your own credentials. Do not upload the `.env` file to GitHub.

Start the backend:

```bash
npm run dev
```

The backend runs at:

`http://localhost:5000`

API health check:

`http://localhost:5000/api/health`

### 3. Frontend Setup

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs at:

`http://localhost:5173`

---

## API Modules

| Module | Base Route | Functionality |
|---|---|---|
| Authentication | `/api/auth` | Registration, login, password reset |
| Outings | `/api/outings` | Create, view, and join outings |
| Budgets | `/api/budgets` | Submit and update budgets, group affordability |
| Plans | `/api/plans` | Generate plans, vote, view results, lock a plan |
| Expenses | `/api/expenses` | Add and retrieve expenses |
| Settlements | `/api/settlements` | Calculate group settlements |

Protected routes require a valid JWT authentication token.

---

## Testing

Backend tests use Jest and Supertest.

Run the tests from the server directory:

```bash
npm test
```

---

## Future Enhancements

- Real-time group collaboration and voting.
- Interactive maps and route suggestions.
- Integration with live travel and activity pricing.
- Notifications for outing updates and group decisions.
- Enhanced expense-splitting options.

---

## Developer

**Tanvi Yargattikar**

- GitHub: [Tanvi-yargattikar](https://github.com/Tanvi-yargattikar)
- Project Repository: [BROKE BUT BOOKED](https://github.com/Tanvi-yargattikar/broke-but-booked)

---

*BROKE BUT BOOKED — Make memories, not financial stress.*
