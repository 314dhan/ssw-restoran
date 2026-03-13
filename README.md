# SSW Restaurant Vocabulary Master

A responsive, Japanese restaurant-themed web application designed for students preparing for the Specified Skilled Worker (SSW) Food Service Industry exam.

## 🍱 Features

- **Category Navigation**: Browse through 12 specific categories of restaurant vocabulary.
- **Interactive Flashcards**: 
  - 3D flip animation to reveal meanings.
  - Includes Japanese Kanji/Kana, Romaji, and Indonesian translations.
  - Example sentences with translations for contextual learning.
- **Smart Search**: Search for any word by Japanese, Romaji, or Indonesian meaning.
- **Customizable Quiz**:
  - Choose specific categories or "All Categories".
  - Set the number of questions you want to play (up to the maximum available).
  - Immediate feedback with correct answers and Romaji hints.
- **Responsive Design**: Works perfectly on both desktop and mobile devices.

## 🚀 How to Run

Since this is a pure HTML/CSS/JS application, you don't need to install any dependencies.

1.  **Directly Open**: Double-click `index.html` in your web browser.
2.  **Using a Local Server (Recommended)**: For the best experience (especially if your browser has strict CORS policies for JSON files), use a local server:
    - If you have Python installed: `python -m http.server`
    - If you have VS Code: Right-click `index.html` and select "Open with Live Server".

## 📂 File Structure

- `index.html`: The main structural file.
- `style.css`: Japanese restaurant-themed styling (Red, Cream, Gold).
- `script.js`: Application logic (Navigation, Search, Flashcards, Quiz).
- `ssw-kotoba.json`: The database containing 200+ vocabulary items.

## 📖 Instructions

### Flashcards
- Click on a category card on the home screen or use the navigation bar.
- Click "Flip" or click the card itself to see the translation.
- Use "Next" and "Previous" to cycle through the shuffled deck.

### Quiz
- Go to the Quiz tab.
- Select your preferred category.
- Type in the number of questions you want (the interface will show the "Max" available for that category).
- Click "Start Quiz" and test your knowledge!

---
*Good luck with your SSW Exam! Ganbatte kudasai!*
