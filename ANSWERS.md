# Design Decisions for Habit Tracker

## 1. Visual Hierarchy
**Answer**: The visual hierarchy is established through strong typography and glassmorphic card boundaries. The header and current week prominently orient the user. Within the main grid, the most crucial elements—the habit name and its active streak—are anchored to the left. The grid itself uses low-contrast borders (`rgba(255, 255, 255, 0.03)`) to prevent clutter, allowing the vibrant checkboxes to immediately draw the eye and communicate completion status. Today's date is highlighted with neon cyan and bold text so users immediately know which column to interact with.

## 2. Color vs. Quiet
**Answer**: To make the app "glanceable," 90% of the UI remains "quiet." We used a deep dark base (`#07070b`) with translucent glass panels and muted text (`#8a8a9d`) for inactive elements (empty checkboxes, past days, day headers). Saturated colors are reserved exclusively for action and momentum: a vibrant neon cyan (`#00f3ff`) signals "done" (checked boxes), and a glowing orange/gold is used for active streaks. This contrast ensures that the user's successes physically glow against the dark background.

## 3. Scaling from 3 to 15 Habits
**Answer**: The layout is built with vertical scalability in mind. The main container adapts its height, and each habit row maintains a fixed, comfortable padding. When the list grows to 15 habits, the single-page layout simply extends down the page without breaking the grid alignment. The header and days-of-the-week row can be easily tracked, and alternating subtle hover states on rows (`rgba(255,255,255,0.02)`) help the eye trace across long grids horizontally.

## 4. Narrow Phone vs. Wide Laptop
**Answer**: On a wide laptop, the app displays a traditional dashboard grid. On a narrow phone screen (< 768px), the layout elegantly compresses. The habit name shifts from a left-side column to become a full-width header for each row. The 7-day grid is then placed directly underneath the habit name, ensuring the interactive checkboxes remain large and tap-friendly (`36x36px`) without requiring awkward horizontal scrolling. The streak counter moves adjacent to the habit name for a compact card-style layout.

## 5. Empty State and Checkmark Moments
**Answer**: 
- **Empty State**: Instead of a blank grid, the app features an inviting empty state with an animated, floating icon. The call-to-action focuses on the psychology of habit building ("Start small") and immediately provides an inline input field to "Spark Habit," removing friction from onboarding.
- **Checkmark Moment**: Ticking a habit is the app's core reward. We implemented a micro-animation that scales the box up, turns it neon cyan, adds a glow (`box-shadow`), and draws the checkmark with a snappy spring-physics pop. A small `navigator.vibrate(50)` is also triggered on supported mobile devices to provide tactile feedback, making the act of checking off a day deeply satisfying.

---

## 6. Start of the Week: Monday
**Decision**: The weekly grid starts on Monday.
**Defense**: While calendars in North America often start on Sunday, Monday aligns with the international ISO 8601 standard. More importantly, for the context of productivity and habit tracking, Monday is culturally understood as the psychological "fresh start" of the week. Grouping Saturday and Sunday at the end of the grid visually clusters the "weekend," allowing users to see their weekday consistency vs. weekend flexibility at a glance.

## 7. Definition of "Current Streak"
**Decision**: A current streak counts consecutively up to *yesterday* if today is unchecked, or up to *today* if today is checked. Today being unchecked does not break the streak.
**Defense**: A habit tracker's primary goal is to build momentum. If a streak visually resets to 0 first thing in the morning because the user hasn't completed their daily task yet, it can feel punitive and demoralizing. A streak should remain "alive" all day until it officially expires at midnight. By anchoring the baseline to yesterday (unless today is checked), we preserve the user's hard-earned streak while still motivating them to add to it today.
