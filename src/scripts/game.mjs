// Game rules without any page access, so they can be tested in Node.
export const SIZE = 4;
export const TARGET = 2048;

const INDEXES = [0, 1, 2, 3];

// Cells of one line, starting at the edge the tiles move towards.
const LINES = {
  ArrowLeft: (line) => INDEXES.map((i) => [line, i]),
  ArrowRight: (line) => INDEXES.map((i) => [line, SIZE - 1 - i]),
  ArrowUp: (line) => INDEXES.map((i) => [i, line]),
  ArrowDown: (line) => INDEXES.map((i) => [SIZE - 1 - i, line]),
};

export const DIRECTIONS = Object.keys(LINES);

export function createBoard() {
  return INDEXES.map(() => INDEXES.map(() => 0));
}

/**
 * Slides all tiles in one direction. Returns a new board, the points gained
 * and the path of each tile: { from, to, value, merged }.
 */
export function slide(board, direction) {
  const next = createBoard();
  const moves = [];
  let gained = 0;

  for (const line of INDEXES) {
    const cells = LINES[direction](line);
    let target = -1;
    let canMerge = false;

    for (const from of cells) {
      const value = board[from[0]][from[1]];

      if (value === 0) {
        continue;
      }

      const [lastRow, lastCol] = cells[Math.max(target, 0)];
      const merged = canMerge && next[lastRow][lastCol] === value;

      if (!merged) {
        target++;
      }

      const to = cells[target];

      next[to[0]][to[1]] = merged ? value * 2 : value;
      gained += merged ? value * 2 : 0;
      // A tile that has just been merged cannot merge again in this move.
      canMerge = !merged;
      moves.push({ from, to, value, merged });
    }
  }

  const changed = moves.some(
    ({ from, to }) => from[0] !== to[0] || from[1] !== to[1],
  );

  return { board: next, gained, moves, changed };
}

/** Puts a 2 (90 %) or a 4 on a random empty cell and returns that cell. */
export function addTile(board, random = Math.random) {
  const empty = [];

  board.forEach((row, r) => {
    row.forEach((value, c) => {
      if (value === 0) {
        empty.push([r, c]);
      }
    });
  });

  if (empty.length === 0) {
    return null;
  }

  const cell = empty[Math.floor(random() * empty.length)];

  board[cell[0]][cell[1]] = random() < 0.9 ? 2 : 4;

  return cell;
}

export function hasMoves(board) {
  return DIRECTIONS.some((direction) => slide(board, direction).changed)
    || board.flat().every((value) => value === 0);
}

export function isBoard(board) {
  return (
    Array.isArray(board)
    && board.length === SIZE
    && board.every(
      (row) => Array.isArray(row)
        && row.length === SIZE
        && row.every(
          (value) => value === 0
            || (Number.isInteger(value)
              && value >= 2
              && Number.isInteger(Math.log2(value))),
        ),
    )
  );
}
