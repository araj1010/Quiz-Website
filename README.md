# 🏆 MAIT Knowledge Quiz

An interactive, responsive, and visually stunning web-based quiz application dedicated to Maharaja Agrasen Institute of Technology (MAIT). Built with clean semantic HTML5, modern vanilla CSS3, and robust ES6+ JavaScript, this project was developed as part of the **Web Technologies Assignment I (CIE-356T)**.

---

## 🌟 Features

### 🎮 Quiz Experience
- **Interactive Gameplay:** A 10-question quiz testing players on MAIT's history, departments, admission criteria, fests, and student activities.
- **Dynamic Circular Timer:** An SVG-based countdown ring offering **30 seconds per question**. The timer turns red and pulses when the remaining time drops below 8 seconds.
- **Live Progress Tracking:** An animated progress bar and live counters keep players informed of their current question index and score.
- **Instant Visual Feedback:** Upon selection, answers are highlighted immediately (green for correct, red with a shake animation for incorrect). An informational explanation is displayed to reinforce learning.
- **Detailed Results & Breakdown:** At completion, users receive a performance-based trophy (🏆, 🎯, or 📚) and a scrollable question-by-question analysis showing correct/incorrect/timed-out statuses.

### 🛡️ Administrative Control Panel
- **Secured Authentication:** Password-protected dashboard allowing administrators to log in and manage the question bank.
- **CRUD Operations:** Administrators can add new questions, modify existing ones, or delete them in real-time.
- **Session Persistence:** Custom/modified questions are saved to `sessionStorage`, persisting across browser refreshes during the session.

### ♿ Accessibility & UX
- **Keyboard Navigation:** Players can answer questions using keys `1`-`4` or `A`-`D` on their keyboards.
- **Semantic HTML & ARIA:** Leverages proper HTML5 layout tags, standard labels, and `aria-live` feedback regions for screen reader compatibility.
- **Premium Aesthetics:** Features custom Google Fonts (`Syne` and `DM Sans`), glassmorphism cards, glowing ambient animated blobs, and smooth transition animations.

---

## 📂 Project Structure

```text
Project_1/
├── index.html     # Semantic structure & layout elements (Screens, Modals, SVGs)
├── style.css      # Custom styling, dark theme, HSL/HEX variables, and keyframe animations
├── quiz.js        # Core logic: state management, event handling, timers, and sessionStorage sync
├── logo.png       # Official MAIT Logo asset
└── README.md      # Project documentation
```

---

## 🛠️ Tech Stack & Design System

- **Structure:** Semantic HTML5 (`<section>`, `<header>`, `<main>`, `<svg>`)
- **Styling:** CSS3 Custom Properties (variables), Flexbox & CSS Grid, responsive media queries, and performance-friendly animations (`blobPulse`, `floatEmoji`, `questionSlide`, `incorrectShake`)
- **Logic:** Vanilla ES6+ JavaScript (Strict mode, sessionStorage API, state synchronization, interval timers)
- **Design Tokens:**
  - **Primary Theme:** Deep Dark Mode (Background: `#0c0e14`, Surface: `#141720`)
  - **Accents:** Warm Gold (`#f5a623`), Coral Red (`#e8523a`), Success Green (`#2ed573`)
  - **Typography:** `DM Sans` for body copy, fallback fonts, and smooth spacing

---

## 🚀 Running the Project

Since the project is built entirely on client-side vanilla technologies, it requires no installation, builds, or server processes.

1. **Clone or Download** the `Project_1` directory to your local machine.
2. **Open index.html** in any modern web browser (Chrome, Firefox, Safari, Edge):
   - Double-click the file, or
   - Right-click and choose **Open With...** -> your browser.
3. *Alternatively*, serve it via a local development server (e.g. VS Code Live Server extension, or python's `http.server` command):
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

---

## 🔑 Administrative Access

To enter the admin panel and manage questions:
1. Click the **Admin Panel** button on the landing page.
2. Log in using the following demonstration credentials:
   - **Username:** `admin`
   - **Password:** `mait@2027`

*Note: In a production environment, credential checks and database persistence would be handled securely on the server side.*

---

## 🎹 Keyboard Shortcuts (Quiz Screen)

| Key | Action |
|---|---|
| `1` or `A` / `a` | Select Option A |
| `2` or `B` / `b` | Select Option B |
| `3` or `C` / `c` | Select Option C |
| `4` or `D` / `d` | Select Option D |
| `Space` or `Enter` | Trigger active button/input |

---