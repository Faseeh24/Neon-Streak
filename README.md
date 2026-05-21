# Neon Streak - Habit Tracker

![Neon Streak Preview](Preview.png)

## Overview
**Neon Streak** is a sleek, modern, and highly responsive single-page web application designed for tracking daily habits and maintaining long-term streaks. Built with a bespoke "Deep Dark Glassmorphism" aesthetic, it utilizes vibrant neon accents against a deep background to instantly communicate your progress at a glance. 

This project goes beyond a standard dashboard by prioritizing information design and user momentum. It focuses heavily on rewarding interactions, offering smooth micro-animations and intuitive navigation so you can quickly mark your progress and get back to your day.

## Key Features
- **Intuitive Weekly Grid**: View all your habits alongside a rolling 7-day calendar. Navigate effortlessly between past, current, and future weeks.
- **Intelligent Streak Tracking**: Your streaks are calculated automatically, anchoring to "yesterday" if you haven't checked off today yet. This ensures you never lose motivation first thing in the morning.
- **Glanceable Information Design**: A quiet, low-contrast interface ensures that your completed tasks—highlighted in vibrant cyan—and active streaks physically pop off the screen.
- **Micro-Animations**: Experience a deeply satisfying spring-physics burst animation with every checked habit.
- **Responsive Layout**: Elegantly scales from a dense desktop grid to a touch-friendly mobile card layout without compromising aesthetics.
- **Persistent Storage**: Backed by a lightweight SQLite database so your habits and history are securely saved.

## Tech Stack
- **Frontend**: Vanilla HTML5, CSS3, and JavaScript (ES6+). No heavy frameworks, purely bespoke responsive styling.
- **Backend**: Python 3 and Flask.
- **Database**: SQLite3.

## Prerequisites
To run this application locally, you will need:
- [Python 3.8+](https://www.python.org/downloads/)
- `pip` (Python package installer)

## Running Locally

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Faseeh24/Neon-Streak.git
   cd neon-streak
   ```

2. **(Optional) Create a Virtual Environment**
   It is recommended to use a virtual environment to manage dependencies.
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

3. **Install Dependencies**
   Install the required Python packages (Flask).
   ```bash
   pip install -r requirements.txt
   ```

4. **Initialize the Database**
   The application uses an SQLite database (`tracker.db`). It will be automatically created when you run the application, but you can also initialize it manually if needed:
   ```bash
   python database.py
   ```

5. **Start the Flask Server**
   ```bash
   python app.py
   ```
   The server will start on `http://127.0.0.1:5000`.

6. **View the Application**
   Open your preferred web browser and navigate to:
   [http://127.0.0.1:5000](http://127.0.0.1:5000)

## Design Philosophy
A habit tracker lives or dies by its friction. Neon Streak minimizes friction through an inviting empty state, inline input forms, and immediate visual feedback. 90% of the UI remains quiet (`#07070b` backgrounds, muted text) so that the remaining 10%—your actual progress—glows brilliantly.

## License
This project is open-sourced under the MIT License. Feel free to use, modify, and distribute it.
