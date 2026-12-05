import { Field } from './Field.js';

/**
 * Represents a single Tetrimino shape (one rotation state).
 * Stored as a set of {x, y} coordinates relative to the piece's origin.
 */
export type TetriminoShape = Array<{ x: number; y: number }>;

/**
 * ActivePiece manages Tetrimino generation, rotation, movement,
 * and collision detection for the player-controlled piece.
 *
 * The piece exists in field coordinate space and interacts with the
 * field's occupied cells via collision detection.
 *
 * Rotation model (Iteration 10, Decision-IT10-1/-3):
 *  - Each tetromino has 4 rotation states (0, 90, 180, 270 degrees).
 *  - All 28 states are pinned in the ROTATION_STATES table below, derived
 *    by state_r = R^r(base - c) + c with R(x, y) = (y, -x) about a
 *    per-piece center c. The state cycle direction is unchanged from the
 *    previous corner-pivot model (Observation-IT10-01 stays deferred);
 *    only the pivot is re-centered, so rotation is a visual turn instead
 *    of an orbit around the piece origin (Debt-002 / Challenge F-IT10-01).
 *  - The shape is stored as offsets relative to a fixed origin, and no
 *    state has a negative x-offset: a rotation can never place a cell
 *    left of the piece origin (see ROTATION_STATES).
 *  - When the base rotation is invalid, the fixed KICK_OFFSETS table is
 *    tried in order and the first valid candidate is applied (wall kicks,
 *    Iteration 10 / Decision-IT10-2). If no candidate is valid, nothing
 *    changes at all (soft block).
 *  - The origin y of a live piece is always in [0, ROWS): kick application
 *    wraps it via Field.wrapY (TASK-046 / CR-IT10-001), so isWallHit()'s
 *    cleared-piece guard (x < 0 || y < 0) can only fire for pieces actually
 *    cleared by moveToFixed (x = y = -100) — never for a live piece.
 */
export class ActivePiece {
  // -------------------------------------------------------------------------
  // Tetrimino shape definitions
  // -------------------------------------------------------------------------

  /**
   * Return the base shape (rotation 0) for the given tetromino type.
   * Each shape is defined as an array of {x, y} offsets.
   */
  static getBaseShape(type: number): TetriminoShape {
    switch (type) {
      case 0: // I
        return [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 2, y: 0 },
          { x: 3, y: 0 },
        ];
      case 1: // O
        return [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 0, y: 1 },
          { x: 1, y: 1 },
        ];
      case 2: // T
        return [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 2, y: 0 },
          { x: 1, y: 1 },
        ];
      case 3: // S
        return [
          { x: 1, y: 0 },
          { x: 2, y: 0 },
          { x: 0, y: 1 },
          { x: 1, y: 1 },
        ];
      case 4: // Z
        return [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
          { x: 2, y: 1 },
        ];
      case 5: // J
        return [
          { x: 0, y: 0 },
          { x: 0, y: 1 },
          { x: 1, y: 1 },
          { x: 2, y: 1 },
        ];
      case 6: // L
        return [
          { x: 2, y: 0 },
          { x: 0, y: 1 },
          { x: 1, y: 1 },
          { x: 2, y: 1 },
        ];
      default:
        return [];
    }
  }

  /**
   * Authoritative rotation state table (Decision-IT10-3, Plan v12.0):
   * ROTATION_STATES[pieceType][rotation] -> piece-local cell offsets;
   * field cell = (origin.x + dx, wrapY(origin.y + dy)).
   *
   * Derived by state_r = R^r(base - c) + c, R(x, y) = (y, -x), with
   * per-piece centers c = I (1.5, 0.5), O (0.5, 0.5), T/S/Z (1, 0),
   * J/L (1, 1). Machine-verified at plan time (2026-12-05): all cells
   * integer, no duplicate cells within a state, rot-0 states identical
   * to getBaseShape(), group-consistent, and each non-zero state is
   * translation-equivalent to the old same-index corner-pivot state
   * (so the state cycle direction is preserved).
   *
   * "Why" invariants encoded in this table (pinned by Test 71):
   *  - Centered pivot: every state turns in place around the piece's own
   *    center, so rotation is a visual turn, not a movement channel.
   *    (The old corner pivot orbited the O piece one cell per press.)
   *  - No state has a negative x-offset: a rotation can never place a
   *    cell left of the piece origin. Combined with the invariant "a
   *    live piece has origin >= wallX + 1", wall-stranding behind the
   *    left wall becomes structurally impossible. The minAllowedX
   *    predicate in wouldRotateCollide() still binds as defense in
   *    depth (Challenge F-IT10-02).
   *  - rot-0 states are byte-identical to getBaseShape() (Decision-IT10-1):
   *    spawn behavior and all rot-0 test pins survive untouched.
   */
  private static readonly ROTATION_STATES: TetriminoShape[][] = [
    // type 0: I
    [
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }],
      [{ x: 1, y: -1 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }],
      [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }],
      [{ x: 2, y: -1 }, { x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }],
    ],
    // type 1: O — identical in all 4 states (rotation is exact identity).
    [
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
    ],
    // type 2: T
    [
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }],
      [{ x: 1, y: -1 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0 }],
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: -1 }],
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: -1 }, { x: 1, y: 1 }],
    ],
    // type 3: S
    [
      [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      [{ x: 1, y: -1 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }],
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: -1 }, { x: 2, y: -1 }],
      [{ x: 0, y: -1 }, { x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }],
    ],
    // type 4: Z
    [
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
      [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: -1 }, { x: 2, y: 0 }],
      [{ x: 0, y: -1 }, { x: 1, y: -1 }, { x: 1, y: 0 }, { x: 2, y: 0 }],
      [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: -1 }, { x: 1, y: 0 }],
    ],
    // type 5: J
    [
      [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
      [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }],
      [{ x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }],
      [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 0 }],
    ],
    // type 6: L
    [
      [{ x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
      [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }],
      [{ x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
      [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
    ],
  ];

  /**
   * Wall-kick offset table (Iteration 10, Decision-IT10-2). One uniform,
   * fixed-order table for all 7 piece types — no per-transition or
   * per-family tables. Authored in THIS codebase's coordinates (y increases
   * downward), NOT copied from SRS (Challenge F-IT10-04):
   *
   *   [(0,0), (+1,0), (0,-1), (0,+1)]  = base, right, up, down
   *
   * "Why" these entries, in this order:
   *  - Candidate 1 is (0,0), so any rotation that is legal today behaves
   *    byte-identically: kicks only ever apply to a rotation the base
   *    position could not make.
   *  - No (-1,0) and no diagonal kicks (Decision-IT10-2). The centered
   *    ROTATION_STATES table already keeps every state right of the piece
   *    origin, and a left kick would pull the piece toward the left wall,
   *    which the wall never does (DEC-036-1 / Lesson-002).
   *  - A rightward nudge is a new movement ability relative to
   *    game-design.md:46; that consequence is recorded in the spec text
   *    (game-design.md, アクティブピース) and reverting it is a one-row
   *    change to this table.
   *
   * A candidate is evaluated against the predicate in
   * findValidKickCandidate() (Challenge F-IT10-02). No de-duplication of
   * candidates is needed: the non-zero offsets span only y in {-1, 0, +1}
   * and ROWS = 8, so two different table entries can never wrap onto the
   * same cell.
   */
  private static readonly KICK_OFFSETS: ReadonlyArray<{
    x: number;
    y: number;
  }> = [
    { x: 0, y: 0 }, // base position
    { x: 1, y: 0 }, // one column right
    { x: 0, y: -1 }, // one row up
    { x: 0, y: 1 }, // one row down
  ];

  /**
   * Return the shape for a specific tetromino type and rotation state
   * (see ROTATION_STATES). Rotation 0 delegates to getBaseShape() exactly
   * as before (that method already returns a freshly built array); other
   * states return a defensive copy of the table entry so the shared
   * constant can never be mutated by callers.
   */
  static getShape(type: number, rotation: number): TetriminoShape {
    if (rotation === 0) return ActivePiece.getBaseShape(type);
    const state = ActivePiece.ROTATION_STATES[type]?.[rotation];
    if (!state) return [];
    return state.map((cell) => ({ ...cell }));
  }

  // -------------------------------------------------------------------------
  // Constructor & state
  // -------------------------------------------------------------------------

  /** Current rotation state (0 = 0°, 1 = 90°, 2 = 180°, 3 = 270°). */
  private rotation: number;

  /** Current x position in field coordinates. */
  private x: number;

  /** Current y position in field coordinates. */
  private y: number;

  /** Reference to the field for collision checks. */
  private field: Field;

  /** Tetromino type (0-6). */
  private type: number;

  constructor(
    field: Field,
    type: number,
    x: number,
    y: number,
    rotation: number = 0
  ) {
    this.field = field;
    this.type = type;
    this.x = x;
    this.y = y;
    this.rotation = rotation;
  }

  // -------------------------------------------------------------------------
  // Accessors
  // -------------------------------------------------------------------------

  /** Get the current rotation state. */
  getRotation(): number {
    return this.rotation;
  }

  /** Get the current x position. */
  getX(): number {
    return this.x;
  }

  /** Get the current y position. */
  getY(): number {
    return this.y;
  }

  /** Get the tetromino type (0-6). */
  getType(): number {
    return this.type;
  }

  /** Get the field reference. */
  getField(): Field {
    return this.field;
  }

  // -------------------------------------------------------------------------
  // Shape computation
  // -------------------------------------------------------------------------

  /**
   * Return the shape at the current position and rotation.
   * Each cell is returned with field-space coordinates (x is raw,
   * y is wrapped via Field.wrapY()).
   */
  getOccupiedCells(): Array<{ x: number; y: number }> {
    const shape = ActivePiece.getShape(this.type, this.rotation);
    return shape.map((cell) => ({
      x: this.x + cell.x,
      y: this.field.wrapY(this.y + cell.y),
    }));
  }

  // -------------------------------------------------------------------------
  // Movement
  // -------------------------------------------------------------------------

  /**
   * Move the piece by (dx, dy).
   */
  move(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy;
  }

  // -------------------------------------------------------------------------
  // Collision detection
  // -------------------------------------------------------------------------

  /**
   * Check if the given set of cells collides with the field's occupied
   * cells or goes out of bounds.
   */
  private cellsCollide(cells: Array<{ x: number; y: number }>): boolean {
    for (const cell of cells) {
      // Out of bounds check (x only; y wraps via the field).
      if (!this.field.isValidPosition(cell.x, cell.y)) return true;

      // O(1) occupancy check via field.get().
      if (this.field.get(cell.x, cell.y)) return true;
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // Rotation candidate selection (wall kicks, Iteration 10)
  // -------------------------------------------------------------------------

  /**
   * Decide whether one rotation candidate is unusable.
   *
   * A candidate is blocked iff any of its cells violates the wall bound
   * (x < minAllowedX) or fails cellsCollide() (out-of-bounds x, or an
   * occupied cell). A cell behind the wall would be stranded — the wall
   * never pulls from behind (DEC-036-1) — and an x < 0 cell would be written
   * off-grid by Field.set, so the TASK-031 bound binds EVERY kick candidate,
   * not just the base position (Challenge F-IT10-02). With the centered
   * table no next-state cell can sit left of the origin, so the bound rarely
   * binds under the live-piece invariant (origin >= wallX + 1); it stays as
   * defense in depth.
   */
  private candidateIsBlocked(
    cells: Array<{ x: number; y: number }>,
    minAllowedX: number
  ): boolean {
    for (const cell of cells) {
      if (cell.x < minAllowedX) return true;
    }
    return this.cellsCollide(cells);
  }

  /**
   * Find the first valid kick candidate for the next rotation state: the
   * KICK_OFFSETS table is tried in fixed order and the first candidate whose
   * cells are all >= minAllowedX and pass cellsCollide() wins.
   *
   * Candidate cells are the next state's offsets placed at
   * (x + dx, y + dy) with each cell's y wrapped exactly once via
   * Field.wrapY() (single source of truth; Challenge F-IT10-07).
   *
   * Evaluation is pure — nothing is mutated here — so a refused rotation can
   * never leave a half-applied state (Plan v12.0 Risk-IT10-03).
   *
   * @returns the winning offset, or null when no candidate is valid.
   */
  private findValidKickCandidate(
    minAllowedX: number
  ): { x: number; y: number } | null {
    const nextShape = ActivePiece.getShape(
      this.type,
      (this.rotation + 1) % 4
    );
    for (const kick of ActivePiece.KICK_OFFSETS) {
      const cells = nextShape.map((cell) => ({
        x: this.x + cell.x + kick.x,
        y: this.field.wrapY(this.y + cell.y + kick.y),
      }));
      if (!this.candidateIsBlocked(cells, minAllowedX)) return kick;
    }
    return null;
  }

  /**
   * Predict whether rotating the piece to the next rotation state is
   * impossible: true when NO kick candidate (including the base position) is
   * valid, i.e. every candidate would collide or strand cells behind the wall.
   *
   * Signature and soft-block semantics are unchanged by the kick feature
   * (Challenge F-IT10-08); this is exactly the condition rotate() refuses on.
   *
   * @param minAllowedX Minimum allowed x-coordinate for rotated cells.
   *   Cells with x < minAllowedX would be behind the wall (TASK-031).
   *   Default -Infinity means unrestricted (backward-compatible no-arg callers).
   * @returns true if the rotation would collide or be behind the wall for
   *   every candidate (i.e. it is blocked).
   */
  wouldRotateCollide(minAllowedX: number = -Infinity): boolean {
    return this.findValidKickCandidate(minAllowedX) === null;
  }

  /**
   * Rotate the piece 90° clockwise. When the base position is invalid, the
   * fixed KICK_OFFSETS table is tried in order and the first valid candidate
   * is applied, moving the piece with it (wall kick).
   *
   * If no candidate is valid the rotation does not happen: position and
   * rotation state are left untouched (zero mutation).
   *
   * @param minAllowedX Minimum allowed x-coordinate for rotated cells.
   *   Cells with x < minAllowedX would be behind the wall (TASK-031).
   *   Default -Infinity means unrestricted (backward-compatible no-arg callers).
   * @returns true if the rotation was applied (with or without a kick),
   *   false if every candidate was blocked.
   */
  rotate(minAllowedX: number = -Infinity): boolean {
    const kick = this.findValidKickCandidate(minAllowedX);
    if (kick === null) return false;
    // Apply the winning candidate in a single step, after the decision is
    // final (Risk-IT10-03). The origin y wraps on application via Field.wrapY
    // (CR-IT10-001 fix): an unwrapped negative origin after a (0,-1) kick
    // would trip isWallHit()'s cleared-piece guard (y < 0) and skip
    // fix-at-contact — the F-IT10-02 stranding class. Cells are byte-identical
    // either way (wrapY homomorphism: wrapY(wrapY(a)+b) === wrapY(a+b));
    // Field.wrapY stays the single wrap site (Architecture Principle). This
    // makes "a live piece has 0 <= y < ROWS" total: rotate() is the only
    // production y-mutation path (move() has no production callers, spawn y
    // = 4, moveToFixed clears x = y = -100). Pins: Test 72g + 72j.
    this.x += kick.x;
    this.y = this.field.wrapY(this.y + kick.y);
    this.rotation = (this.rotation + 1) % 4;
    return true;
  }

  /**
   * Check if the piece's current position collides with occupied cells
   * on the field or goes out of bounds.
   *
   * Used for spawn validation to prevent pieces from spawning in
   * invalid positions overlapping with existing blocks.
   *
   * @returns true if the current position collides, false if clear.
   */
  isColliding(): boolean {
    return this.cellsCollide(this.getOccupiedCells());
  }

  // -------------------------------------------------------------------------
  // Transfer to fixed blocks
  // -------------------------------------------------------------------------

  /**
   * Transfer all occupied cells from the active piece to the field's
   * occupied grid (marking them as true). The piece is then cleared
   * by setting its position far outside the valid range.
   */
  moveToFixed(): void {
    const shape = ActivePiece.getShape(this.type, this.rotation);
    for (const cell of shape) {
      const fx = this.x + cell.x;
      const fy = this.field.wrapY(this.y + cell.y);
      this.field.set(fx, fy, true);
    }
    // Clear the piece's own cells.
    this.x = -100;
    this.y = -100;
  }

  // -------------------------------------------------------------------------
  // Wall collision detection
  // -------------------------------------------------------------------------

  /**
   * Check if the left wall at the given x-position has made contact
   * with this active piece.
   *
   * Returns false if the piece is in an invalid/cleared position.
   * Returns true if any occupied cell of the piece has an x-coordinate
   * less than or equal to the wall's x-position.
   *
   * @param wallX The current x-position of the left wall.
   * @returns true if the wall has hit the piece.
   */
  isWallHit(wallX: number): boolean {
    // If the piece has been cleared (position far outside valid range),
    // it cannot collide with the wall.
    if (this.x < 0 || this.y < 0) return false;

    const cells = this.getOccupiedCells();
    for (const cell of cells) {
      if (cell.x <= wallX) return true;
    }
    return false;
  }

  // -------------------------------------------------------------------------
  // String representation
  // -------------------------------------------------------------------------

  toString(): string {
    const cells = this.getOccupiedCells();
    return (
      `ActivePiece(type=${this.type}, x=${this.x}, y=${this.y}, ` +
      `rotation=${this.rotation}, cells=[${cells.map((c) => `(${c.x},${c.y})`).join(', ')}])`
    );
  }
}
