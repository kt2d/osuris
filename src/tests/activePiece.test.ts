// ===========================================================================
// Component tests: ActivePiece shapes, rotation, predictive rotation check.
// Verbatim split from src/main.ts (TASK-042). Tests 2, 3, 6, 14, 15, 65
// (Test 6 merged in per F-IT9-06). TASK-044: Tests 2/3/65 re-pinned to the
// centered rotation table (coordinates only; structure/counts preserved)
// and Test 71 appended (authoritative 28-state set, O identity, seam wrap).
// TASK-045: Test 3 / Test 65a additionally seal the wall-kick escape routes
// (blocker placement only — no assertion added, removed, or changed; one 65a
// message extended to name the kick candidates), and Test 72 is appended
// (kick candidate selection).
// TASK-046 (CR-IT10-001 fix): kick application wraps the origin y —
// Test 72g's getY() re-pinned (8 -> 0) and Test 72j appended
// (negative-overshoot + isWallHit-at-contact pins).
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

// Place occupied blocks to block rotation.
// I piece at (2,4) rot 0: (2,4)(3,4)(4,4)(5,4)
// I piece at rot 90 (centered, TASK-044): (3,3)(3,4)(3,5)(3,6)
// Blockers at (3,3), (4,5), (3,7) block the rotation and every kick
// candidate (see the blocker placement below).
const field3 = new Field();
const piece3 = new ActivePiece(field3, 0, 2, 4, 0); // I piece (type 0) at (2,4) rot 0

const cells0 = piece3.getOccupiedCells();
assert(cells0.length === 4, 'I piece at (2,4) rot 0 has 4 occupied cells');
assert(cells0[0].x === 2 && cells0[0].y === 4, 'I piece cell 0 at (2,4)');
assert(cells0[1].x === 3 && cells0[1].y === 4, 'I piece cell 1 at (3,4)');
assert(cells0[2].x === 4 && cells0[2].y === 4, 'I piece cell 2 at (4,4)');
assert(cells0[3].x === 5 && cells0[3].y === 4, 'I piece cell 3 at (5,4)');

// Place blockers so that EVERY wall-kick candidate is unusable. Since
// TASK-045 a rotation is refused only when no candidate of the fixed table
// [(0,0), (+1,0), (0,-1), (0,+1)] is valid: (3,3) blocks the base position
// and the (0,-1) kick, (4,5) blocks the (+1,0) kick, (3,7) blocks the
// (0,+1) kick. Sealing the base position alone is no longer enough — with
// (3,3) only, the (+1,0) kick would rescue the rotation.
field3.set(3, 3, true);
field3.set(4, 5, true);
field3.set(3, 7, true);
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

// Remove the blocking blocks
field3.set(3, 3, false);
field3.set(4, 5, false);
field3.set(3, 7, false);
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
//
// TASK-045 (wall kicks) refines what "blocked" means here: the bound is
// checked per kick candidate, so a rotation is refused only when NO
// candidate of the table [(0,0), (+1,0), (0,-1), (0,+1)] satisfies the bound
// AND is free of collisions. 65a therefore seals the one bound-legal kick
// route as well; the kick side of this predicate is pinned by Test 72.

section('Test 65: Constrained rotation — wall-aware rotation constraint (TASK-031)');

// --- 65a: rotation placing cells behind the wall is blocked ---
// I-piece at origin x=8, rot 1 (vertical column at x=9). The next rotation
// (to rot 2 / 180°) places cells at x = 8,9,10,11. With minAllowedX = 9
// (a wall at x=8), the cell at x=8 lands behind the wall -> the base
// candidate is refused. All rotated cells are in-bounds, so the refusal
// comes from the wall constraint (not out-of-bounds collision).
// Under the kick table the only bound-legal candidate is (+1,0) — cells
// x = 9,10,11,12 at y=5 — so that cell is occupied to seal the last escape
// route. The rotation is then refused because NO candidate survives, and
// nothing is mutated.
const fieldRot = new Field();
const fieldRotA = new Field();
fieldRotA.set(9, 5, true); // seals the (+1,0) kick candidate
const pieceRotBlocked = new ActivePiece(fieldRotA, 0, 8, 4, 1);
assert(
  pieceRotBlocked.wouldRotateCollide(9) === true,
  '65a: wouldRotateCollide(9) reports the rotation as blocked (cell at x=8 < 9, no kick candidate valid)'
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

// ===========================================================================
// Test 72: Wall-kick candidate selection (Iteration 10 wall kicks)
// ===========================================================================
//
// Pins the kick candidate loop of ActivePiece.rotate()/wouldRotateCollide()
// (Decision-IT10-2, packet DEC-045-1/-2): one uniform table
//
//   KICK_OFFSETS = [(0,0), (+1,0), (0,-1), (0,+1)]   // base, right, up, down
//
// tried in fixed order, first valid candidate wins; a candidate is valid iff
// every cell satisfies x >= minAllowedX AND passes cellsCollide() (in-bounds
// x, no occupied cell, y wrapped exactly once via Field.wrapY). No candidate
// valid -> rotate() returns false with zero mutation.
//
// All coordinates below are derived from the authoritative TASK-044
// ROTATION_STATES table (see Test 71 for the full 28 states).

section('Test 72: Wall-kick candidate selection (Iteration 10)');

// --- 72a: first-match kick right (T rot 0 -> 1, base blocked) ---
// T rot-1 offsets: (1,-1)(1,0)(1,1)(2,0). At origin (5,4) the base target is
// (6,3)(6,4)(6,5)(7,4); the block at (6,4) refuses it. (+1,0) shifts the
// target to (7,3)(7,4)(7,5)(8,4), which is clear -> wins.
const field72a = new Field();
field72a.set(6, 4, true);
const piece72a = new ActivePiece(field72a, 2, 5, 4, 0); // T at (5,4) rot 0
assert(piece72a.rotate() === true, '72a: rotate() succeeds via the (+1,0) kick');
assert(piece72a.getX() === 6, '72a: kick moved the origin one column right (x 5 -> 6)');
assert(piece72a.getY() === 4, '72a: kick did not move the origin vertically');
assert(piece72a.getRotation() === 1, '72a: rotation advanced to 90 degrees');
assert(
  cellsToKey(piece72a.getOccupiedCells()) === pairKey([[7, 3], [7, 4], [7, 5], [8, 4]]),
  '72a: kicked piece occupies the shifted cell set (7,3)(7,4)(7,5)(8,4)'
);

// --- 72b: fixed order prefers (+1,0) over the still-clear up/down kicks ---
// I rot-2 offsets: (0,1)(1,1)(2,1)(3,1). At origin (5,4) rot 1 the base
// target is the row y=5, x=5..8; the single block at (5,5) refuses it.
// (+1,0) (row y=5, x=6..9) is clear, and so are (0,-1) (row y=4) and (0,+1)
// (row y=6) — the table order, not availability, decides: right wins.
const field72b = new Field();
field72b.set(5, 5, true);
const piece72b = new ActivePiece(field72b, 0, 5, 4, 1); // I at (5,4) rot 1
assert(piece72b.rotate() === true, '72b: rotate() succeeds via a kick');
assert(piece72b.getX() === 6, '72b: (+1,0) chosen although (0,-1) and (0,+1) are also clear');
assert(piece72b.getY() === 4, '72b: no vertical movement for the winning (+1,0) candidate');
assert(piece72b.getRotation() === 2, '72b: rotation advanced to 180 degrees');
assert(
  cellsToKey(piece72b.getOccupiedCells()) === pairKey([[6, 5], [7, 5], [8, 5], [9, 5]]),
  '72b: kicked piece occupies row y=5 at x=6..9'
);

// --- 72c: third candidate wins when base and (+1,0) are both refused ---
// Blocks at (5,5) and (6,5): the base target (row y=5, x=5..8) fails at
// (5,5), (+1,0) (row y=5, x=6..9) fails at (6,5); (0,-1) (row y=4, x=5..8)
// is clear -> wins.
const field72c = new Field();
field72c.set(5, 5, true);
field72c.set(6, 5, true);
const piece72c = new ActivePiece(field72c, 0, 5, 4, 1); // I at (5,4) rot 1
assert(piece72c.rotate() === true, '72c: rotate() succeeds via the third candidate (0,-1)');
assert(piece72c.getY() === 3, '72c: kick moved the origin one row up (y 4 -> 3)');
assert(piece72c.getX() === 5, '72c: origin x unchanged by the (0,-1) kick');
assert(piece72c.getRotation() === 2, '72c: rotation advanced to 180 degrees');
assert(
  cellsToKey(piece72c.getOccupiedCells()) === pairKey([[5, 4], [6, 4], [7, 4], [8, 4]]),
  '72c: kicked piece occupies row y=4 at x=5..8'
);

// --- 72d: all four candidates invalid -> soft block, zero mutation ---
// Same setup as 72c plus the two blocks that seal the remaining routes:
// (5,4) seals (0,-1) (row y=4, x=5..8) and (7,6) seals (0,+1) (row y=6,
// x=5..8). Every candidate now collides, so nothing may change.
const field72d = new Field();
field72d.set(5, 5, true); // seals (0,0)
field72d.set(6, 5, true); // seals (+1,0)
field72d.set(5, 4, true); // seals (0,-1)
field72d.set(7, 6, true); // seals (0,+1)
const piece72d = new ActivePiece(field72d, 0, 5, 4, 1); // I at (5,4) rot 1
assert(piece72d.rotate() === false, '72d: rotate() returns false when every candidate is invalid');
assert(piece72d.getX() === 5, '72d: origin x unchanged (zero mutation)');
assert(piece72d.getY() === 4, '72d: origin y unchanged (zero mutation)');
assert(piece72d.getRotation() === 1, '72d: rotation state unchanged (zero mutation)');
assert(
  piece72d.wouldRotateCollide() === true,
  '72d: wouldRotateCollide() reports the same setup as blocked'
);
assert(piece72d.getX() === 5, '72d: wouldRotateCollide() itself is pure (no mutation)');

// --- 72e: minAllowedX binds every kick candidate (F-IT10-02) ---
// I at (5,4) rot 1 -> rot 2 (row y=5, x=5..8), one block at (5,5).
// With minAllowedX = 6 the base target is refused by the BOUND (cell x=5) and
// the (+1,0) candidate (x=6..9, otherwise clear) succeeds — the bound alone
// did not block it, the bound in combination with occupancy did.
const field72e = new Field();
field72e.set(5, 5, true);
const piece72e = new ActivePiece(field72e, 0, 5, 4, 1);
assert(piece72e.rotate(6) === true, '72e: rotate(6) succeeds — the (+1,0) kick is bound-legal');
assert(piece72e.getX() === 6, '72e: kicked origin sits exactly on the bound (x=6)');
assert(piece72e.getRotation() === 2, '72e: rotation advanced to 180 degrees');
// With minAllowedX = 7 every candidate has a cell at x <= 6, so no candidate
// is valid: a kick can never cross the wall bound.
const piece72eBlocked = new ActivePiece(field72e, 0, 5, 4, 1);
assert(
  piece72eBlocked.rotate(7) === false,
  '72e: rotate(7) returns false — every candidate has a cell at x <= 6'
);
assert(piece72eBlocked.getX() === 5, '72e: origin x unchanged (zero mutation)');
assert(piece72eBlocked.getY() === 4, '72e: origin y unchanged (zero mutation)');
assert(piece72eBlocked.getRotation() === 1, '72e: rotation state unchanged (zero mutation)');
assert(
  piece72eBlocked.wouldRotateCollide(7) === true,
  '72e: wouldRotateCollide(7) reports the bound-blocked rotation'
);

// --- 72f: right field boundary blocks every candidate ---
// I at (13,4) rot 1 -> rot 2 reaches x = 13..16; x=16 fails isValidPosition.
// (+1,0) reaches even further right, and the y-kicks keep the same x span, so
// all four candidates are refused by the boundary.
const field72f = new Field();
const piece72f = new ActivePiece(field72f, 0, 13, 4, 1);
assert(piece72f.rotate() === false, '72f: rotate() returns false at the right boundary');
assert(piece72f.getRotation() === 1, '72f: rotation state unchanged at the boundary');
assert(piece72f.getX() === 13, '72f: origin x unchanged at the boundary');
assert(
  piece72f.wouldRotateCollide() === true,
  '72f: wouldRotateCollide() reports the boundary-blocked rotation'
);

// --- 72g: seam-crossing kick wraps y exactly once (F-IT10-07) ---
// T at (5,7) rot 0 -> rot 1. Base target: (6,6)(6,7)(6,0)(7,7) where (6,0)
// is wrapY(8). Blocks at (6,6) and (7,6) refuse (0,0), (+1,0) (target
// (7,6)(7,7)(7,0)(8,7)) and (0,-1) (target (6,5)(6,6)(6,7)(7,6)); the
// (0,+1) kick targets (6,7)(6,0)(6,1)(7,0) — clear -> wins across the seam.
const field72g = new Field();
field72g.set(6, 6, true);
field72g.set(7, 6, true);
const piece72g = new ActivePiece(field72g, 2, 5, 7, 0); // T at (5,7) rot 0
assert(piece72g.rotate() === true, '72g: rotate() succeeds via the (0,+1) seam kick');
assert(
  cellsToKey(piece72g.getOccupiedCells()) === pairKey([[6, 7], [6, 0], [6, 1], [7, 0]]),
  '72g: kicked piece occupies (6,7)(6,0)(6,1)(7,0) — wrapped exactly once'
);
assert(
  piece72g.getOccupiedCells().some((c) => c.x === 6 && c.y === 0),
  '72g: kick crossed the seam — cell (6,0) present'
);
assert(
  piece72g.getOccupiedCells().some((c) => c.x === 7 && c.y === 0),
  '72g: kick crossed the seam — cell (7,0) present'
);
assert(piece72g.getRotation() === 1, '72g: rotation advanced to 90 degrees');
assert(
  piece72g.getY() === 0,
  '72g: origin y wraps on kick application (7 + 1 -> wrapY(8) = 0); cells unchanged by the wrapY homomorphism'
);

// --- 72h: the uniform table applies on a non-0 -> 1 transition ---
// J rot-3 offsets: (1,0)(1,1)(1,2)(2,0). At origin (5,4) rot 2 the base
// target is (6,4)(6,5)(6,6)(7,4); the block at (6,4) refuses it and (+1,0)
// (target (7,4)(7,5)(7,6)(8,4)) wins — kick coverage is not rot-0 specific.
const field72h = new Field();
field72h.set(6, 4, true);
const piece72h = new ActivePiece(field72h, 5, 5, 4, 2); // J at (5,4) rot 2
assert(piece72h.rotate() === true, '72h: kick also applies on the J rot-2 -> rot-3 transition');
assert(piece72h.getX() === 6, '72h: (+1,0) kick applied (x 5 -> 6)');
assert(piece72h.getRotation() === 3, '72h: rotation advanced to 270 degrees');
assert(
  cellsToKey(piece72h.getOccupiedCells()) === pairKey([[7, 4], [7, 5], [7, 6], [8, 4]]),
  '72h: kicked piece occupies (7,4)(7,5)(7,6)(8,4)'
);

// --- 72i: O needs no special case (identity states never need a kick) ---
// O at (5,4): all four rotation states are the same 2x2 block, so candidate
// (0,0) always reproduces the current cells. The piece is boxed in on all
// four sides — only (0,0) can succeed, and it does, without moving.
const field72i = new Field();
field72i.set(4, 4, true);
field72i.set(4, 5, true);
field72i.set(7, 4, true);
field72i.set(7, 5, true);
field72i.set(5, 3, true);
field72i.set(6, 3, true);
field72i.set(5, 6, true);
field72i.set(6, 6, true);
const piece72i = new ActivePiece(field72i, 1, 5, 4, 0); // O at (5,4) rot 0
assert(piece72i.rotate() === true, '72i: boxed-in O still rotates (identity base candidate)');
assert(piece72i.getX() === 5, '72i: O never moves on rotation (x unchanged)');
assert(piece72i.getY() === 4, '72i: O never moves on rotation (y unchanged)');
assert(
  cellsToKey(piece72i.getOccupiedCells()) === pairKey([[5, 4], [6, 4], [5, 5], [6, 5]]),
  '72i: O occupies the same 2x2 block after rotating'
);
assert(piece72i.getRotation() === 1, '72i: rotation counter still advances for O');

// --- 72j: negative-overshoot pin — origin y wraps on kick application (TASK-046) ---
// CR-IT10-001 regression: an up-kick at origin y = 0 must not leave the
// origin negative. Pre-fix the unwrapped origin (y = -1) tripped
// isWallHit()'s cleared-piece guard (y < 0), which reported the live piece
// as cleared and skipped fix-at-contact (wall passing through the piece;
// the compression safety net later fixing cells behind the wall — the
// F-IT10-02 stranding class). Setup: I at (5,0) rot 1 -> rot 2 (row y = 1,
// x = 5..8). Blocks at (5,1) and (7,1) refuse (0,0) and (+1,0); the (0,-1)
// candidate targets the clear row y = 0 and wins. Applying it now wraps the
// origin: 0 - 1 -> wrapY(-1) = 7 (cells byte-identical via the wrapY
// homomorphism, pinned below).
const field72j = new Field();
field72j.set(5, 1, true); // seals (0,0)
field72j.set(7, 1, true); // seals (+1,0)
const piece72j = new ActivePiece(field72j, 0, 5, 0, 1); // I at (5,0) rot 1
assert(piece72j.rotate() === true, '72j: up-kick at origin y = 0 succeeds');
assert(
  piece72j.getY() === 7,
  '72j: origin y wraps on application (0 - 1 -> wrapY(-1) = 7), never negative'
);
assert(
  cellsToKey(piece72j.getOccupiedCells()) === pairKey([[5, 0], [6, 0], [7, 0], [8, 0]]),
  '72j: cells correct after the wrapped up-kick — row y = 0 at x = 5..8'
);
assert(piece72j.getRotation() === 2, '72j: rotation advanced to 180 degrees');
assert(
  piece72j.isWallHit(5) === true,
  '72j: isWallHit fires at contact for the wrapped state (cleared-guard no longer misfires; pre-fix y = -1 returned false with a cell at x = 5)'
);
assert(
  piece72j.isWallHit(4) === false,
  '72j: isWallHit stays false before contact (pin is not vacuous)'
);
