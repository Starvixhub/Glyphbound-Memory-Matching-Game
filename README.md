# Glyphbound

**Memory, remastered.** Glyphbound is a polished, responsive memory-matching game built with vanilla HTML, CSS, and JavaScript.

## Features

- 4×4 grid with eight unique symbol pairs
- Animated 3D card flips
- Move counter, elapsed timer, and pair progress
- Personal best saved with `localStorage`
- Optional synthesized sound effects
- Win screen with time, moves, and accuracy
- Responsive layout and reduced-motion support
- No framework, build tools, or external game libraries

## Run locally

Open `index.html` in a modern browser. An internet connection is only needed for the optional Google Fonts; the game itself has no runtime dependencies.

## Use on CodePen

1. Create a new Pen.
2. Paste `index.html` into the HTML panel, `style.css` into CSS, and `script.js` into JS.
3. Since the HTML references `style.css` and `script.js`, remove those two `<link>` / `<script src>` lines when splitting into CodePen panels. Keep the Google Fonts `<link>` tags in HTML.
4. Run the Pen.

## Controls

- Click or tap a card to reveal its symbol.
- Reveal two cards to look for a matching pair.
- Choose **New game** to reshuffle the grid.
- Use the sound button to toggle optional sound effects.

## Project structure

```text
glyphbound/
├── index.html
├── style.css
├── script.js
├── README.md
└── LICENSE
```

## Customize

Edit the `glyphs` array in `script.js` to change the symbols. The grid is designed for eight pairs; if you change the pair count, adjust the “8 pairs” UI copy and grid styling accordingly.

---

Created as an original implementation for a small browser-game portfolio project.
