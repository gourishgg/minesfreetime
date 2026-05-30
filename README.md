# Mines Simulator 💎💣

A modern, standalone offline desktop game built with HTML, CSS, JavaScript, and Electron! This simulator allows you to play the classic "Mines" probability game with customizable grid sizes, an integrated local music player, and a hidden retro Easter egg.

## Features
- **Customizable Grid Sizes:** Play on 3x3, 4x4, 5x5, 6x6, or 7x7 boards!
- **Accurate Probability Math:** Calculates your potential winnings and multiplier using standard 99% Return-to-Player (RTP) algorithms based on total tiles and remaining mines.
- **Glassmorphism UI:** A sleek, premium dark-mode aesthetic with smooth 3D flipping animations for the tiles.
- **Integrated Music Player:** Select and load your own `.mp3` or `.wav` files to play in the background while you game, complete with a volume slider and playback controls.
- **Secret DOOM Easter Egg:** Type `doom` anywhere in the app to instantly lock the game and drop into a full-screen emulator running the classic DOOM! 

## How to Run locally
This project uses [Electron](https://www.electronjs.org/) to package the web app into a native Windows executable.

1. Ensure you have Node.js installed.
2. Clone the repository:
   ```bash
   git clone https://github.com/gourishgg/minesfreetime.git
   cd minesfreetime
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the app in development mode:
   ```bash
   npm start
   ```

## How to Build the `.exe`
To compile the game into a standalone Windows installer:
```bash
npm run build
```
The compiled executable will be output to the `dist/` directory.
