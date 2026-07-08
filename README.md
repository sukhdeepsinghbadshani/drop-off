# DropOff-Pulse

DropOff-Pulse is a powerful MERN-stack behavioral analytics tool and multi-step loan onboarding application. It is designed to track user progress and capture deep micro-friction points to help banks and financial institutions understand exactly *why* users abandon their application journeys.

## 🚀 Key Features

*   **Multi-Step Onboarding Wizard**: A beautifully designed 4-step loan application flow (Basic Profile, Income & Employment, Document Upload, Review & Submit).
*   **Micro-Friction Tracking Layer**: 
    *   **Dwell Timers**: Tracks active focus time vs. idle time on individual input fields.
    *   **Validation Error Counters**: Logs exactly how many times a user struggles with a specific field (e.g., PAN Card formatting).
    *   **Backtrack Monitor**: Tracks when a user hesitates and clicks the "Previous" button.
*   **Diagnostic Dashboard**: A real-time command center for managers to view:
    *   Live Conversion Funnels and drop-off rates.
    *   Friction Point Explorer (identifying which fields take the longest to fill out).
    *   Deep Abandonment Insights (average time spent before abandonment, backtracks before abandonment, and top error-causing fields).
*   **Reliable Data Delivery**: Uses `fetch` with `keepalive: true` to reliably beam session metrics to the backend exactly when a user closes their browser tab or navigates away.

## 🛠️ Tech Stack

**Frontend**
*   [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
*   [Tailwind CSS](https://tailwindcss.com/) (For modern, responsive styling)
*   React Router (For wizard step navigation)
*   Lucide React (For iconography)

**Backend**
*   [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/)
*   TypeScript
*   [MongoDB](https://www.mongodb.com/) (Using `mongodb-memory-server` for seamless local development without manual DB setup)
*   [Mongoose](https://mongoosejs.com/) (ODM for data modeling)

## 📁 Project Structure

```
lively-galileo/
├── backend/                  # Express API Server
│   ├── src/
│   │   ├── models/           # Mongoose schemas (Applicant, BehaviorLog)
│   │   └── app.ts            # Main application and API routes
│   ├── test-abandon.ts       # Script to manually test abandonment tracking
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                 # React UI
│   ├── src/
│   │   ├── components/       # Reusable components (e.g., TrackedInput)
│   │   ├── context/          # State management (TrackingContext)
│   │   ├── pages/            # Wizard steps and Dashboard UI
│   │   ├── App.tsx           # Main application routing
│   │   └── index.css         # Global styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## 🚦 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) (v18+) installed on your machine.

### Installation & Running

The project is split into two separate servers: the frontend and the backend. You will need to start both.

#### 1. Start the Backend

Open a terminal and run the following commands:

```bash
cd backend
npm install
npm run dev
```
*The backend will start on `http://localhost:5000`. It initializes an in-memory MongoDB instance automatically on the first run.*

#### 2. Start the Frontend

Open a **new** terminal window and run:

```bash
cd frontend
npm install
npm run dev
```
*The frontend will start on `http://localhost:5173` (or `5174` if the port is busy).*

### Using the Application

1.  **Wizard**: Navigate to `http://localhost:5173/wizard` to go through the loan application process. Try filling out fields, triggering validation errors (e.g., entering an invalid PAN card), and hitting the back button.
2.  **Abandonment**: Close the tab entirely to simulate an abandonment. The frontend will reliably ping the backend with your friction data before the browser shuts down the page.
3.  **Dashboard**: Open `http://localhost:5173/dashboard` to view the live analytics, funnel drop-offs, and exactly where users are struggling.

## 🤝 Contributing
Feel free to open issues or submit pull requests for bug fixes and feature enhancements.


![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)
![alt text](image-3.png)
![alt text](image-4.png)