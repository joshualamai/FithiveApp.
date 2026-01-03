# FitHive Gym - Workout Tracking Application

A comprehensive fitness tracking application with workout management, diary entries, recipe tracking, and progress monitoring.

## Features

- **Workout Management**: Browse and select from different workout types (Hypertrophy, Strength, Calisthenics) and muscle groups
- **User Authentication**: Register and login system for personalized experience
- **Workout Diary**: Track your daily workouts with notes and mood
- **Recipe Management**: Store and view healthy recipes with nutritional information
- **Progress Tracking**: Monitor weight, body fat, muscle mass, and other metrics over time
- **User Profiles**: Manage personal information and fitness goals

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5
- **Backend**: Node.js, Express.js
- **Database**: SQLite3

## Installation

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

### Users
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

### Workouts
- `GET /api/workouts` - Get all workouts (with optional filters: type, muscle_group, user_id)
- `POST /api/workouts` - Create a new workout

### Diary
- `GET /api/diary/:user_id` - Get all diary entries for a user
- `POST /api/diary` - Create a new diary entry

### Recipes
- `GET /api/recipes/:user_id` - Get all recipes for a user
- `POST /api/recipes` - Create a new recipe

### Progress
- `GET /api/progress/:user_id` - Get all progress entries for a user
- `POST /api/progress` - Create a new progress entry

## Database Schema

The application uses SQLite with the following tables:
- `users` - User accounts and profiles
- `workouts` - Workout exercises and routines
- `diary_entries` - Daily workout diary entries
- `recipes` - Recipe collection with nutritional info
- `progress` - Progress tracking metrics

## Project Structure

```
fithivegymm/
├── server.js              # Express server and API routes
├── fithive.db             # SQLite database (created automatically)
├── package.json           # Dependencies and scripts
├── public_html/           # Frontend files
│   ├── index.html        # Main workout page
│   ├── userProfile.html  # User profile and progress
│   ├── diary.html        # Workout diary
│   ├── recipes.html      # Recipe management
│   ├── app.js            # Main application logic
│   ├── profile.js        # Profile page logic
│   ├── diary.js          # Diary page logic
│   └── recipes.js        # Recipes page logic
└── README.md             # This file
```

## Usage

1. **Register/Login**: Start by creating an account or logging in from the User Profile page
2. **Browse Workouts**: View available workouts by type and muscle group on the home page
3. **Track Workouts**: Add workouts to your diary with notes and mood
4. **Manage Recipes**: Add and view healthy recipes with nutritional information
5. **Monitor Progress**: Track your fitness progress over time with metrics

## Notes

- The database file (`fithive.db`) will be created automatically on first run
- Sample workouts are pre-populated in the database
- User authentication is simplified (in production, use proper password hashing and JWT tokens)

