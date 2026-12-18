# Quiz Website Builder v2.0 (Premium)

A high-performance, visually stunning quiz platform with 480+ built-in questions and a robust Admin Dashboard for dynamic quiz management. Features glassmorphic UI design, real-time results, and full database persistence.

## 🌟 Key Features

### 💎 Premium Design
- **Glassmorphic UI**: Frosted-glass effects, backdrop blurs, and elegant gradients across the login and dashboard pages.
- **Dynamic Animations**: Animated background elements and smooth transitions for a high-end feel.
- **Responsive Layout**: Optimized for all devices from mobile to desktop.

### 🛡️ Authentication & Security
- **Secure Access Protocol**: Encrypted password storage using Werkzeug security.
- **Forgot Password Flow**: Integrated identity recovery system with token-based reset and premium UI.
- **Dedicated Admin Login**: Separate secure entry for administrators at `/admin/login`.
- **Quiz Management**: Create new quiz categories (Java, English, etc.) directly from the interface.
- **Wizard-Style Creation**: 2-step process to define category metadata and add questions with specific counts.
- **Question Editor**: Set question text, 4 options, the correct answer, and detailed explanations.

### 📝 Quiz System
- **Dynamic Fetching**: Quizzes are loaded live from the backend database.
- **Randomization**: Uses Fisher-Yates shuffle to provide a unique test experience every time.
- **Enhanced Results**: Correct answers and detailed explanations are displayed **automatically** upon quiz completion.
- **History Tracking**: Full history of scores, time taken, and performance breakdowns for every user.

## 🛠️ Technology Stack

### Frontend
- **React 18.3.1** & **TypeScript**
- **Vite 6.3.5** (Fast Build/HMR)
- **Tailwind CSS 4.0+** (Utility-first styling)
- **Lucide React** (Modern Iconography)
- **React Router 7** (Advanced Routing)

### Backend
- **Python 3.8+** & **Flask**
- **PostgreSQL** (Production-grade database)
- **Flask-SQLAlchemy** (ORM)
- **Werkzeug Security** (Password Hashing)

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL
- Python 3.8+

### 2. Frontend Setup
```bash
npm install
npm run dev
```

### 3. Backend Setup
1. Create a `.env` in `/backend`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/quiz_db
FLASK_APP=app.py
FLASK_ENV=development
SECRET_KEY=your_secret_key
```
2. Install dependencies & Run:
```bash
cd backend
pip install -r requirements.txt
python app.py
```

## 📊 Database Schema

### `users`
Authenticated users with roles (User/Admin).
### `quiz_categories`
Dynamic quiz headers (React, Python, etc.) with metadata and icons.
### `questions`
Individual quiz questions linked to a category, containing options and explanations.
### `test_results`
Persistent records of quiz attempts with full `review_data` (JSON).

## 📁 Architecture Overview

```
Quiz Website Builder/
├── src/app/
│   ├── components/admin/    # Quiz Management Modals
│   ├── context/             # Auth & Global State
│   ├── data/                # Static Question Fallbacks
│   └── pages/               # Premium Login, Dashboard, Quiz, & Results
├── backend/
│   ├── app.py               # Main Flask API
│   ├── models/              # DB Models (SQLAlchemy)
│   └── migrate_admin.py     # Admin Initialization Script
└── README.md
```

## 🎯 Admin Credentials
Default admin credentials (initialized via `migrate_admin.py`):
- **Username:** `admin`
- **Password:** `admin123`

## 📝 License
This project is inspired by modern glassmorphic design principles and features 480+ high-quality questions for developer learning.