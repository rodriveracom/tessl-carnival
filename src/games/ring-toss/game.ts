import { canvasFont, recordScore, theme, type CarnivalGame } from '../../carnival';

const { width: WIDTH, height: HEIGHT } = theme.canvas;

export const RINGS_PER_ROUND = 10;
export const NECK_RADIUS = 14;
export const FLIGHT_TIME = 0.6;
/** Radians per second the power meter swings at. */
export const POWER_SPEED = 3;
export const THROWER = { x: WIDTH / 2, y: HEIGHT - 40 } as const;
/** Where a ring lands at the weakest and the strongest throw. */
export const SHORT_Y = HEIGHT - 140;
export const LONG_Y = 60;
/** Back to front: bottles further back score more. */
export const ROWS = [
  { y: 110, points: 30 },
  { y: 170, points: 20 },
  { y: 230, points: 10 },
] as const;
const BOTTLES_PER_ROW = 5;

export interface Bottle {
  /** Centre of the bottle's neck, where a ring has to land. */
  x: number;
  y: number;
  points: number;
}

export interface Ring {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  /** Seconds since the throw. */
  age: number;
}

export interface Landed {
  x: number;
  y: number;
  /** The bottle it ringed, or null for a miss. */
  bottle: Bottle | null;
}

export interface RingTossState {
  bottles: Bottle[];
  /** The ring in the air, if any. Only one flies at a time. */
  flying: Ring | null;
  landed: Landed[];
  rings: number;
  score: number;
  /** Seconds the power meter has been swinging. */
  time: number;
  phase: 'playing' | 'over';
}

export function createState(): RingTossState {
  const spacing = WIDTH / (BOTTLES_PER_ROW + 1);
  const bottles = ROWS.flatMap((row, r) =>
    Array.from({ length: BOTTLES_PER_ROW }, (_, i) => ({
      // Stagger every other row so the back bottles peek between the front ones.
      x: spacing * (i + 1) + (r % 2 === 1 ? spacing / 2 : 0) - spacing / 4,
      y: row.y,
      points: row.points,
    })),
  );
  return {
    bottles,
    flying: null,
    landed: [],
    rings: RINGS_PER_ROUND,
    score: 0,
    time: 0,
    phase: 'playing',
  };
}

/** The power meter, from 0 (weakest) to 1 (strongest). */
export function power(state: RingTossState): number {
  return (1 - Math.cos(state.time * POWER_SPEED)) / 2;
}

/** The height a throw at this power lands at. */
export function landingY(throwPower: number): number {
  return SHORT_Y + (LONG_Y - SHORT_Y) * throwPower;
}

/** The bottle whose neck the point is on, if any. */
export function bottleAt(bottles: readonly Bottle[], x: number, y: number): Bottle | null {
  let best: Bottle | null = null;
  let bestDistance = NECK_RADIUS;
  for (const bottle of bottles) {
    const distance = Math.hypot(x - bottle.x, y - bottle.y);
    if (distance <= bestDistance) {
      best = bottle;
      bestDistance = distance;
    }
  }
  return best;
}

/**
 * Throws one ring towards `aimX`, as far as the power meter says.
 * Returns false if nothing was thrown.
 */
export function throwRing(state: RingTossState, aimX: number): boolean {
  if (state.phase !== 'playing' || state.rings === 0 || state.flying) return false;
  state.flying = {
    fromX: THROWER.x,
    fromY: THROWER.y,
    toX: Math.max(0, Math.min(WIDTH, aimX)),
    toY: landingY(power(state)),
    age: 0,
  };
  state.rings -= 1;
  return true;
}

/** Advances the game by `dt` seconds. */
export function step(state: RingTossState, dt: number): void {
  state.time += dt;

  const ring = state.flying;
  if (ring) {
    ring.age += dt;
    if (ring.age >= FLIGHT_TIME) {
      const bottle = bottleAt(state.bottles, ring.toX, ring.toY);
      if (bottle) state.score += bottle.points;
      state.landed.push({ x: ring.toX, y: ring.toY, bottle });
      state.flying = null;
    }
  }

  if (state.rings === 0 && !state.flying) state.phase = 'over';
}

function draw(ctx: CanvasRenderingContext2D, state: RingTossState, aimX: number) {
  const { colors } = theme;

  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Booth awning.
  const stripe = WIDTH / 16;
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 === 0 ? colors.stripeA : colors.stripeB;
    ctx.fillRect(i * stripe, 0, stripe, 40);
  }

  // The table the bottles stand on.
  ctx.fillStyle = colors.wood;
  ctx.fillRect(20, ROWS[0].y - 20, WIDTH - 40, ROWS[ROWS.length - 1].y - ROWS[0].y + 70);

  // Back rows first, so the front bottles stand in front of them.
  for (const bottle of state.bottles) {
    ctx.fillStyle = colors.water;
    ctx.fillRect(bottle.x - 12, bottle.y + 8, 24, 36);
    ctx.fillRect(bottle.x - 5, bottle.y - 6, 10, 16);
    ctx.fillStyle = colors.accent;
    ctx.fillRect(bottle.x - 6, bottle.y - 10, 12, 5);
  }

  ctx.lineWidth = 4;
  for (const ring of state.landed) {
    ctx.strokeStyle = ring.bottle ? colors.accent : colors.muted;
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, NECK_RADIUS, NECK_RADIUS / 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (state.flying) {
    // An arc from the thrower to where the ring lands, shrinking with distance.
    const ring = state.flying;
    const t = ring.age / FLIGHT_TIME;
    const x = ring.fromX + (ring.toX - ring.fromX) * t;
    const y = ring.fromY + (ring.toY - ring.fromY) * t - Math.sin(t * Math.PI) * 80;
    const size = NECK_RADIUS * (1.6 - 0.6 * t);
    ctx.strokeStyle = colors.danger;
    ctx.beginPath();
    ctx.ellipse(x, y, size, size / 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (state.phase === 'playing') {
    // Aim line towards where the next ring would land.
    ctx.strokeStyle = colors.muted;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(THROWER.x, THROWER.y);
    ctx.lineTo(aimX, landingY(power(state)));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Power meter.
  const meter = { x: WIDTH - 40, y: 60, width: 16, height: HEIGHT - 140 };
  ctx.fillStyle = colors.surface;
  ctx.fillRect(meter.x, meter.y, meter.width, meter.height);
  const filled = meter.height * power(state);
  ctx.fillStyle = colors.accent;
  ctx.fillRect(meter.x, meter.y + meter.height - filled, meter.width, filled);

  // The thrower's hand, holding the next ring.
  ctx.fillStyle = colors.surface;
  ctx.beginPath();
  ctx.arc(THROWER.x, THROWER.y, 20, 0, Math.PI * 2);
  ctx.fill();
  if (state.rings > 0 && !state.flying) {
    ctx.strokeStyle = colors.danger;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(THROWER.x, THROWER.y, NECK_RADIUS * 1.6, NECK_RADIUS / 1.6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = colors.text;
  ctx.font = canvasFont('body', 'bold');
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${state.score}`, 16, HEIGHT - 20);
  ctx.textAlign = 'right';
  ctx.fillText(`Rings ${state.rings}/${RINGS_PER_ROUND}`, WIDTH - 16, HEIGHT - 20);

  if (state.phase === 'over') {
    ctx.fillStyle = colors.background;
    ctx.globalAlpha = 0.8;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.fillStyle = colors.accent;
    ctx.font = canvasFont('title', 'bold');
    ctx.fillText(`Out of rings! You scored ${state.score}`, WIDTH / 2, HEIGHT / 2);
    ctx.fillStyle = colors.text;
    ctx.font = canvasFont('body');
    ctx.fillText('Click to play again', WIDTH / 2, HEIGHT / 2 + 40);
  }
}

export const ringToss: CarnivalGame = {
  id: 'ring-toss',
  name: 'Ring Toss',
  description: 'Land rings on the bottle necks. Bottles further back score more.',

  start(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    let state = createState();
    let scoreRecorded = false;
    let aimX = WIDTH / 2;

    const toCanvasX = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return ((event.clientX - rect.left) / rect.width) * WIDTH;
    };
    const onMove = (event: PointerEvent) => {
      aimX = toCanvasX(event);
    };
    const onDown = (event: PointerEvent) => {
      aimX = toCanvasX(event);
      if (state.phase === 'over') {
        state = createState();
        scoreRecorded = false;
      } else {
        throwRing(state, aimX);
      }
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);

    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      // Cap the step so a background tab doesn't teleport everything.
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      step(state, dt);
      if (state.phase === 'over' && !scoreRecorded) {
        recordScore(ringToss.id, state.score);
        scoreRecorded = true;
      }
      draw(ctx, state, aimX);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
    };
  },
};

export default ringToss;
