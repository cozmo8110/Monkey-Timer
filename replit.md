# Monkey Typing Timer

## Overview

A playful productivity application that visualizes the Infinite Monkey Theorem. Users enter target text, and a virtual "monkey" attempts to randomly type it character by character. The app displays real-time typing progress, elapsed time, probability calculations, and celebrates when the monkey successfully matches the target text. Built as a single-page React application with an Express backend.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: React Query for server state, React hooks for local state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth transitions and celebrations
- **Theme**: Light/dark mode support with system preference detection

### Backend Architecture
- **Framework**: Express 5 running on Node.js
- **Language**: TypeScript with tsx for development
- **API Pattern**: RESTful JSON API under `/api` prefix
- **Build Tool**: Vite for frontend, esbuild for server bundling

### Data Storage
- **Current Implementation**: In-memory storage using Map data structure
- **Schema Definition**: Zod schemas in `shared/schema.ts` for type safety
- **Database Ready**: Drizzle ORM configured with PostgreSQL dialect (not yet connected)
- **Data Model**: TypingSession tracks target text, elapsed time, attempts, matched length, and completion status

### Key Design Patterns
- **Monorepo Structure**: Client code in `client/`, server in `server/`, shared types in `shared/`
- **Path Aliases**: `@/` for client source, `@shared/` for shared code
- **Custom Hooks**: `useMonkeyTyping` handles random character generation and matching logic; `useTimer` manages elapsed time with Pomodoro support
- **Component Composition**: Atomic UI components from shadcn/ui composed into feature components

### Costume System
- **Unlock Conditions**: Pomodoro count, consecutive day streak, or word discovery count
- **Costumes**: シルクハット(1 pomo), キャップ(5 pomo), サンタ(3-day streak), 魔法使い(50 words), 王冠(7-day streak), 忍者(500 words), 軍帽(30 pomo)
- **Storage**: Selected costume saved to localStorage under "monkey_costume" key
- **UI**: Emoji overlay shown above the monkey on the home card; costume picker dialog accessible via "着替え" button

### Banana Break System
- **Trigger**: During Pomodoro break phase, a banana button appears (max 3 bananas)
- **Effect**: Each banana = +50% speed multiplier for the next work session (3 bananas = ×2.5)
- **Implementation**: `speedMultiplier` state in App.tsx passed to `useMonkeyTyping`; hook uses it to reduce interval ms and increase batch size
- **UI**: 🍌 icons fill up in the break phase; "バナナブースト ×N.N" badge shown during boosted work session

### Consecutive Streak System
- **Tracking**: `calculateStreak()` reads from `monkey_focus_history` in localStorage and counts consecutive calendar days
- **Streak Bonus**: 3+ days = +2% to rare box probabilities; 7+ days = +5% bonus (applied in generateGiftBox)
- **UI**: Streak card in sidebar shows current streak with color (yellow ≥3, orange ≥7) and fire/star emoji

### Gift Box Reward System
- **Trigger**: Awarded when a Pomodoro work cycle (25 minutes) completes
- **Box Types**: Diamond (5%), Gold (15%), Silver (30%), Bronze (50%) with weighted random selection
- **Word Counts**: Diamond=20, Gold=10, Silver=5, Bronze=1 words per box
- **Word Selection**: Random 7+ letter words from English dictionary
- **Storage**: Claimed words saved to localStorage under "monkey_found_words" key
- **UI**: Animated gift box opening experience with Framer Motion

### Build and Development
- **Development**: Vite dev server with HMR proxied through Express
- **Production**: Static files served from `dist/public`, server bundled to `dist/index.cjs`
- **Type Checking**: Strict TypeScript with path mapping

## External Dependencies

### UI Component Library
- **shadcn/ui**: Pre-built accessible components based on Radix UI primitives
- **Radix UI**: Low-level UI primitives for dialogs, tooltips, dropdowns, etc.
- **Lucide React**: Icon library

### Database (Prepared but not active)
- **Drizzle ORM**: SQL query builder and ORM
- **PostgreSQL**: Target database (requires DATABASE_URL environment variable)
- **connect-pg-simple**: Session storage for PostgreSQL

### Fonts (Google Fonts)
- Inter: Primary UI font
- JetBrains Mono / Fira Code / Geist Mono: Monospace fonts for typing display

### Development Tools
- **Vite**: Frontend bundler with React plugin
- **esbuild**: Server bundling for production
- **Replit Plugins**: Runtime error overlay, cartographer, dev banner for Replit environment