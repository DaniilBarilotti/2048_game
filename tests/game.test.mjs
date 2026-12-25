import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addTile,
  createBoard,
  hasMoves,
  isBoard,
  slide,
} from '../src/scripts/game.mjs';

const withRow = (row) => [row, ...createBoard().slice(1)];
const slideRow = (row, direction = 'ArrowLeft') =>
  slide(withRow(row), direction).board[0];

test('each tile merges once per move', () => {
  assert.deepEqual(slideRow([2, 2, 2, 2]), [4, 4, 0, 0]);
  assert.deepEqual(slideRow([2, 2, 4, 0]), [4, 4, 0, 0]);
  assert.deepEqual(slideRow([4, 2, 2, 0]), [4, 4, 0, 0]);
  assert.deepEqual(slideRow([2, 0, 2, 4]), [4, 4, 0, 0]);
});

test('merging starts at the edge the tiles move towards', () => {
  assert.deepEqual(slideRow([2, 2, 2, 0]), [4, 2, 0, 0]);
  assert.deepEqual(slideRow([2, 2, 2, 0], 'ArrowRight'), [0, 0, 2, 4]);
});

test('vertical moves', () => {
  const board = createBoard();

  board[0][1] = 2;
  board[2][1] = 2;
  assert.equal(slide(board, 'ArrowUp').board[0][1], 4);
  assert.equal(slide(board, 'ArrowDown').board[3][1], 4);
});

test('score, paths and the untouched original', () => {
  const board = withRow([0, 2, 0, 2]);
  const result = slide(board, 'ArrowLeft');

  assert.equal(result.gained, 4);
  assert.deepEqual(result.moves, [
    { from: [0, 1], to: [0, 0], value: 2, merged: false },
    { from: [0, 3], to: [0, 0], value: 2, merged: true },
  ]);
  assert.deepEqual(board[0], [0, 2, 0, 2]);
});

test('a move without effect is reported', () => {
  assert.equal(slide(withRow([2, 4, 0, 0]), 'ArrowLeft').changed, false);
  assert.equal(slide(withRow([2, 4, 0, 0]), 'ArrowRight').changed, true);
});

test('new tiles go to an empty cell: 90 % twos, otherwise fours', () => {
  const board = createBoard().map((row) => row.map(() => 8));

  assert.equal(addTile(board), null);
  board[3][2] = 0;
  assert.deepEqual(addTile(board, () => 0.95), [3, 2]);
  assert.equal(board[3][2], 4);
  board[3][2] = 0;
  addTile(board, () => 0);
  assert.equal(board[3][2], 2);
});

test('the game ends only when no direction works', () => {
  const full = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2],
  ];

  assert.equal(hasMoves(full), false);
  full[3][3] = 4;
  assert.equal(hasMoves(full), true);
});

test('saved boards are validated', () => {
  assert.equal(isBoard(createBoard()), true);
  assert.equal(isBoard(withRow([2, 4, 8, 4096])), true);
  assert.equal(isBoard(withRow([2, 3, 0, 0])), false);
  assert.equal(isBoard([[2]]), false);
  assert.equal(isBoard(null), false);
});
