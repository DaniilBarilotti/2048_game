# 2048

A browser puzzle built with vanilla JavaScript and SCSS. Combine matching tiles on a 4 × 4 board to reach 2048.

[Play demo](https://daniilbarilotti.github.io/2048_game/) · [Portfolio](https://daniilbarilotti.github.io/Portfolio/)

## Controls

Select **Start**, then use the arrow keys or swipe on the board. **Undo** takes back the last move or a restart. The board, score and best score are saved in the browser, so a reload continues the game. After reaching 2048 you can keep playing.

## Implementation

- `src/scripts/game.mjs` holds the rules without any page access: sliding, merging, new tiles, end of the game.
- One `slide` function covers all four directions: it reads each line starting at the edge the tiles move towards.
- `slide` also returns the path of every tile, which `src/scripts/main.js` uses to animate moves and merges (Web Animations API). Animations are off when the system asks for reduced motion.
- Saved state is validated before use; damaged data starts an empty board.
- Light and dark colours follow the system setting.

## Run locally

```bash
git clone https://github.com/DaniilBarilotti/2048_game.git
cd 2048_game
npm ci
npm start
```

Scripts: `npm run build`, `npm run lint`, `npm run test:only`. `npm run test:state` runs the rule tests with Node's built-in test runner. The other commands come from the Mate Academy starter toolchain.

## Scope and credits

Learning implementation of the existing 2048 game concept, not an original game invention. Starter scripts and the existing GPL-3.0 licence are retained. Keyboard and touch controls share the same movement logic.
