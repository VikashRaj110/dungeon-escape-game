# Dungeon Escape Game - Project Summary

## Project Information

**Project Name:** Dungeon Escape Game  
**Course:** Internet and Web Technologies (IWT)  
**Type:** Browser-based Game  
**Technologies Used:** HTML5, CSS3, JavaScript (ES6)  
**External Dependencies:** Google Fonts (Cinzel) only  

---

## Project Overview

Dungeon Escape is a complete browser-based dungeon maze game where the player controls a wizard (🧙) trapped in a dark dungeon. The goal is to navigate through 5 progressively difficult levels, collect the key, and reach the exit before running out of energy or lives. The game features a unique "fog of darkness" mechanic where only a small area around the player is visible.

---

## Key Features

### 1. **Fog of Darkness System**
- Players can only see a circular area around their position (light radius)
- Light radius varies by level: [4, 4, 3, 3, 2]
- Previously visited cells remain dimly visible (35% opacity)
- Torch item temporarily increases light radius by +2 for 12 steps

### 2. **Five Fixed Levels**
- Each level has a unique hand-crafted 11x11 maze layout
- Progressive difficulty through:
  - Decreased light radius
  - Increased number of monsters
  - More fire traps
  - Longer paths to the key and exit
- Starting energy per level: [45, 60, 55, 50, 85]

### 3. **Game Mechanics**
- **Energy System:** Every step costs 1 energy; game over at 0 energy
- **Lives System:** Player starts with 3 lives per level
- **Key & Exit:** Must collect key before the door unlocks
- **Items:**
  - 🗝️ Key (required to exit)
  - ⚡ Energy Orb (+10 energy)
  - ❤️ Heart (+1 life, max 3)
  - 🛡️ Shield (blocks next damage)
  - 🔦 Torch (+2 light radius for 12 steps)
- **Obstacles:**
  - 🔥 Fire Traps (permanent, -1 life)
  - 👹 Monsters (move randomly, -1 life on contact, disappear after hit)

### 4. **Scoring & Rewards**
- Score formula: `level × 100 + remaining energy × 2 + remaining lives × 50`
- Star rating system:
  - ⭐⭐⭐ = More than 40% energy remaining
  - ⭐⭐ = More than 20% energy remaining
  - ⭐ = Less than 20% energy remaining
- Five unique badges (saved in localStorage):
  1. 🥉 Torch Bearer (Level 1)
  2. 🥈 Shadow Walker (Level 2)
  3. 🥇 Dungeon Hunter (Level 3)
  4. 💎 Maze Master (Level 4)
  5. 👑 Dungeon King (Level 5)

### 5. **User Interface**
- **5 Screens:** Home, How to Play, My Awards, Game, Result
- **Responsive Design:** Works on desktop and mobile devices
- **Mobile Controls:** On-screen D-pad buttons (▲ ◀ ▼ ▶)
- **Desktop Controls:** Arrow keys or WASD
- **Top Bar Display:** Level, score, lives (❤️/🖤), held items
- **Energy Bar:** Visual gradient (red → orange → green), pulses when low
- **Message Line:** Contextual feedback for player actions

### 6. **Sound Effects (Web Audio API)**
- All sounds generated dynamically using OscillatorNode and GainNode
- Sound effects include:
  - Step sound (short low triangle wave)
  - Wall bump (low sawtooth)
  - Item pickup (two rising notes)
  - Key found (three rising notes)
  - Damage taken (low sawtooth burst)
  - Level complete (four rising notes)
  - Game over (four falling notes)
- Mute toggle button (🔊/🔇)

### 7. **Visual Design**
- **Theme:** Dark dungeon atmosphere
- **Color Palette:**
  - Stone background: #14110f
  - Walls: #2b2420
  - Floor: #4a3d33
  - Blue accent: #3b82f6
  - Parchment text: #f1e3c4
  - Moss green: #6fbf73
  - Red: #d9503f
- **Typography:** Google Font "Cinzel" for headings, Georgia for body text
- **CSS Grid:** 11×11 grid for maze layout

### 8. **Animations**
- Screen transitions (fade-in and slide-up)
- Floating and glowing title on home screen
- Bobbing animation for wizard and monsters
- Pulsing exit door
- Board shake effect when taking damage
- Message pop-in animation
- Result screen: spinning badge and sequential star pop-in
- Respects `prefers-reduced-motion` accessibility setting

---

## Technical Implementation

### File Structure
```
project_2/
├── index.html          # Main HTML structure
├── style.css           # All styling and animations
├── script.js           # Game logic and mechanics
├── README.md           # Basic usage instructions
└── PROJECT_SUMMARY.md  # This file
```

### Code Organization (script.js)

1. **Global Game State** - Variables for level, score, energy, lives, items, etc.
2. **Sound System** - Web Audio API implementation
3. **Screen Management** - Function to switch between game screens
4. **Level Definitions** - Array of 5 fixed level maps
5. **Game Initialization** - Start game and level setup
6. **Display Updates** - Update UI elements (top bar, energy bar)
7. **Drawing System** - Render the entire board with fog of darkness
8. **Player Movement** - Handle movement and energy consumption
9. **Item Pickup** - Process item collection and effects
10. **Monster AI** - Random monster movement logic
11. **Damage System** - Handle damage with shield protection
12. **Win/Lose Conditions** - Level completion and game over
13. **Awards System** - localStorage integration for badges
14. **Keyboard Controls** - Event listeners for movement

### Key JavaScript Functions

- `show(screenId)` - Display a specific screen
- `startNewGame()` - Initialize game from level 1
- `startLevel(level)` - Set up a specific level
- `draw()` - Render the entire game board with fog of darkness
- `move(dx, dy)` - Handle player movement
- `pickupItem()` - Process item at player's position
- `moveMonsters()` - Random AI for all monsters
- `takeDamage(message)` - Handle damage with shield logic
- `win()` - Level completion with scoring
- `lose(reason)` - Game over handling

### CSS Techniques Used

- CSS Grid for maze layout
- CSS Variables for consistent theming
- Keyframe animations (@keyframes)
- Flexbox for responsive layouts
- Media queries for mobile optimization
- Hover and active states for interactivity
- Gradient backgrounds
- Box shadows for depth

---

## Browser Compatibility

- **Chrome:** ✅ Fully supported
- **Firefox:** ✅ Fully supported
- **Edge:** ✅ Fully supported
- **Safari:** ✅ Fully supported

**Requirements:**
- CSS Grid support
- ES6 JavaScript (const, let, arrow functions, template literals)
- Web Audio API
- localStorage API

---

## How to Run

1. Open `index.html` in any modern web browser
2. No server or build process required
3. Works offline after initial load

---

## Game Flow

1. **Home Screen** → Click "Start Game"
2. **Level Start** → Player spawns at starting position (P)
3. **Exploration** → Navigate through fog to find key (🗝️)
4. **Collect Items** → Pick up energy orbs, hearts, shields, torches
5. **Avoid Dangers** → Dodge monsters (👹) and fire traps (🔥)
6. **Find Exit** → Reach the door (🚪) with the key
7. **Level Complete** → Earn score, stars, and badge
8. **Next Level** → Progress to harder level or return to menu

---

## Learning Outcomes

This project demonstrates proficiency in:

1. **HTML5 Structure** - Semantic elements, proper document structure
2. **CSS3 Styling** - Advanced layouts, animations, responsive design
3. **JavaScript Programming** - Game logic, state management, event handling
4. **Web Audio API** - Dynamic sound generation
5. **Browser Storage** - localStorage for persistent data
6. **User Experience** - Intuitive controls, visual feedback, accessibility
7. **Code Organization** - Modular functions, clear comments, maintainability
8. **Problem Solving** - Game mechanics, collision detection, AI behavior

---

## Future Enhancement Ideas

- Procedural maze generation
- Multiple difficulty modes
- Multiplayer support
- More item types (potions, weapons, spells)
- Boss enemies
- Leaderboard system
- Sound on/off persistence
- Custom key bindings
- Touch swipe controls
- Level editor

---

## Credits

**Developer:** [Your Name]  
**Course:** Internet and Web Technologies (IWT)  
**Institution:** [Your College Name]  
**Academic Year:** [Year]  
**Date Completed:** [Date]

---

## License

This project is created for educational purposes as part of a college assignment.

---

## Contact

For questions or feedback about this project, contact: [Your Email]
