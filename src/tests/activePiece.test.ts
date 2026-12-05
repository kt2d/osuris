// ===========================================================================
// Component tests: ActivePiece shapes, rotation, predictive rotation check.
// Verbatim split from src/main.ts (TASK-042). Tests 2, 3, 6, 14, 15, 65
// (Test 6 merged in per F-IT9-06). TASK-044: Tests 2/3/65 re-pinned to the
// centered rotation table (coordinates only; structure/counts preserved)
// and Test 71 appended (authoritative 28-state set, O identity, seam wrap).
// ===========================================================================

import { assert, section } from './harness.js';
import { Field } from '../Field.js';
import { ActivePiece } from '../ActivePiece.js';
import { RightWall } from '../RightWall.js';
import { CompressionSystem } from '../CompressionSystem.js';

// ===========================================================================
// Test 2: ActivePiece rotation (90° clockwise)
// ===========================================================================

section('Test 2: ActivePiece rotation (90° clockwise)');

const field = new Field();

// I piece at rotation 0: horizontal line
const iShape0 = ActivePiece.getShape(0, 0);
assert(iShape0.length === 4, 'I piece at rotation 0 has 4 cells');
assert(iShape0[0].x === 0 && iShape0[0].y === 0, 'I rotation 0 cell 0 at (0,0)');
assert(iShape0[3].x === 3 && iShape0[3].y === 0, 'I rotation 0 cell 3 at (3,0)');

// I piece at rotation 90°: vertical column at offset x=1 (TASK-044
// centered table: rot-1..3 are re-centered on the piece's own center).
const iShape90 = ActivePiece.getShape(0, 1);
assert(iShape90[0].x === 1 && iShape90[0].y === -1, 'I rotation 90 cell 0 at (1,-1)');
assert(iShape90[1].x === 1 && iShape90[1].y === 0, 'I rotation 90 cell 1 at (1,0)');
assert(iShape90[2].x === 1 && iShape90[2].y === 1, 'I rotation 90 cell 2 at (1,1)');
assert(iShape90[3].x === 1 && iShape90[3].y === 2, 'I rotation 90 cell 3 at (1,2)');

// I piece at rotation 180°: horizontal row at offset y=1
const iShape180 = ActivePiece.getShape(0, 2);
assert(iShape180[0].x === 0 && iShape180[0].y === 1, 'I rotation 180 cell 0 at (0,1)');
assert(iShape180[1].x === 1 && iShape180[1].y === 1, 'I rotation 180 cell 1 at (1,1)');
assert(iShape180[2].x === 2 && iShape180[2].y === 1, 'I rotation 180 cell 2 at (2,1)');
assert(iShape180[3].x === 3 && iShape180[3].y === 1, 'I rotation 180 cell 3 at (3,1)');

// I piece at rotation 270°: vertical column at offset x=2
const iShape270 = ActivePiece.getShape(0, 3);
assert(iShape270[0].x === 2 && iShape270[0].y === -1, 'I rotation 270 cell 0 at (2,-1)');
assert(iShape270[1].x === 2 && iShape270[1].y === 0, 'I rotation 270 cell 1 at (2,0)');
assert(iShape270[2].x === 2 && iShape270[2].y === 1, 'I rotation 270 cell 2 at (2,1)');
assert(iShape270[3].x === 2 && iShape270[3].y === 2, 'I rotation 270 cell 3 at (2,2)');

// O piece: same number of cells at all rotations (invariant cell count)
const oShape0 = ActivePiece.getShape(1, 0);
const oShape1 = ActivePiece.getShape(1, 1);
const oShape2 = ActivePiece.getShape(1, 2);
const oShape3 = ActivePiece.getShape(1, 3);
assert(oShape0.length === oShape1.length, 'O shape has same length at all rotations (0->90)');
assert(oShape0.length === oShape2.length, 'O shape has same length at all rotations (0->180)');
assert(oShape0.length === oShape3.length, 'O shape has same length at all rotations (0->270)');

// T piece rotation 0 -> 90
const tShape0 = ActivePiece.getShape(2, 0);
const tShape90 = ActivePiece.getShape(2, 1);
// T at rotation 0: top row (0,0),(1,0),(2,0) and center bottom (1,1)
// T at rotation 90 (centered, TASK-044): vertical column at offset x=1
// with a right extension at (2,0) — turns in place around (1, 0).
assert(tShape90.length === 4, 'T shape at rotation 90 has 4 cells');
assert(
  tShape90.some((c) => c.x === 1 && c.y === -1),
  'T rotation 90 has cell at (1,-1)'
);

// ActivePiece instance rotation
const piece = new ActivePiece(field, 0, 8, 4, 0); // I piece at (8,4), rot 0
assert(piece.getRotation() === 0, 'New piece starts at rotation 0');
const rotated = piece.rotate();
assert(rotated === true, 'I piece rotation succeeds (open space)');
assert(piece.getRotation() === 1, 'I piece rotation is now 90°');

// Test 3: Predictive rotation check (collision blocking)
// ===========================================================================

section('Test 3: Predictive rotation check (collision blocking)');

// Place an occupied block adjacent to the piece to block rotation.
// I piece at (2,4) rot 0: (2,4)(3,4)(4,4)(5,4)
// I piece at rot 90 (centered, TASK-044): (3,3)(3,4)(3,5)(3,6)
// Blocker at (3,3) would block the rotation
const field3 = new Field();
const piece3 = new ActivePiece(field3, 0, 2, 4, 0); // I piece (type 0) at (2,4) rot 0

const cells0 = piece3.getOccupiedCells();
assert(cells0.length === 4, 'I piece at (2,4) rot 0 has 4 occupied cells');
assert(cells0[0].x === 2 && cells0[0].y === 4, 'I piece cell 0 at (2,4)');
assert(cells0[1].x === 3 && cells0[1].y === 4, 'I piece cell 1 at (3,4)');
assert(cells0[2].x === 4 && cells0[2].y === 4, 'I piece cell 2 at (4,4)');
assert(cells0[3].x === 5 && cells0[3].y === 4, 'I piece cell 3 at (5,4)');

// Place blocker at (3,3)
field3.set(3, 3, true);
const rotatedCells = ActivePiece.getShape(0, 1).map((c) => ({
  x: 2 + c.x,
  y: field3.wrapY(4 + c.y),
}));
assert(
  rotatedCells.some((c) => c.x === 3 && c.y === 3),
  'Rotated I piece (rot 90) would occupy (3,3)'
);

// Predictive check should return true (would collide)
assert(
  piece3.wouldRotateCollide() === true,
  'wouldRotateCollide returns true when rotation would hit block at (3,3)'
);

// Actual rotation should be blocked
const blocked = piece3.rotate();
assert(blocked === false, 'rotate() returns false when rotation is blocked');
assert(piece3.getRotation() === 0, 'Rotation state unchanged after blocked rotation');

// Remove the blocking block
field3.set(3, 3, false);
assert(piece3.wouldRotateCollide() === false, 'wouldRotateCollide returns false after removing blocker');
assert(piece3.rotate() === true, 'rotate() succeeds after blocker removed');
assert(piece3.getRotation() === 1, 'Rotation advances after successful rotate()');

// Test collision with field boundary
const field4 = new Field();
const piece4 = new ActivePiece(field4, 0, 0, 4, 0); // I piece at x=0

// I piece at (0,4) rot 0: cells at (0,4)(1,4)(2,4)(3,4)
// I piece at rot 90 (centered): column at offset x=1 -> (1,3)(1,4)(1,5)(1,6)
// — all x >= 0, valid.
const rotOk = piece4.rotate();
assert(rotOk === true, 'I piece at x=0 rotates fine (no left boundary collision)');
assert(piece4.getRotation() === 1, 'I piece at x=0 rotated to 90°');

// Move to boundary: with the centered table no rotation reaches x < 0, so the
// out-of-bounds case now lives at the RIGHT edge. I at (13,4) rot 90 -> rot 180
// reaches cells at x = 13,14,15,16: x=16 is out of bounds (Field.COLS = 16).
const piece4b = new ActivePiece(field4, 0, 13, 4, 1); // Already at rotation 90
assert(piece4b.wouldRotateCollide() === true, 'I piece at x=13 rot 90->180 blocked by right boundary (cell at x=16)');
assert(piece4b.rotate() === false, 'rotate() blocked at x=13 boundary');

// ===========================================================================
// Test 6: getOccupiedCells with vertical wrapping
// ===========================================================================

section('Test 6: getOccupiedCells with vertical wrapping');

const field8 = new Field();
const piece8 = new ActivePiece(field8, 1, 0, 7, 0); // O piece at (0,7) rot 0

// O piece at (0,7): cells at (0,7)(1,7)(0,8)(1,8)
// wrapY(7)=7, wrapY(8)=0
const cells8 = piece8.getOccupiedCells();
assert(cells8[0].x === 0 && cells8[0].y === 7, 'O piece cell (0,7) wraps to (0,7)');
assert(cells8[1].x === 1 && cells8[1].y === 7, 'O piece cell (1,7) wraps to (1,7)');
assert(cells8[2].x === 0 && cells8[2].y === 0, 'O piece cell (0,8) wraps to (0,0)');
assert(cells8[3].x === 1 && cells8[3].y === 0, 'O piece cell (1,8) wraps to (1,0)');
// ===========================================================================
// Test 14: CompressionSystem compression fails when blocked
// ===========================================================================

section('Test 14: CompressionSystem compression fails when blocked');

const fieldCB = new Field();
// Fill the entire bottom row
for (let x = 0; x < Field.COLS; x++) {
  fieldCB.set(x, 4, true);
}
assert(fieldCB.countBlocks() === Field.COLS, `Field fully filled (${Field.COLS} blocks)`);

const rwCB = new RightWall(fieldCB, Field.COLS - 1, 0);
let resetCount2 = 0;
const csCB = new CompressionSystem(fieldCB, rwCB, () => { resetCount2++; }, 1);

// The full row cannot move right (the block at the wall column blocks the
// push), so no movement occurs. The field is not completely full, so per
// compress-mechanism.md step 5 the cycle completes: the configuration is
// finalized as-is and the left wall resets.
//
// Updated in TASK-023 (DEV-023-1): previously asserted the removed
// alignment path's no-reset behavior (returns true without resetting).
const blockedResult = csCB.compress(14);
assert(blockedResult === true, 'Compression cycle completes (field not completely full)');
assert(resetCount2 === 1, 'Left wall reset after completed cycle');
// Field must not be corrupted: block count and the full row are unchanged.
assert(fieldCB.countBlocks() === Field.COLS, 'Block count unchanged (no corruption)');
assert(
  fieldCB.get(0, 4) === true && fieldCB.get(Field.COLS - 1, 4) === true,
  'Full row unchanged (configuration finalized as-is)'
);

// ===========================================================================
// Test 15: CompressionSystem finalizes configuration when blocks cannot move right
// ===========================================================================
//
// Per compress-mechanism.md: BFS compression moves every block that CAN
// move right; when no further movement is possible, compression ends and
// the current configuration is finalized as-is. The right wall's y-offset
// does not affect block positions (BFS compression is horizontal only).
//
// Updated in TASK-023 (DEV-023-2): this test previously verified the
// removed alignBlocksVertical() behavior (vertical distribution of wall
// blocks to rows adjacent to wallY). The replacement design is specified
// verbatim in the TASK-024 packet.

section('Test 15: CompressionSystem finalizes configuration when blocks cannot move right');

const fieldCI = new Field();
// Place blocks at (14,3) and (14,5) — one column left of right wall
fieldCI.set(14, 3, true);
fieldCI.set(14, 5, true);

const rwCI = new RightWall(fieldCI, 15, 2);
const csCI = new CompressionSystem(fieldCI, rwCI, () => {}, 1);

// Compression: blocks at (14,3) and (14,5) can move right to (15,3) and (15,5)
const resultCI = csCI.compress(14);
assert(resultCI === true, 'compress returns true (cycle completed)');

// Blocks moved right by BFS compression
assert(fieldCI.get(15, 3) === true, 'Block moved to (15,3)');
assert(fieldCI.get(15, 5) === true, 'Block moved to (15,5)');
assert(fieldCI.get(14, 3) === false, 'Old position (14,3) cleared');
assert(fieldCI.get(14, 5) === false, 'Old position (14,5) cleared');

// Block count preserved (BFS compression preserves count)
assert(fieldCI.countBlocks() === 2, 'Block count preserved after compression');

// ===========================================================================
// Test 65: Constrained rotation — wall-aware rotation constraint (TASK-031)
// ===========================================================================
//
// TASK-031 adds `minAllowedX` to ActivePiece.rotate()/wouldRotateCollide():
// a rotation that would place any cell at x < minAllowedX (i.e. x <= wallX,
// behind the left wall) is blocked without mutating state. Game.processInput
// passes leftWall.getX() + 1. These tests pin the constraint directly on
// ActivePiece (no Game state) so they are fully deterministic.
//
// Rotated cell layout for the I-piece used here (rotation 1 -> 2, centered
// table, TASK-044):
//   origin x=8: cells at x = 8,9,10,11 (y=5) — the lowest cell sits AT the
//   origin. No rotation state has a negative x-offset, so a rotation can
//   never reach left of the piece origin (see 65c).

section('Test 65: Constrained rotation — wall-aware rotation constraint (TASK-031)');

// --- 65a: rotation placing cells behind the wall is blocked ---
// I-piece at origin x=8, rot 1 (vertical column at x=9). The next rotation
// (to rot 2 / 180°) places cells at x = 8,9,10,11. With minAllowedX = 9
// (a wall at x=8), the cell at x=8 lands behind the wall -> blocked. All
// rotated cells are in-bounds, so the block comes from the wall constraint
// alone (not out-of-bounds collision).
const fieldRot = new Field();
const pieceRotBlocked = new ActivePiece(fieldRot, 0, 8, 4, 1);
assert(
  pieceRotBlocked.wouldRotateCollide(9) === true,
  '65a: wouldRotateCollide(9) reports the rotation as blocked (cell at x=8 < 9)'
);
assert(
  pieceRotBlocked.rotate(9) === false,
  '65a: rotate(9) returns false when a rotated cell lands behind the wall'
);
assert(
  pieceRotBlocked.getRotation() === 1,
  '65a: rotation state is unchanged after a blocked rotation (soft block)'
);

// --- 65b: the same rotation is allowed when minAllowedX is small enough ---
// Boundary case (packet Edge Case 1): the lowest rotated cell sits at
// x = 8 == minAllowedX -> allowed, because the constraint uses strict `<`.
const pieceRotAllowed = new ActivePiece(fieldRot, 0, 8, 4, 1);
assert(
  pieceRotAllowed.wouldRotateCollide(8) === false,
  '65b: wouldRotateCollide(8) allows the rotation (lowest cell x=8 == minAllowedX, strict <)'
);
assert(
  pieceRotAllowed.rotate(8) === true,
  '65b: rotate(8) succeeds when no rotated cell is behind the bound'
);
assert(
  pieceRotAllowed.getRotation() === 2,
  '65b: rotation advances to 180° when the constraint is satisfied'
);

// --- 65c: former negative-offset stranding case — impossible by construction ---
// TASK-044 re-centered the rotation table: no rotation state of any piece
// has a negative x-offset, so a rotation can never place a cell left of the
// piece origin. Combined with the invariant "a live piece has origin >=
// wallX + 1", wall-stranding is structurally impossible (pin 1; the full
// state set is pinned by Test 71). Pin 2 demonstrates the predicate still
// binding at the boundary with a legal rotation succeeding: vertical I
// (rot 90) at origin x=7 with minAllowedX = 7 (wall at x=6) — rot 90 -> 180
// places cells at x = 7,8,9,10, the lowest exactly at minAllowedX (strict <).
let noNegativeXOffsets = true;
for (let t = 0; t < 7; t++) {
  for (let r = 0; r < 4; r++) {
    if (ActivePiece.getShape(t, r).some((c) => c.x < 0)) noNegativeXOffsets = false;
  }
}
assert(
  noNegativeXOffsets,
  '65c: none of the 28 rotation states has a negative x-offset (stranding structurally impossible)'
);
const fieldRotC = new Field();
const pieceRotBoundary = new ActivePiece(fieldRotC, 0, 7, 4, 1);
assert(
  pieceRotBoundary.rotate(7) === true,
  '65c: wall-boundary rotation succeeds (vertical I at origin x=7, minAllowedX = 7)'
);

// --- 65d: rotate() with no argument is unchanged (backward-compatible) ---
// The same piece and rotation as 65a, but with no minAllowedX argument: the
// default -Infinity keeps the old unrestricted behavior — the rotation is
// allowed (cells x=8,9,10,11 are in-bounds on an empty field) even though
// rotate(9) on the identical piece blocks it.
const pieceRotLegacy = new ActivePiece(fieldRot, 0, 8, 4, 1);
assert(
  pieceRotLegacy.rotate() === true,
  '65d: rotate() with no argument succeeds on the same piece that rotate(9) blocks'
);
assert(
  pieceRotLegacy.getRotation() === 2,
  '65d: no-arg rotation advances (backward-compatible default -Infinity)'
);

// ===========================================================================
// Test 71: Centered rotation state set (Iteration 10 pivot fix)
// ===========================================================================
//
// Pins the authoritative 28-state table (Decision-IT10-3) at ActivePiece
// level (no Game state, deterministic), replacing the corner-pivot model:
// rotation turns in place, the O piece is rotation-identical, and no state
// reaches left of the piece origin. Expected states below are copied from
// the TASK-044 packet § Authoritative State Table.
//
// Comparison is by sorted cell SET (order within a state is not part of the
// contract), keyed as "x,y" strings joined after a lexicographic sort.

function cellsToKey(cells: Array<{ x: number; y: number }>): string {
  return cells.map((c) => `${c.x},${c.y}`).sort().join(' ');
}

function pairKey(pairs: Array<[number, number]>): string {
  return cellsToKey(pairs.map(([x, y]) => ({ x, y })));
}

const PIECE_NAMES_71 = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

const EXPECTED_71: Array<Array<Array<[number, number]>>> = [
  // I
  [
    [[0, 0], [1, 0], [2, 0], [3, 0]],
    [[1, -1], [1, 0], [1, 1], [1, 2]],
    [[0, 1], [1, 1], [2, 1], [3, 1]],
    [[2, -1], [2, 0], [2, 1], [2, 2]],
  ],
  // O — identical in all 4 states
  [
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
    [[0, 0], [1, 0], [0, 1], [1, 1]],
  ],
  // T
  [
    [[0, 0], [1, 0], [2, 0], [1, 1]],
    [[1, -1], [1, 0], [1, 1], [2, 0]],
    [[0, 0], [1, 0], [2, 0], [1, -1]],
    [[0, 0], [1, 0], [1, -1], [1, 1]],
  ],
  // S
  [
    [[1, 0], [2, 0], [0, 1], [1, 1]],
    [[1, -1], [1, 0], [2, 0], [2, 1]],
    [[0, 0], [1, 0], [1, -1], [2, -1]],
    [[0, -1], [0, 0], [1, 0], [1, 1]],
  ],
  // Z
  [
    [[0, 0], [1, 0], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [2, -1], [2, 0]],
    [[0, -1], [1, -1], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [1, -1], [1, 0]],
  ],
  // J
  [
    [[0, 0], [0, 1], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [1, 2], [0, 2]],
    [[0, 1], [1, 1], [2, 1], [2, 2]],
    [[1, 0], [1, 1], [1, 2], [2, 0]],
  ],
  // L
  [
    [[2, 0], [0, 1], [1, 1], [2, 1]],
    [[0, 0], [1, 0], [1, 1], [1, 2]],
    [[0, 1], [0, 2], [1, 1], [2, 1]],
    [[1, 0], [1, 1], [1, 2], [2, 2]],
  ],
];

section('Test 71: Centered rotation state set (Iteration 10 pivot fix)');

// --- 71-1: full state set — every (type, rotation) matches the table ---
for (let t = 0; t < 7; t++) {
  for (let r = 0; r < 4; r++) {
    assert(
      cellsToKey(ActivePiece.getShape(t, r)) === pairKey(EXPECTED_71[t][r]),
      `71: ${PIECE_NAMES_71[t]} rot-${r} matches the authoritative table`
    );
  }
}

// --- 71-2: rot-0 invariant — getShape(t,0) equals getBaseShape(t) ---
for (let t = 0; t < 7; t++) {
  assert(
    cellsToKey(ActivePiece.getShape(t, 0)) === cellsToKey(ActivePiece.getBaseShape(t)),
    `71: ${PIECE_NAMES_71[t]} rot-0 equals getBaseShape (Decision-IT10-1)`
  );
}

// --- 71-3: O identity — rotation is an exact identity (F-IT10-01 fix) ---
const field71o = new Field();
const piece71o = new ActivePiece(field71o, 1, 8, 4, 0); // O at (8,4)
const oBaseKey71 = cellsToKey(piece71o.getOccupiedCells());
for (let i = 1; i <= 4; i++) {
  assert(piece71o.rotate() === true, `71: O rotation #${i} succeeds on the open field`);
  assert(
    cellsToKey(piece71o.getOccupiedCells()) === oBaseKey71,
    `71: O occupied cells unchanged after rotation #${i} (identity, no orbit)`
  );
  assert(piece71o.getRotation() === i % 4, `71: O rotation counter advances to ${i % 4}`);
}

// --- 71-4: seam wrap under new states (Risk-001 / Decision-002 pin) ---
// I at (5,0) rot 0 -> rot 1: column at offset x=1, y offsets -1..2.
// (5+1, 0-1) = (6,-1) wraps to (6,7) via Field.wrapY.
const field71s = new Field();
const piece71s = new ActivePiece(field71s, 0, 5, 0, 0); // I at (5,0)
assert(piece71s.rotate() === true, '71: I at (5,0) rot 0 -> 90 succeeds');
assert(
  cellsToKey(piece71s.getOccupiedCells()) === pairKey([[6, 7], [6, 0], [6, 1], [6, 2]]),
  '71: I rot-90 at (5,0) occupies (6,7)(6,0)(6,1)(6,2) — y=-1 wraps to 7'
);

// --- 71-5: structural stranding fact — no negative x offsets ---
// (65c pins this alongside the wall-boundary behavior; restated here so
// Test 71 is self-contained.)
let negativeXState71 = '';
for (let t = 0; t < 7 && negativeXState71 === ''; t++) {
  for (let r = 0; r < 4 && negativeXState71 === ''; r++) {
    if (ActivePiece.getShape(t, r).some((c) => c.x < 0)) {
      negativeXState71 = `${PIECE_NAMES_71[t]} rot-${r}`;
    }
  }
}
assert(
  negativeXState71 === '',
  '71: none of the 28 states has a negative x offset (min-x-0 invariant)'
);

// --- 71-6: group spot-check — T at (5,4) rot 0 -> 1 ---
const field71t = new Field();
const piece71t = new ActivePiece(field71t, 2, 5, 4, 0); // T at (5,4)
assert(piece71t.rotate() === true, '71: T at (5,4) rot 0 -> 90 succeeds');
assert(
  cellsToKey(piece71t.getOccupiedCells()) === pairKey([[6, 3], [6, 4], [6, 5], [7, 4]]),
  '71: T rot-90 at (5,4) occupies (6,3)(6,4)(6,5)(7,4)'
);
