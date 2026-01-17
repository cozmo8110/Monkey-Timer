# Design Guidelines: 猿のタイピング集中タイマー

## Design Approach

**Selected Approach**: Reference-Based (Playful Productivity)
Drawing inspiration from Duolingo's character-driven engagement, Forest's focus timer clarity, and Linear's smooth modern aesthetics. This creates a delightful balance between whimsical concept and serious productivity tool.

**Core Principle**: Playful professionalism - the infinite monkey theorem is humorous, but users are here to focus. Design should be charming without being distracting.

---

## Typography System

**Font Families**:
- UI Elements: Inter (Google Fonts) - weights 400, 500, 600, 700
- Typing Display: JetBrains Mono (Google Fonts) - weight 400, 500 for authentic typewriter feel
- Headings: Inter - weight 700

**Hierarchy**:
- App Title: text-2xl md:text-3xl font-bold
- Section Headers: text-lg font-semibold
- Timer Display: text-5xl md:text-6xl font-bold (Inter)
- Monkey Typing Output: text-lg md:text-xl font-mono (JetBrains Mono)
- User Input: text-base font-mono
- Estimated Time: text-sm md:text-base font-medium
- Body Text: text-sm

---

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 8, 12, 16
- Micro spacing: p-2, gap-2
- Standard spacing: p-4, gap-4, m-4
- Section spacing: p-8, py-12, gap-8
- Large breaks: py-16

**Container Structure**:
- Max width: max-w-4xl mx-auto (centered single-column focus)
- Padding: px-4 md:px-8
- Full viewport height: min-h-screen with flex centering

---

## Component Library

### Core Layout

**Main Container**:
- Centered vertical layout with subtle gradient background
- Three main zones: Header (app title + description), Main Focus Area (input + monkey display), Status Panel (timer + estimates)

### Input Section

**Text Input Area**:
- Large textarea with monospace font
- Rounded corners (rounded-lg)
- Prominent border, focus state with ring
- Placeholder: "Enter English text for the monkey to type..."
- Character count display below input
- Clear/Reset button positioned top-right of textarea

### Monkey Display Zone

**Typing Output Container**:
- Card-style container (rounded-xl, shadow-lg)
- Monkey illustration/emoji (🐵) positioned top-left of typing area
- Typewriter paper texture background (subtle)
- Monospace typing output with:
  - Matched characters: highlighted in success state
  - Current attempt: normal state
  - Blinking cursor animation
- Attempt counter badge (e.g., "Attempt #1,432,891")

### Timer & Statistics Panel

**Timer Display**:
- Large, bold numbers in circular/rounded container
- Format: HH:MM:SS
- Play/Pause/Reset controls below timer
- Icon-based buttons with tooltips

**Estimated Time Display**:
- Humorous astronomical numbers displayed prominently
- Format: "Estimated completion: 10^42 years" with scientific notation
- Small explanation text: "Based on pure random chance"
- Probability percentage shown (extremely small number)

**Progress Indicators**:
- Attempts per second counter
- Total attempts counter (with comma separators)
- Current matching streak (longest consecutive matches)

### Controls & Actions

**Primary Buttons**:
- Start/Stop Timer: Large, rounded-full button
- Input Submit: "Let the monkey begin!" - rounded-lg, prominent
- Reset Everything: Secondary style, outline variant

**Secondary Controls**:
- Speed adjustment slider (typing speed simulation)
- Sound toggle (for typewriter click sounds)

### Achievement/Completion State

**Success Animation**:
- Full-screen celebration overlay when (miraculously) text matches
- Confetti particle effects
- Monkey celebration animation/illustration
- Time taken display
- Share/Screenshot button

---

## Visual Elements & Icons

**Icon Library**: Heroicons (via CDN)
- Timer: clock icon
- Play/Pause: play/pause icons  
- Reset: arrow-path icon
- Settings: cog-6-tooth icon
- Success: trophy/check-circle icons

**Monkey Character**:
- Use emoji 🐵 initially or illustration placeholder
- Positioned as "typing" at typewriter
- Subtle typing animation (head bob, arms moving)

**Decorative Elements**:
- Typewriter key illustrations as subtle background
- Paper texture overlay on typing output area
- Vintage badges for statistics (attempt counters)

---

## Animations

**Typing Effect**:
- Characters appear one-by-one with typewriter timing
- Blinking cursor animation (CSS animation)
- Subtle shake when incorrect character typed

**Monkey Animation**:
- Subtle bounce/typing motion while active
- Celebration jump when rare match occurs
- Idle state when timer stopped

**Transitions**:
- Smooth state changes (opacity, transform)
- Counter increments with spring animation
- Button hover states: subtle scale

---

## Responsive Behavior

**Mobile (< 768px)**:
- Stack layout vertically
- Reduce text sizes proportionally
- Timer display remains prominent
- Monkey illustration scales down
- Full-width containers with p-4

**Desktop (≥ 768px)**:
- Optimal centered layout max-w-4xl
- Side-by-side timer and estimated time
- Larger monkey illustration
- More generous spacing (p-8)

---

## Special Features

**Sound Design**:
- Typewriter click sounds (library: Howler.js)
- Success chime when match occurs
- Ambient focus background music option
- Mute toggle always accessible

**Easter Eggs**:
- Display fun facts about infinite monkey theorem
- Random Shakespeare quotes appear occasionally
- "Closest match so far" display for partial successes

---

## Images

No large hero image needed - this is a focused web app. Use monkey emoji (🐵) or simple illustration integrated into the typing display area, positioned as if sitting at a typewriter. Consider adding subtle typewriter/paper texture as background pattern in the main typing output container.