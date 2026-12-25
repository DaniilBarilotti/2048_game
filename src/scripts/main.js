'use strict';

import {
  DIRECTIONS,
  TARGET,
  addTile,
  createBoard,
  hasMoves,
  isBoard,
  slide,
} from './game.mjs';

const STORAGE_KEY = '2048-state';
const SLIDE_MS = 110;

const table = document.querySelector('.game-field');
const cells = [...table.rows].map((row) => [...row.cells]);
const startButton = document.querySelector('.button');
const undoButton = document.querySelector('.undo');
const scoreElement = document.querySelector('.game-score');
const bestElement = document.querySelector('.game-best');
const messages = {
  start: document.querySelector('.message-start'),
  win: document.querySelector('.message-win'),
  lose: document.querySelector('.message-lose'),
};
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let board = null;
let score = 0;
let best = 0;
let previous = null;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};

    best = Number.isInteger(saved.best) ? saved.best : 0;

    if (isBoard(saved.board) && Number.isInteger(saved.score)) {
      board = saved.board;
      score = saved.score;
    }
  } catch {
    // Broken or blocked storage: start with an empty board.
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ board, score, best }));
  } catch {
    // The game also works without storage.
  }
}

function showMessage(name) {
  Object.keys(messages).forEach((key) => {
    messages[key].classList.toggle('hidden', key !== name);
  });
}

function createTile(value) {
  const tile = document.createElement('span');

  tile.className = 'tile';
  tile.textContent = value;

  return tile;
}

function render() {
  (board || createBoard()).forEach((row, r) => {
    row.forEach((value, c) => {
      const cell = cells[r][c];

      cell.className = value ? `field-cell field-cell--${value}` : 'field-cell';
      cell.replaceChildren(...(value ? [createTile(value)] : []));
    });
  });

  best = Math.max(best, score);
  scoreElement.textContent = score;
  bestElement.textContent = best;
  undoButton.disabled = !previous;
  startButton.textContent = board ? 'Restart' : 'Start';
  startButton.classList.toggle('start', !board);
  startButton.classList.toggle('restart', !!board);
}

function pop(cell, delay) {
  cell.firstChild.animate(
    [
      { transform: 'scale(0.4)', opacity: 0 },
      { transform: 'scale(1.08)', opacity: 1, offset: 0.7 },
      { transform: 'scale(1)', opacity: 1 },
    ],
    { duration: 170, delay, easing: 'ease-out', fill: 'backwards' },
  );
}

function animate(moves, added) {
  if (reducedMotion.matches) {
    return;
  }

  moves.forEach(({ from, to, value, merged }) => {
    const source = cells[from[0]][from[1]];
    const target = cells[to[0]][to[1]];
    const shift = `translate(${source.offsetLeft - target.offsetLeft}px, ${
      source.offsetTop - target.offsetTop
    }px)`;
    const path = [{ transform: shift }, { transform: 'none' }];
    const timing = { duration: SLIDE_MS, easing: 'ease-out' };
    const result = target.querySelector('.tile:not(.tile--ghost)');

    if (Number(result.textContent) === value) {
      result.animate(path, timing);

      return;
    }

    // Both halves of a merge slide with their old value under the new tile.
    const ghost = createTile(value);

    ghost.classList.add('tile--ghost', `tile--${value}`);
    target.append(ghost);
    ghost.animate(path, timing).finished.then(
      () => ghost.remove(),
      () => ghost.remove(),
    );

    if (merged) {
      pop(target, SLIDE_MS);
    }
  });

  pop(cells[added[0]][added[1]], SLIDE_MS);
}

function startGame() {
  previous = board && { board, score };
  board = createBoard();
  score = 0;
  addTile(board);
  addTile(board);
  showMessage(null);
  render();
  save();
}

function playMove(direction) {
  if (!board) {
    return;
  }

  const result = slide(board, direction);

  if (!result.changed) {
    return;
  }

  const wasWon = board.flat().some((value) => value >= TARGET);

  previous = { board, score };
  board = result.board;
  score += result.gained;

  const added = addTile(board);

  render();
  animate(result.moves, added);
  save();

  if (!hasMoves(board)) {
    showMessage('lose');
  } else if (!wasWon && board.flat().includes(TARGET)) {
    showMessage('win');
  } else {
    showMessage(null);
  }
}

startButton.addEventListener('click', () => {
  startGame();
  // The arrow keys and Space should not act on the button after that.
  startButton.blur();
});

undoButton.addEventListener('click', () => {
  ({ board, score } = previous);
  previous = null;
  showMessage(null);
  render();
  save();
  undoButton.blur();
});

document.addEventListener('keydown', (event) => {
  const modified = event.ctrlKey || event.altKey || event.metaKey;

  if (board && !modified && DIRECTIONS.includes(event.key)) {
    event.preventDefault();
    playMove(event.key);
  }
});

// Pointer events support touch screens and mouse dragging with the same rules.
const SWIPE_THRESHOLD = 30;
let swipe = null;

table.addEventListener('pointerdown', (event) => {
  swipe = null;

  if (board && event.isPrimary && event.button === 0) {
    swipe = { x: event.clientX, y: event.clientY };
    table.setPointerCapture(event.pointerId);
  }
});

// A move starts as soon as the finger has travelled far enough.
table.addEventListener('pointermove', (event) => {
  if (!swipe || !event.isPrimary) {
    return;
  }

  const dx = event.clientX - swipe.x;
  const dy = event.clientY - swipe.y;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_THRESHOLD) {
    return;
  }

  swipe = null;

  if (Math.abs(dx) > Math.abs(dy)) {
    playMove(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
  } else {
    playMove(dy > 0 ? 'ArrowDown' : 'ArrowUp');
  }
});

['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => {
  table.addEventListener(type, () => {
    swipe = null;
  });
});

load();
render();

if (board) {
  showMessage(hasMoves(board) ? null : 'lose');
}
