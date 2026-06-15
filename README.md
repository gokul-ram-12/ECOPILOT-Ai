# EcoPilot AI — Personal Climate Operating System

EcoPilot AI transforms carbon footprint awareness from a one-time calculation into a continuous, AI-powered behavior change journey. Acting as a persistent climate coach, it analyzes personal lifestyle choices, generates gamified weekly challenges, simulates future choices in real-time, and builds collective community accountability.

**Live Deployment Link**: [https://ecopilot-ai.vercel.app](https://github.com/gokul-ram-12/ECOPILOT-Ai) *(Configure environment variables in Vercel to unlock Gemini/Firebase)*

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
                                 User Browser
                                      │
                                      ▼
                             Vercel Edge Router
                                      │
                         ┌────────────┴────────────┐
                         ▼                         ▼
                  Next.js Static Assets      Serverless Functions
                     (Global CDN)              (Next.js API Routes)
                         │                         │
                         ▼                         ▼
                 ┌───────────────┬─────────────────┼────────────────────────┐
                 ▼               ▼                 ▼                        ▼
           Firebase Auth    Local Storage    Google Analytics          Gemini 2.5 Flash
           (Anon/Google)   (Offline-First)  (Interaction Stats)     (Report, Challenge, Chat)
                 │               │
                 ▼               ▼
           ┌───────────────────────┐
           │     Cloud Firestore   │
           │ (Real-time Sync Loop) │
           └───────────────────────┘
```

- **Frontend**: Next.js 14 App Router, TypeScript, Recharts, Lucide Icons, Vanilla CSS Modules.
- **Backend**: Serverless Next.js Route Handlers deploying automatically to Vercel edge functions.
- **Data Layers**: Cloud Firestore client SDK mapping, integrated with an automatic local storage fallback wrapper for seamless offline evaluation.

---

## 3. Database Schema (Firestore / Persistence Map)

The database layers are structured into three key collections. If environment keys are omitted, the application runs on a structured client-side replica of this exact schema inside `localStorage`.

### Collection 1: `users`
Documents are keyed by the user's `uid` (Firebase Auth ID).
```json
{
  "uid": "String (UID)",
  "name": "String",
  "email": "String",
  "photoURL": "String (DiceBear avatar link)",
  "createdAt": "Timestamp / ISO String",
  "level": "Number",
  "xp": "Number",
  "streak": "Number",
  "longestStreak": "Number",
  "lastActiveDate": "Timestamp / ISO String",
  "totalCO2Saved": "Number (kg)",
  "communityRank": "Number"
}
```

### Collection 2: `assessments`
Documents are keyed by `assess_${uid}`.
```json
{
  "id": "String (assess_UID)",
  "uid": "String (UID)",
  "transportScore": "Number (0-1000)",
  "foodScore": "Number (0-1000)",
  "energyScore": "Number (0-1000)",
  "shoppingScore": "Number (0-1000)",
  "travelScore": "Number (0-1000)",
  "totalScore": "Number (0-1000)",
  "breakdown": {
    "transport": "Number (kg CO2/yr)",
    "food": "Number (kg CO2/yr)",
    "energy": "Number (kg CO2/yr)",
    "shopping": "Number (kg CO2/yr)",
    "travel": "Number (kg CO2/yr)"
  },
  "recommendations": [
    {
      "category": "String (e.g. 'transport')",
      "title": "String",
      "co2Saved": "Number (kg)",
      "cost": "String ('Zero' | 'Low' | 'Medium')",
      "text": "String"
    }
  ],
  "createdAt": "Timestamp / ISO String"
}
```

### Collection 3: `collections`
Documents are keyed by `challenges_${uid}` or `chat_${uid}`.

* **`challenges_${uid}` document**:
```json
{
  "items": [
    {
      "id": "String",
      "title": "String",
      "description": "String",
      "category": "String",
      "estimatedCO2SavedKg": "Number",
      "xpReward": "Number",
      "difficulty": "String ('Easy' | 'Medium' | 'Hard')",
      "accepted": "Boolean",
      "completed": "Boolean",
      "loggedDates": "Array of strings (ISO dates)"
    }
  ]
}
```

* **`chat_${uid}` document**:
```json
{
  "items": [
    {
      "sender": "String ('user' | 'coach')",
      "text": "String",
      "timestamp": "Timestamp / ISO String"
    }
  ]
}
```

---

## 4. Google Services Used & Integration Map
- **Gemini 2.5 Flash**: Processes raw assessment metrics to build budget-aware reports, generates personalized weekly challenges matching high emissions fields, and conducts natural language dialogues as a context-aware chat coach.
- **Firebase Authentication**: Manages secure sessions, supporting Anonymous access (for initial instant setup) and Google Sign-In (for cross-device synchronization).
- **Cloud Firestore**: Holds persistent state for user profiles, assessment reports, goals, and chat histories, synchronizing instantly.
- **Google Analytics**: Captures custom events (e.g., challenges accepted, simulations performed, assessment completed) to monitor user engagement.

---

## 5. AI Prompt Engineering Documentation

### Prompt 1: Climate Report Generator
* **System Prompt**:
  `You are EcoPilot, an expert climate coach. Analyze this user's carbon assessment and generate a warm, actionable, personalized climate report. Respond strictly in valid JSON format matching this schema: { summary: string, topSources: [{ title: string, reason: string }], recommendations: [{ category: string, title: string, co2Saved: number, cost: string, text: string }] }. Avoid any markdown formatting in the output, write it as raw JSON.`
* **Prompt Evolution**:
  * *V1*: Freeform markdown text generation. Resulted in varying layouts and difficult-to-parse recommendation blocks.
  * *V2*: JSON constraints added. Resulted in occasional double-nesting or missing categories.
  * *V3 (Current)*: Strict JSON schema enforcement with explicitly defined keys (`co2Saved` as number, `cost` restricted to three levels) to guarantee seamless user interface rendering.

### Prompt 2: Persistent Coach Chat
* **System Prompt**:
  `You are EcoPilot, a friendly and knowledgeable personal climate coach. You know this user personally from their carbon score. Be warm, practical, and never preachy. Keep responses under 150 words. Refer to their current score, active goals, and streak metrics when responding to guide them.`
* **Prompt Evolution**:
  * *V1*: Standard LLM chat. Tended to write long essays and forgot the user's carbon score.
  * *V2 (Current)*: Context-injection added (dynamically prefixing the conversation history with the user's active scores and selected challenges). Strict length constraints (150 words) added to keep responses conversational.

---

## 6. GenAI vs Human Work Table

| Component | GenAI Contribution | Human Contribution | Description |
| :--- | :--- | :--- | :--- |
| **Logic & Formulas** | 10% | 90% | Carbon math formulas, emission factors, and local database sync fallbacks were designed and coded by hand to ensure absolute mathematical correctness. |
| **UI Components** | 40% | 60% | React components, layout compositions, and Recharts graph integrations were code-generated, then manually customized and structured. |
| **Aesthetic Styling** | 30% | 70% | Dark theme glassmorphism tokens, cockpit transitions, and responsive modules were built using pure CSS modules. |
| **AI Integrations** | 80% | 20% | System prompts, prompt structuring, and API response stream handling were generated by Gemini, with human-reviewed schema parsers. |

---

## 7. How to Run Locally

### Prerequisites
- Node.js (v18 or higher)
- npm

### 1. Configure Environment Variables
Create a `.env.local` file in the root directory and add:
```env
# Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Firebase Client SDK Configuration (Optional: runs in LocalStorage mock mode if omitted)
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

## 8. Compliance & Accessibility
EcoPilot AI is designed in compliance with the **WCAG 2.1 AA** accessibility standard:
- Contrast ratio exceeding 4.5:1 on all text panels.
- Semantic HTML tags (`<main>`, `<header>`, `<footer>`, `<aside>`, `<nav>`, `<table>`).
- Descriptive `aria-label` tags on hamburger toggles, sliders, and form components.
- Keyboard navigable form inputs and steppers.
- Full color-blind support by reinforcing color signals with icons and numeric metrics (e.g. green, orange, and red score categories are explicitly accompanied by badge labels and emoji flags).
