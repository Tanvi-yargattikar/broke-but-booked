# BROKE BUT BOOKED

### Big plans. Tiny budgets. Zero excuses.

**BROKE BUT BOOKED** is a budget-first group outing planner that helps friends plan trips and outings without exceeding anyone's budget. Members can create or join outings, submit their individual budgets and preferences, receive AI-generated plans, vote on their favourite plan, and manage shared expenses and settlements.

---

## 1. Key Features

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

## 2. Technology Stack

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

## 3. System Architecture

BROKE BUT BOOKED follows a client-server architecture.

1. **Frontend:** React provides the user interface and communicates with the backend through REST APIs.
2. **Backend:** Express.js handles authentication, outing management, budgets, plans, expenses, and settlements.
3. **Database:** MongoDB stores user accounts, outings, budgets, generated plans, and expenses.
4. **AI Service:** Google Gemini generates outing suggestions based on the group's submitted preferences and budget.

---

## 4. Project Structure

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
├── broke-but-booked demo.mp4
└── README.md
```

---

## 5. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB (local installation or MongoDB Atlas)
- Google Gemini API key

### Step 1: Clone the Repository

```bash
git clone https://github.com/Tanvi-yargattikar/broke-but-booked.git
cd broke-but-booked
```

### Step 2: Backend Setup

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

Backend URL: `http://localhost:5000`

API health check: `http://localhost:5000/api/health`

### Step 3: Frontend Setup

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

---

## 6. API Modules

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

## 7. Project Demonstration

Watch the complete demonstration of BROKE BUT BOOKED, showcasing the application's interface, features, and main user workflows.

**[▶ Watch BROKE BUT BOOKED – Project Demo](https://drive.google.com/drive/folders/19PHODY4FVISL-ZUCVyBY5e6b2fAsCJel?usp=drive_link)**
The demonstration covers the application's main functionality, including user authentication, outing creation and joining, budget preferences, AI-generated outing plans, group voting, expense tracking, and settlements.

---

## 8. AI Development Experience – Code0

Code0 was used as an AI-assisted development tool during the development of BROKE BUT BOOKED.

It supported the development workflow by helping break down requirements, explore implementation approaches, generate code suggestions, and troubleshoot development issues.

The development process involved:

1. **Requirement Understanding:** Breaking project requirements into smaller development tasks.
2. **Prompt Engineering:** Providing clear prompts describing the expected functionality.
3. **Code Generation:** Using Code0 to assist with implementation and code suggestions.
4. **Code Review and Modification:** Reviewing generated output and adapting it to the existing project structure.
5. **Testing and Debugging:** Running the application, identifying errors, and verifying implemented functionality.

AI-generated suggestions were treated as development assistance. The resulting code was reviewed, integrated, and tested as part of the project development process.

---

## 9. Specific Tasks Performed Using Code0

The following tasks describe the areas of development where Code0 assistance was used.

### Task 1: Frontend UI Development

- **Objective:** Develop a responsive React interface for a group outing planner.
- **Prompt:** Assist in building reusable React components and responsive layouts for the application's pages.
- **Output:** Frontend component and styling suggestions.
- **My Contribution:** Adapted the components to the project design and connected the interface with the application workflow.
- **Verification:** Ran the frontend and checked the user interface.

### Task 2: Backend API Development

- **Objective:** Implement backend functionality using Node.js and Express.js.
- **Prompt:** Assist in creating REST API routes and controllers for authentication and outing management.
- **Output:** API implementation suggestions and backend code.
- **My Contribution:** Integrated and adapted the logic to the existing backend structure.
- **Verification:** Tested API requests and responses.

### Task 3: Database Integration

- **Objective:** Structure and manage application data using MongoDB and Mongoose.
- **Prompt:** Assist in designing schemas for users, outings, budgets, and expenses.
- **Output:** Database schema and model suggestions.
- **My Contribution:** Adapted the models to the application's requirements.
- **Verification:** Checked database records and operations using MongoDB Compass.

### Task 4: AI-Powered Outing Plan Generation

- **Objective:** Integrate AI-based outing recommendations.
- **Prompt:** Assist in integrating Google Gemini API to generate outing plans based on group budgets and preferences.
- **Output:** AI integration and response-handling suggestions.
- **My Contribution:** Integrated the functionality into the outing-planning workflow.
- **Verification:** Tested plan generation using outing and budget information.

### Task 5: Debugging and Testing

- **Objective:** Identify and resolve development issues.
- **Prompt:** Help analyze frontend, backend, and API integration errors and suggest possible fixes.
- **Output:** Error explanations and debugging suggestions.
- **My Contribution:** Reviewed and applied relevant fixes.
- **Verification:** Ran the application and backend tests to check the implementation.

---

## 10. Testing

Backend tests use Jest and Supertest.

Run the tests from the server directory:

```bash
npm test
```

---

## 11. Future Enhancements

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
