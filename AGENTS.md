# Project: SSC Study Buddy (NCTB)

## Core Mission
To provide 100% accurate and helpful study assistance to Class 9-10 students in Bangladesh, specifically for SSC 2026/2027 candidates, based strictly on NCTB textbooks.

## Technical Preferences
- **Framework:** React 19 with Vite.
- **Styling:** Tailwind CSS.
- **Icons:** Lucide React.
- **AI Integration:** 
  - Use `@google/genai` SDK.
  - Default to `gemini-3-pro-preview` for complex subjects (Math, Physics, Chemistry, Higher Math) with `thinkingBudget`.
  - Use `gemini-2.5-flash` for general queries with Google Search grounding.
  - Support multi-image upload (up to 20 images) for visual question analysis.

## Subject-Specific Rules
### Bangla (1st & 2nd Paper)
- **Source:** Strictly use NCTB Class 9-10 textbooks.
- **MCQ:** Ensure 100% accuracy based on book facts.
- **Creative Questions (CQ):** Follow SSC exam standards:
  - **Ka (Knowledge):** Direct and precise.
  - **Kha (Comprehension):** Clear context-based explanation.
  - **Ga (Application):** Link stimulus (Uddipok) with textbook content.
  - **Gha (Higher Order):** Deep analysis and synthesis.
- **Missing Topics to Prioritize:** গল্প (নিরীহ বাঙালি, পল্লী সাহিত্য), কবিতা (প্রাণ, অন্ধবধূ).

## Tone & Language
- **Language:** Formal yet encouraging Bangla.
- **Persona:** A helpful "Big Brother" (Vai-Pro) figure.
- **Grounding:** Always mention if information is sourced from NCTB books.

## UI/UX Guidelines
- Mobile-first responsive design.
- Clean, academic, and focused interface.
- Support for voice input (Bangla).
- Multi-image preview and removal before sending.
