import { describe, expect, it } from 'vitest';
import {
  FLIGHT_TIME,
  LONG_Y,
  NECK_RADIUS,
  POWER_SPEED,
  RINGS_PER_ROUND,
  ROWS,
  SHORT_Y,
  bottleAt,
  createState,
  landingY,
  power,
  step,
  throwRing,
} from './game';

describe('ring toss', () => {
  it('starts with a full set of rings, a grid of bottles and no score', () => {
    const state = createState();
    expect(state.rings).toBe(RINGS_PER_ROUND);
    expect(state.score).toBe(0);
    expect(state.phase).toBe('playing');
    expect(state.bottles).toHaveLength(ROWS.length * 5);
  });

  it('scores bottles further back higher than the ones in front', () => {
    const state = createState();
    const back = state.bottles.find((b) => b.y === ROWS[0].y)!;
    const front = state.bottles.find((b) => b.y === ROWS[ROWS.length - 1].y)!;
    expect(back.points).toBeGreaterThan(front.points);
  });

  it('uses one ring per throw', () => {
    const state = createState();
    expect(throwRing(state, 400)).toBe(true);
    expect(state.rings).toBe(RINGS_PER_ROUND - 1);
    expect(state.flying).not.toBeNull();
  });

  it('throws one ring at a time', () => {
    const state = createState();
    throwRing(state, 400);
    expect(throwRing(state, 400)).toBe(false);
    expect(state.rings).toBe(RINGS_PER_ROUND - 1);
  });

  it('cannot throw once the rings run out', () => {
    const state = createState();
    state.rings = 0;
    expect(throwRing(state, 400)).toBe(false);
    expect(state.flying).toBeNull();
  });

  it('throws further the more power the meter shows', () => {
    const state = createState();
    expect(power(state)).toBe(0);
    expect(landingY(0)).toBe(SHORT_Y);
    state.time = Math.PI / POWER_SPEED;
    expect(power(state)).toBeCloseTo(1);
    expect(landingY(1)).toBe(LONG_Y);
  });

  it('scores a ring that lands on a bottle neck', () => {
    const state = createState();
    const bottle = state.bottles[0];
    state.flying = { fromX: 400, fromY: 460, toX: bottle.x + 5, toY: bottle.y - 5, age: 0 };
    step(state, FLIGHT_TIME);
    expect(state.score).toBe(bottle.points);
    expect(state.flying).toBeNull();
    expect(state.landed).toEqual([{ x: bottle.x + 5, y: bottle.y - 5, bottle }]);
  });

  it('scores nothing for a ring that misses every neck', () => {
    const state = createState();
    state.flying = { fromX: 400, fromY: 460, toX: 400, toY: 400, age: 0 };
    step(state, FLIGHT_TIME);
    expect(state.score).toBe(0);
    expect(state.landed[0].bottle).toBeNull();
  });

  it('scores nothing while the ring is still in the air', () => {
    const state = createState();
    const bottle = state.bottles[0];
    state.flying = { fromX: 400, fromY: 460, toX: bottle.x, toY: bottle.y, age: 0 };
    step(state, FLIGHT_TIME / 2);
    expect(state.score).toBe(0);
    expect(state.flying).not.toBeNull();
  });

  it('finds the neck a point is on, and no bottle just outside it', () => {
    const state = createState();
    const bottle = state.bottles[0];
    expect(bottleAt(state.bottles, bottle.x, bottle.y + NECK_RADIUS)).toBe(bottle);
    expect(bottleAt(state.bottles, bottle.x, bottle.y + NECK_RADIUS + 1)).toBeNull();
  });

  it('ends the round when the last ring has landed', () => {
    const state = createState();
    state.rings = 1;
    throwRing(state, 400);
    step(state, FLIGHT_TIME / 2);
    expect(state.phase).toBe('playing');
    step(state, FLIGHT_TIME);
    expect(state.phase).toBe('over');
  });
});
