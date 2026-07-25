Live Demo: [URL]

# Mulakat Defteri

Mulakat Defteri is a focused interview-practice app for junior developers preparing for technical interviews in Turkey. It helps users study common React, JavaScript, SQL, OOP, HTML/CSS, and HR questions in a repeatable card-based flow, while keeping progress in the browser.

The app is fully static: no backend, no accounts, and no database. Curated questions live in `src/data/questions.json`; personal questions can be added from the UI and are stored locally.

## Features

- Category-based question practice
- Answer reveal flow with readable code block styling
- Progress tracking with `Biliyorum` and `Tekrar Et` states
- Filter by difficulty and search by question text or tags
- Local custom questions with add, edit, delete, import, and export support
- Per-category and overall progress summaries
- Browser-only persistence with `localStorage`
- Responsive, focus-friendly interface for mobile and desktop

## Adding Questions

Curated questions are stored in:

```text
src/data/questions.json
```

Each question must follow this format:

```json
{
  "id": "react-001",
  "category": "react",
  "difficulty": "kolay",
  "question": "Soru metni",
  "answer": "Cevap metni. Markdown-style code blocks are supported.",
  "tags": ["hooks", "state"]
}
```

Allowed categories:

- `react`
- `javascript`
- `sql`
- `oop`
- `html-css`
- `hr`

Allowed difficulty values:

- `kolay`
- `orta`
- `zor`

Steps for adding a curated question:

1. Open `src/data/questions.json`.
2. Add a new object to the array.
3. Use a unique, stable `id`, such as `react-006`.
4. Choose one of the allowed `category` values.
5. Choose one of the allowed `difficulty` values.
6. Keep the question and answer concise.
7. Add useful tags for search and filtering.
8. Run the app and verify the question appears in the correct category.

Do not add curated question content directly inside React components. New curated content should only require changes to `questions.json`.

## Installation

```bash
git clone <repo-url>
cd MulakatDefteri
npm install
npm run dev
```

The local development server will print a URL such as:

```text
http://127.0.0.1:5173/
```

## Tech Stack

- React
- Vite
- JavaScript
- Tailwind CSS
- shadcn/ui
- Base UI
- lucide-react
- localStorage

## Screenshots

### Category Screen

![Category screen placeholder](docs/screenshots/category-screen.png)

### Question Card

![Question card placeholder](docs/screenshots/question-card.png)

### Answer Revealed

![Answer revealed placeholder](docs/screenshots/answer-open.png)

### Progress Summary

![Progress summary placeholder](docs/screenshots/progress-summary.png)
