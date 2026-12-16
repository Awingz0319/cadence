# Cadence — Full-Stack Habit Tracker

A responsive habit-tracking web application built with React, Vite, Tailwind CSS, and Supabase. Designed to help users build daily routines with timezone-aware streak tracking, preset habit templates, customizable accent themes, and visual progress analytics.

## Screenshots

|         Dashboard & Weekly Progress          |     Activity Heatmap & Habit Management      |
| :------------------------------------------: | :------------------------------------------: |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Analytics](docs/screenshots/analytics.png) |

## Key Features

- **Authentication & Security:** Email/password sign-up and login powered by Supabase Auth, paired with a real-time password strength checklist (`PasswordChecklist`).
- **Habit Management & Presets:** Create, edit, and organize daily habits from scratch or via built-in habit presets (`habitPresets`).
- **Timezone-Aware Streak Engine:** Custom streak calculation logic (`streakCalculator`) that accurately tracks current and longest streaks across local timezones.
- **Data Visualizations:** Interactive weekly completion bar charts (`WeeklyChart`) and a GitHub-style consistency grid (`ActivityHeatmap`) built with Recharts.
- **Custom Themes & Settings:** Dynamic accent color customization (`themeHelper`) and user preferences persisted in Supabase.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Recharts
- **Backend & Database:** Supabase (PostgreSQL, Authentication, Row-Level Security)
- **Tooling:** Git (feature-branch workflow), ESLint

## Local Setup

1. **Clone the repository:**
    ```bash
    git clone [https://github.com/Awingz0319/YOUR-NEW-REPO-NAME.git](https://github.com/Awingz0319/YOUR-NEW-REPO-NAME.git)
    cd YOUR-NEW-REPO-NAME
    ```
2. **Install dependencies:**
    ```bash
    npm install
    ```
3. **Configure environment variables:**
   Create a .env file in the root directory and add your Supabase credentials:
    ```code snippet
    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```
4. **Run the development server:**
    ```bash
    npm run dev
    ```
