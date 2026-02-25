# Monkey Typing Timer

A playful productivity application that visualizes the Infinite Monkey Theorem. Users enter target text, and a virtual "monkey" attempts to randomly type it character by character. The app displays real-time typing progress, elapsed time, probability calculations, and celebrates when the monkey successfully matches the target text. Built as a single-page React application with an Express backend.

## Key Features
- **Dynamic Reward System**: Earn rarity-based gift boxes (Legendary, Diamond, Gold, etc.) with probabilities scaling based on focus duration.
- **Pomodoro Mode**: Integrated focus timer with specialized monkey typing logic for work and break cycles.
- **Word Collection**: Collect rare English words found by the monkey and build your own dictionary.
- **Roulette & Mining**: Extra mini-games to earn tickets and discover special rewards.
- **Nintendo-Style UI**: Engaging, playful design with smooth animations and sound effects.

## Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Framer Motion, shadcn/ui.
- **Backend**: Express 5, Node.js, TypeScript.
- **Data**: In-memory storage with Zod schema validation, ready for PostgreSQL/Drizzle ORM.
- **Build**: Vite (frontend), esbuild (server).
