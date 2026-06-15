# EcoPilot AI — Personal Climate Operating System

EcoPilot AI transforms carbon footprint awareness from a one-time calculation into a continuous, AI-powered behavior change journey. Acting as a persistent climate coach, it analyzes personal lifestyle choices, generates gamified weekly challenges, simulates future choices in real-time, and builds collective community accountability.

---

## 1. Problem & Opportunity
Most carbon footprint tools suffer from a critical flaw: **high drop-off rate**. Users input their data once, receive a generic carbon score (e.g. "4.2 tonnes of CO2"), and never return. There is no conversion from awareness to habit change, no personalized coaching, and no accountability.

EcoPilot AI solves this by delivering **six core pillars** of behavior change:
1. **Dynamic Assessment**: A 5-step guided wizard that breaks down transport, food, energy, shopping, and travel habits.
2. **Gemini Climate Analysis**: Immediately streams a budget-aware, personalized climate report tailored to user lifestyles.
3. **Weekly Gamified Challenges**: Adaptive missions (Easy, Medium, Hard) that target the user's highest emission categories.
4. **Future Impact Simulator**: An interactive tool with live equivalents (trees saved, driving miles avoided) showing cumulative impact over 1, 5, and 10 years.
5. **AI Climate Coach (Gemini Chat)**: A 24/7 persistent, context-aware chatbot that knows your score and helps you optimize.
6. **Community Leaderboard**: Social proof showing live collective carbon savings and streak metrics.

---

## 2. Technical Architecture

```
                       User Browser / Mobile
                                │
                                ▼
                     Next.js 14 (App Router)
                      CSS Modules Layouts
                                │
          ┌─────────────────────┼─────────────────────┐
          ▼                     ▼                     ▼
    Firebase Auth       Local Storage Mock       Firestore DB
  (Google OAuth Signin)  (Offline Persistence) (Real-time Profiles)
                                │
                                ▼
                       Next.js Route Handlers
                       (API Backend Engine)
                                │
                ┌───────────────┴───────────────┐
                ▼                               ▼
       Carbon Calc Engine               Gemini 2.5 Flash API
    (Regional Factors & Score)       (Reports, Challenges, Chat)
```

- **Frontend**: Next.js 14 App Router, TypeScript, Recharts, Lucide Icons, Vanilla CSS Modules.
- **Backend & Services**: Next.js Route Handlers, Gemini 2.5 Flash API, Firebase client SDK, browser-persistent fallback engine.

---

## 3. Database Schema (Firestore / Persistence Map)
The system operates on a dual-mode database wrapper. If Firebase config keys are absent, it operates on a structured, browser-persistent replica of these collections:
- **`users`**: Auth meta, points (XP), streak details, current levels, and community rank.
- **`assessments`**: Historical record of Transport, Food, Energy, Shopping, and Travel outputs.
- **`challenges` / `userChallenges`**: Status of weekly missions (`accepted`, `in_progress`, `completed`).
- **`chatHistory`**: Short-term conversational coach logs.

---

## 4. Google Services Used & Integration Map
- **Gemini 2.5 Flash**: Orchestrates personalized report generation, dynamically selects weekly challenges based on user footprint categories, and powers the 24/7 chat coach.
- **Firebase Auth**: Manages sign-in sessions.
- **Firestore**: Retains real-time records.

---

## 5. AI Prompt Engineering Documentation

### Prompt 1: Climate Report Generator
- **System**: `You are EcoPilot, an expert climate coach. Analyze this user's carbon assessment and generate a warm, actionable, personalized climate report. Respond in clean markdown.`
- **Inputs**: User's name, total footprint, category scores, top emission category, level, and streaks.
- **Output**: Returns a JSON object with:
  1. `summary`: Two sentences explaining their profile.
  2. `topSources`: Array of 3 items explaining where they emit most and why it matters.
  3. `recommendations`: 5 budget-aware, custom action goals with estimated carbon savings.
  4. `motivationalClose`: Warm closing remark.

### Prompt 2: Weekly Challenge Generator
- **System**: `You are EcoPilot's challenge engine. Generate 3 weekly sustainability challenges for this user. Challenges must be practical, budget-friendly, and achievable within 7 days.`
- **Inputs**: Top emission category, annual CO2 footprint, active streak, and user level.
- **Output**: Returns a JSON array of 3 challenge items containing title, description, category, estimated CO2 saved, XP reward, and difficulty.

### Prompt 3: Persistent Coach Chat
- **System**: `You are EcoPilot, a friendly and knowledgeable personal climate coach. You know this user personally from their data. Be warm, practical, and never preachy. Keep responses under 150 words unless the user asks for depth.`
- **Inputs**: User name, total carbon, score/1000, top category, streak days, level, active challenges count, and last 5 message turns.

---

## 6. How to Run Locally

### Prerequisites
- Node.js (v18 or higher)
- npm

### 1. Configure Environment Variables (Optional)
Create a `.env.local` file in the root directory and add:
```env
# Gemini API Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Client SDK Configuration (Optional: defaults to LocalStorage fallback if omitted)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Unit Tests
```bash
npm run test
```

### 4. Launch Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 7. Compliance & Accessibility
EcoPilot AI is designed in compliance with the **WCAG 2.1 AA** accessibility standard:
- Contrast ratio exceeding 4.5:1 on all text panels.
- Semantic HTML tags (`<main>`, `<header>`, `<footer>`, `<aside>`, `<nav>`, `<table>`).
- Descriptive `aria-label` tags on hamburger toggles, sliders, and form components.
- Keyboard navigable form inputs and steppers.
- Full color-blind support by reinforcing color signals with icons and numeric metrics (e.g. green, orange, and red score categories are explicitly accompanied by badge labels and emoji flags).
