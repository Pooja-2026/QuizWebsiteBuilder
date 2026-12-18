# Quiz Website Testing Instructions

## Overview
This is a comprehensive programming quiz platform with authentication, multiple quiz categories, and detailed result tracking.

## Features Implemented

### 1. **Authentication System**
- Login and Registration pages with validation
- Email format validation
- Password minimum length (6 characters)
- Name validation (minimum 2 characters)
- Attractive background image with gradient overlay

### 2. **Quiz Categories** (11 Categories)
- ✅ C Programming - with output-based questions
- ✅ C++ - NEW! with output-based questions  
- ✅ C# - NEW! with output-based questions
- ✅ PHP
- ✅ Java
- ✅ Python
- ✅ JavaScript
- ✅ React
- ✅ Node.js
- ✅ Data Structures
- ✅ Aptitude

### 3. **Timer Functionality**
- ⏱️ Timer starts IMMEDIATELY when quiz page loads
- Counts up from 00:00
- Displays in MM:SS format
- Continues running throughout the quiz
- Final time is saved with results

### 4. **Quiz Features**
- Question navigation (Previous/Next buttons)
- Question grid navigator - click any question number
- Progress tracking
- Attempted questions counter
- Code-formatted questions (for output-based questions)
- Monospace font for code snippets

### 5. **Result Display**
- ✅ Score percentage
- ✅ Total questions
- ✅ Questions attempted
- ✅ Correct answers count (GREEN)
- ✅ **Wrong answers count (RED)** - prominently displayed
- ✅ Unattempted questions
- ✅ Time taken
- ✅ Performance breakdown with visual progress bars
- ✅ Performance message based on score

### 6. **Dashboard**
- Statistics overview (Quizzes completed, Average score, Available quizzes)
- Quiz history table with:
  - Quiz name
  - Date & time
  - Score with color coding
  - Questions attempted
  - Correct answers
  - **Wrong answers** (in RED)
  - Time taken
  - View Details button

### 7. **Data Persistence**
- All data stored in localStorage (simulating PostgreSQL database)
- User accounts stored
- Quiz results stored
- Results linked to user accounts

## Testing the Timer

1. **Register/Login:**
   - Go to registration page
   - Create account with:
     - Name: Test User
     - Email: test@example.com
     - Password: test123

2. **Start a Quiz:**
   - Click "Start Quiz" on any category (e.g., C++)
   - **IMPORTANT:** Notice the timer starts immediately at 00:00
   - The timer is in the top-right corner of the quiz header

3. **Verify Timer is Running:**
   - Wait a few seconds
   - The timer should increment: 00:01, 00:02, 00:03, etc.
   - Navigate between questions - timer continues running
   - Answer some questions
   - The timer will NOT stop until you click "Finish Quiz"

4. **Complete Quiz:**
   - Answer at least a few questions (mix of right and wrong answers)
   - Skip some questions to test "Unattempted" tracking
   - Click "Finish Quiz"
   - Check the results page shows the correct time elapsed

## Testing Wrong Answer Count

1. **During Quiz:**
   - Answer 3 questions correctly
   - Answer 2 questions incorrectly
   - Leave 1 question unattempted

2. **Check Results:**
   - Should show: 5 attempted, 3 correct, **2 wrong** (in RED)
   - Performance breakdown shows percentage bars for correct/wrong/unattempted
   - Wrong answers prominently displayed in red

3. **Check Dashboard:**
   - Go back to dashboard
   - View the history table
   - See the **Wrong** column showing your incorrect answers in RED

## Output-Based Questions

The new C++, C#, and updated C categories include "What is the output?" type questions with code snippets:

Example:
```
What is the output?

int x = 5;
cout << ++x << " " << x++;
```

These display in monospace font for better code readability.

## Color Coding

- **Score >= 80%:** Green (Excellent)
- **Score >= 60%:** Blue (Good)
- **Score >= 40%:** Yellow (Keep Practicing)
- **Score < 40%:** Red (Need More Practice)

## Data Storage

All data is stored in localStorage:
- `quizUsers` - User accounts
- `quizUser` - Currently logged in user
- `quizResults` - All quiz results with full details
